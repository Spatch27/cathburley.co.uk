import { NextResponse } from 'next/server'
import { metric } from '@vercel/functions'
import type Stripe from 'stripe'
import { getStripe } from '@/lib/stripe'
import {
  fulfillCheckoutSession,
  releaseReservationBySession,
} from '@/lib/inventory'

export async function POST(req: Request) {
  const sig = req.headers.get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  if (!sig || !webhookSecret) {
    metric('stripe.webhook.processed', 1, { outcome: 'missing_signature' })
    return NextResponse.json(
      { error: 'Webhook signature or secret missing' },
      { status: 400 }
    )
  }

  let event: Stripe.Event
  try {
    const rawBody = await req.text()
    event = getStripe().webhooks.constructEvent(rawBody, sig, webhookSecret)
  } catch (err) {
    metric('stripe.webhook.processed', 1, { outcome: 'invalid_signature' })
    console.error('Stripe webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        if (session.payment_status === 'paid') {
          await fulfillCheckoutSession(session)
        }
        break
      }
      case 'checkout.session.expired': {
        const session = event.data.object as Stripe.Checkout.Session
        await releaseReservationBySession(session.id)
        break
      }
      default:
        break
    }

    metric('stripe.webhook.processed', 1, {
      event_type: event.type,
      outcome: 'success',
    })
    return NextResponse.json({ received: true })
  } catch (err) {
    metric('stripe.webhook.processed', 1, {
      event_type: event.type,
      outcome: 'error',
    })
    console.error('Stripe webhook handler error:', err)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}
