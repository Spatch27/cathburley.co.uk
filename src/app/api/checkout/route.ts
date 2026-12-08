import { NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import { z } from 'zod'
import { getStripe } from '@/lib/stripe'
import {
  attachSessionToReservation,
  releaseReservationBySession,
  reserveVariantsForCheckout,
} from '@/lib/inventory'
import {
  FREE_SHIPPING_THRESHOLD_PENCE,
  RESERVATION_MINUTES,
  ROYAL_MAIL_SPECIAL_DELIVERY_PENCE,
  ROYAL_MAIL_TRACKED_48_PENCE,
} from '@/lib/format'

const checkoutItemSchema = z.object({
  variantId: z.string().uuid(),
  customOption: z.string().trim().min(1).max(60).optional(),
})

const checkoutModeSchema = z.enum(['embedded', 'hosted']).optional().default('hosted')
const previousSessionSchema = z.string().min(10).max(200).optional()

const checkoutSchema = z.union([
  z.object({
    items: z.array(checkoutItemSchema).min(1).max(20),
    mode: checkoutModeSchema,
    previousSessionId: previousSessionSchema,
  }),
  z.object({
    variantIds: z.array(z.string().uuid()).min(1).max(20),
    mode: checkoutModeSchema,
    previousSessionId: previousSessionSchema,
  }),
])

function resolveOrigin(req: Request): string {
  const origin = req.headers.get('origin')
  if (origin) return origin
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

export async function POST(req: Request) {
  const startedAt = performance.now()
  let reservationToken: string | null = null

  try {
    const body = await req.json()
    const parsed = checkoutSchema.safeParse(body)
    if (!parsed.success) {
      metric('checkout.session.created', 1, { outcome: 'invalid_input' })
      return NextResponse.json(
        { error: 'Please select at least one valid piece.' },
        { status: 400 }
      )
    }

    // If this shopper already had an open unpaid checkout session in this browser
    // (e.g. they navigated Back from /checkout to add another item), release and
    // expire that previous session first so they never lock themselves out.
    if (parsed.data.previousSessionId) {
      try {
        const prevStripe = getStripe()
        const prevSession = await prevStripe.checkout.sessions.retrieve(
          parsed.data.previousSessionId
        )
        if (prevSession.payment_status !== 'paid') {
          if (prevSession.status === 'open') {
            await prevStripe.checkout.sessions.expire(prevSession.id).catch(() => {})
          }
          await releaseReservationBySession(prevSession.id)
        }
      } catch {
        // Ignore invalid/already-expired previous session IDs
      }
    }

    const requestedItems =
      'items' in parsed.data
        ? parsed.data.items
        : parsed.data.variantIds.map((variantId) => ({ variantId }))

    const reservation = await reserveVariantsForCheckout(requestedItems)
    if (!reservation.ok) {
      metric('checkout.session.created', 1, { outcome: 'unavailable' })
      return NextResponse.json(
        {
          error: reservation.error,
          unavailableIds: reservation.unavailableIds,
        },
        { status: 409 }
      )
    }

    reservationToken = reservation.token
    const origin = resolveOrigin(req)
    const subtotalPence = reservation.items.reduce(
      (sum, item) => sum + item.pricePence,
      0
    )
    const qualifiesForFreeShipping =
      subtotalPence >= FREE_SHIPPING_THRESHOLD_PENCE

    const stripe = getStripe()
    const expiresAtUnix =
      Math.floor(Date.now() / 1000) + RESERVATION_MINUTES * 60

    const checkoutMode = parsed.data.mode
    const isEmbedded = checkoutMode === 'embedded'

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      currency: 'gbp',
      expires_at: expiresAtUnix,
      allow_promotion_codes: true,
      shipping_address_collection: {
        allowed_countries: ['GB'],
      },
      phone_number_collection: {
        enabled: true,
      },
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: {
              amount: qualifiesForFreeShipping ? 0 : ROYAL_MAIL_TRACKED_48_PENCE,
              currency: 'gbp',
            },
            display_name: qualifiesForFreeShipping
              ? 'Free Royal Mail Tracked 48'
              : 'Royal Mail Tracked 48',
            delivery_estimate: {
              minimum: { unit: 'business_day', value: 2 },
              maximum: { unit: 'business_day', value: 4 },
            },
          },
        },
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: {
              amount: ROYAL_MAIL_SPECIAL_DELIVERY_PENCE,
              currency: 'gbp',
            },
            display_name: 'Royal Mail Special Delivery Guaranteed (Insured)',
            delivery_estimate: {
              minimum: { unit: 'business_day', value: 1 },
              maximum: { unit: 'business_day', value: 2 },
            },
          },
        },
      ],
      line_items: reservation.items.map((item) => {
        const absoluteImage =
          item.imageUrl && item.imageUrl.startsWith('http')
            ? item.imageUrl
            : item.imageUrl && origin.startsWith('https://')
              ? `${origin}${item.imageUrl}`
              : undefined

        return {
          quantity: 1,
          price_data: {
            currency: 'gbp',
            unit_amount: item.pricePence,
            product_data: {
              name:
                item.variantLabel &&
                item.variantLabel !== 'Standard' &&
                item.variantLabel !== 'One of a Kind'
                  ? `${item.productTitle} — ${item.variantLabel}`
                  : item.productTitle,
              description: item.madeToOrder
                ? 'Handmade to order in East Devon by Cath Burley'
                : 'Handmade in East Devon by Cath Burley',
              ...(absoluteImage ? { images: [absoluteImage] } : {}),
            },
          },
        }
      }),
      metadata: {
        variantIds: Array.from(
          new Set(reservation.items.map((i) => i.variantId))
        ).join(','),
        orderLines: JSON.stringify(
          reservation.items.map((i) =>
            i.customOption
              ? { v: i.variantId, c: i.customOption }
              : { v: i.variantId }
          )
        ),
      },
      ...(isEmbedded
        ? {
            ui_mode: 'embedded' as const,
            return_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
          }
        : {
            success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${origin}/checkout/cancelled?session_id={CHECKOUT_SESSION_ID}`,
          }),
    })

    await attachSessionToReservation(reservation.token, session.id)
    reservationToken = null

    metric('checkout.session.created', 1, { outcome: 'success' })
    metric(
      'checkout.session.duration_ms',
      Math.round(performance.now() - startedAt),
      { outcome: 'success' }
    )

    return NextResponse.json(
      isEmbedded
        ? { clientSecret: session.client_secret, sessionId: session.id }
        : { url: session.url, sessionId: session.id }
    )
  } catch (err) {
    if (reservationToken) {
      await releaseReservationBySession(reservationToken).catch(() => {})
    }
    metric('checkout.session.created', 1, { outcome: 'error' })
    metric(
      'checkout.session.duration_ms',
      Math.round(performance.now() - startedAt),
      { outcome: 'error' }
    )
    console.error('Checkout creation error:', err)
    return NextResponse.json(
      { error: 'Could not start checkout. Please try again.' },
      { status: 500 }
    )
  }
}
