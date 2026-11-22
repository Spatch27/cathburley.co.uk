import 'server-only'
import crypto from 'node:crypto'
import { and, asc, desc, eq, inArray, lt, or, sql } from 'drizzle-orm'
import type Stripe from 'stripe'
import { getDb } from '@/db'
import {
  orderItems,
  orders,
  products,
  variants,
  type Product,
  type ShippingAddress,
  type Variant,
} from '@/db/schema'
import { getEffectiveVariantStatus, RESERVATION_MINUTES } from '@/lib/format'

export interface ProductWithVariants extends Product {
  variants: Variant[]
}

function normalizeProductVariants(
  product: Product & { variants: Variant[] }
): ProductWithVariants {
  const sorted = [...product.variants]
    .sort((a, b) => a.sortOrder - b.sortOrder || a.label.localeCompare(b.label))
    .map((v) => ({
      ...v,
      status: getEffectiveVariantStatus(v),
    }))
  return { ...product, variants: sorted }
}

export async function releaseExpiredReservations(): Promise<void> {
  const db = getDb()
  await db
    .update(variants)
    .set({
      status: 'available',
      reservedUntil: null,
      reservedSessionId: null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(variants.status, 'reserved'),
        lt(variants.reservedUntil, new Date())
      )
    )
}

export async function getPublishedProducts(options?: {
  category?: string
  featuredOnly?: boolean
  includeSoldOut?: boolean
}): Promise<ProductWithVariants[]> {
  const db = getDb()
  const conditions = [eq(products.published, true)]
  if (options?.category && options.category !== 'all') {
    conditions.push(eq(products.category, options.category))
  }
  if (options?.featuredOnly) {
    conditions.push(eq(products.featured, true))
  }

  const rows = await db.query.products.findMany({
    where: and(...conditions),
    with: { variants: true },
    orderBy: [asc(products.sortOrder), desc(products.createdAt)],
  })

  const normalized = rows.map(normalizeProductVariants)
  if (options?.includeSoldOut === false) {
    return normalized.filter((p) =>
      p.variants.some((v) => v.status === 'available')
    )
  }
  return normalized
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithVariants | null> {
  const db = getDb()
  const row = await db.query.products.findFirst({
    where: and(eq(products.slug, slug), eq(products.published, true)),
    with: { variants: true },
  })
  return row ? normalizeProductVariants(row) : null
}

export async function getAllProductsAdmin(): Promise<ProductWithVariants[]> {
  const db = getDb()
  const rows = await db.query.products.findMany({
    with: { variants: true },
    orderBy: [asc(products.sortOrder), desc(products.createdAt)],
  })
  return rows.map(normalizeProductVariants)
}

export async function getProductByIdAdmin(
  id: string
): Promise<ProductWithVariants | null> {
  const db = getDb()
  const row = await db.query.products.findFirst({
    where: eq(products.id, id),
    with: { variants: true },
  })
  return row ? normalizeProductVariants(row) : null
}

export interface ReservedLineItem {
  variantId: string
  productId: string
  productTitle: string
  productSlug: string
  variantLabel: string
  pricePence: number
  imageUrl: string | null
}

export async function reserveVariantsForCheckout(
  variantIds: string[]
): Promise<
  | { ok: true; token: string; expiresAt: Date; items: ReservedLineItem[] }
  | { ok: false; error: string; unavailableIds: string[] }
> {
  const uniqueIds = Array.from(new Set(variantIds))
  if (uniqueIds.length === 0) {
    return { ok: false, error: 'Your bag is empty.', unavailableIds: [] }
  }

  const db = getDb()
  const token = `pending_${crypto.randomUUID()}`
  const now = new Date()
  const expiresAt = new Date(now.getTime() + RESERVATION_MINUTES * 60 * 1000)

  // Atomically claim all requested variants that are available or whose reservation expired
  const claimed = await db
    .update(variants)
    .set({
      status: 'reserved',
      reservedUntil: expiresAt,
      reservedSessionId: token,
      updatedAt: now,
    })
    .where(
      and(
        inArray(variants.id, uniqueIds),
        or(
          eq(variants.status, 'available'),
          and(eq(variants.status, 'reserved'), lt(variants.reservedUntil, now))
        )
      )
    )
    .returning()

  if (claimed.length !== uniqueIds.length) {
    // Roll back any partial claims immediately
    if (claimed.length > 0) {
      await db
        .update(variants)
        .set({
          status: 'available',
          reservedUntil: null,
          reservedSessionId: null,
          updatedAt: new Date(),
        })
        .where(eq(variants.reservedSessionId, token))
    }

    const claimedSet = new Set(claimed.map((v) => v.id))
    const unavailableIds = uniqueIds.filter((id) => !claimedSet.has(id))

    const unavailableRows = await db.query.variants.findMany({
      where: inArray(variants.id, unavailableIds),
      with: { product: true },
    })

    const names = unavailableRows
      .map((r) => `${r.product.title} (${r.label})`)
      .join(', ')

    return {
      ok: false,
      error: names
        ? `Sorry, ${names} is no longer available — each piece is one of a kind.`
        : 'One or more pieces in your bag are no longer available.',
      unavailableIds,
    }
  }

  // Fetch product details for claimed variants
  const claimedWithProduct = await db.query.variants.findMany({
    where: inArray(variants.id, uniqueIds),
    with: { product: true },
  })

  const items: ReservedLineItem[] = claimedWithProduct.map((v) => ({
    variantId: v.id,
    productId: v.product.id,
    productTitle: v.product.title,
    productSlug: v.product.slug,
    variantLabel: v.label,
    pricePence: v.pricePence ?? v.product.pricePence,
    imageUrl: v.imageUrl ?? v.product.images[0] ?? null,
  }))

  return { ok: true, token, expiresAt, items }
}

export async function attachSessionToReservation(
  token: string,
  stripeSessionId: string
): Promise<void> {
  const db = getDb()
  await db
    .update(variants)
    .set({
      reservedSessionId: stripeSessionId,
      updatedAt: new Date(),
    })
    .where(eq(variants.reservedSessionId, token))
}

export async function releaseReservationBySession(
  sessionOrToken: string
): Promise<number> {
  const db = getDb()
  const released = await db
    .update(variants)
    .set({
      status: 'available',
      reservedUntil: null,
      reservedSessionId: null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(variants.status, 'reserved'),
        eq(variants.reservedSessionId, sessionOrToken)
      )
    )
    .returning({ id: variants.id })
  return released.length
}

function generateOrderNumber(): string {
  const year = new Date().getFullYear()
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase()
  return `CB-${year}-${rand}`
}

export async function fulfillCheckoutSession(
  session: Stripe.Checkout.Session
) {
  const db = getDb()

  // Idempotency: if order already recorded, return it
  const existing = await db.query.orders.findFirst({
    where: eq(orders.stripeSessionId, session.id),
    with: { items: true },
  })
  if (existing) {
    return existing
  }

  const variantIdsRaw = session.metadata?.variantIds || ''
  const variantIds = variantIdsRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  // Mark variants permanently sold
  if (variantIds.length > 0) {
    await db
      .update(variants)
      .set({
        status: 'sold',
        reservedUntil: null,
        reservedSessionId: session.id,
        updatedAt: new Date(),
      })
      .where(inArray(variants.id, variantIds))
  } else {
    await db
      .update(variants)
      .set({
        status: 'sold',
        reservedUntil: null,
        updatedAt: new Date(),
      })
      .where(eq(variants.reservedSessionId, session.id))
  }

  const shippingDetails = session.collected_information?.shipping_details
  const shippingAddr: ShippingAddress | null = shippingDetails?.address
    ? {
        name: shippingDetails.name ?? session.customer_details?.name ?? null,
        line1: shippingDetails.address.line1,
        line2: shippingDetails.address.line2,
        city: shippingDetails.address.city,
        state: shippingDetails.address.state,
        postal_code: shippingDetails.address.postal_code,
        country: shippingDetails.address.country,
      }
    : null

  const subtotalPence = session.amount_subtotal ?? session.amount_total ?? 0
  const totalPence = session.amount_total ?? subtotalPence
  const shippingPence =
    session.total_details?.amount_shipping ??
    Math.max(0, totalPence - subtotalPence)

  const shippingMethod =
    shippingPence === 0
      ? 'Complimentary Royal Mail Tracked 48'
      : shippingPence >= 800
        ? 'Royal Mail Special Delivery Guaranteed'
        : 'Royal Mail Tracked 48'

  const [createdOrder] = await db
    .insert(orders)
    .values({
      orderNumber: generateOrderNumber(),
      stripeSessionId: session.id,
      stripePaymentIntentId:
        typeof session.payment_intent === 'string'
          ? session.payment_intent
          : session.payment_intent?.id ?? null,
      customerEmail: session.customer_details?.email ?? 'unknown@customer',
      customerName:
        shippingDetails?.name ?? session.customer_details?.name ?? '',
      shippingAddress: shippingAddr,
      shippingMethod,
      subtotalPence,
      shippingPence,
      totalPence,
      status: 'paid',
    })
    .onConflictDoNothing({ target: orders.stripeSessionId })
    .returning()

  if (!createdOrder) {
    // Concurrent webhook + success page race: fetch the winner
    return db.query.orders.findFirst({
      where: eq(orders.stripeSessionId, session.id),
      with: { items: true },
    })
  }

  // Snapshot order items from variants
  const purchasedVariants =
    variantIds.length > 0
      ? await db.query.variants.findMany({
          where: inArray(variants.id, variantIds),
          with: { product: true },
        })
      : []

  if (purchasedVariants.length > 0) {
    await db.insert(orderItems).values(
      purchasedVariants.map((v) => ({
        orderId: createdOrder.id,
        productId: v.product.id,
        variantId: v.id,
        productTitle: v.product.title,
        variantLabel: v.label,
        pricePence: v.pricePence ?? v.product.pricePence,
        imageUrl: v.imageUrl ?? v.product.images[0] ?? null,
      }))
    )
  }

  return db.query.orders.findFirst({
    where: eq(orders.id, createdOrder.id),
    with: { items: true },
  })
}

export async function getOrderStatsAdmin() {
  const db = getDb()
  const [counts] = await db
    .select({
      totalOrders: sql<number>`count(*)::int`,
      revenuePence: sql<number>`coalesce(sum(${orders.totalPence}), 0)::int`,
      awaitingDispatch: sql<number>`count(*) filter (where ${orders.status} = 'paid')::int`,
    })
    .from(orders)

  return (
    counts ?? {
      totalOrders: 0,
      revenuePence: 0,
      awaitingDispatch: 0,
    }
  )
}
