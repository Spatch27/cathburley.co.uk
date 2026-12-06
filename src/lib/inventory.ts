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

export interface CheckoutRequestItem {
  variantId: string
  customOption?: string
}

export interface ReservedLineItem {
  variantId: string
  productId: string
  productTitle: string
  productSlug: string
  variantLabel: string
  customOption?: string
  madeToOrder: boolean
  pricePence: number
  imageUrl: string | null
}

function formatLineVariantLabel(
  baseLabel: string,
  customOption?: string
): string {
  const cleanedCustom = customOption?.trim()
  if (!cleanedCustom) return baseLabel
  if (!baseLabel || baseLabel === 'Standard' || baseLabel === 'One of a Kind') {
    return cleanedCustom
  }
  return `${baseLabel} · ${cleanedCustom}`
}

export async function reserveVariantsForCheckout(
  requestedItems: CheckoutRequestItem[]
): Promise<
  | { ok: true; token: string; expiresAt: Date; items: ReservedLineItem[] }
  | { ok: false; error: string; unavailableIds: string[] }
> {
  if (requestedItems.length === 0) {
    return { ok: false, error: 'Your bag is empty.', unavailableIds: [] }
  }

  const db = getDb()
  const uniqueVariantIds = Array.from(
    new Set(requestedItems.map((item) => item.variantId))
  )

  const fetchedVariants = await db.query.variants.findMany({
    where: inArray(variants.id, uniqueVariantIds),
    with: { product: true },
  })
  const variantMap = new Map(fetchedVariants.map((v) => [v.id, v]))

  // Verify every requested variant exists
  const missingIds = uniqueVariantIds.filter((id) => !variantMap.has(id))
  if (missingIds.length > 0) {
    return {
      ok: false,
      error: 'One or more pieces in your bag are no longer available.',
      unavailableIds: missingIds,
    }
  }

  // Verify made-to-order items are currently marked available (not sold/enquiry-only)
  const unavailableMadeToOrderIds = uniqueVariantIds.filter((id) => {
    const v = variantMap.get(id)!
    return v.product.madeToOrder && v.status !== 'available'
  })
  if (unavailableMadeToOrderIds.length > 0) {
    const names = unavailableMadeToOrderIds
      .map((id) => {
        const v = variantMap.get(id)!
        return v.product.title
      })
      .join(', ')
    return {
      ok: false,
      error: `Sorry, ${names} is currently sold. Please email Cath to enquire about having one made to order.`,
      unavailableIds: unavailableMadeToOrderIds,
    }
  }

  // Standard (stock = 1) variants must be atomically reserved
  const standardVariantIds = uniqueVariantIds.filter(
    (id) => !variantMap.get(id)!.product.madeToOrder
  )

  const token = `pending_${crypto.randomUUID()}`
  const now = new Date()
  const expiresAt = new Date(now.getTime() + RESERVATION_MINUTES * 60 * 1000)

  if (standardVariantIds.length > 0) {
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
          inArray(variants.id, standardVariantIds),
          or(
            eq(variants.status, 'available'),
            and(eq(variants.status, 'reserved'), lt(variants.reservedUntil, now))
          )
        )
      )
      .returning()

    if (claimed.length !== standardVariantIds.length) {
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
      const unavailableIds = standardVariantIds.filter(
        (id) => !claimedSet.has(id)
      )

      const names = unavailableIds
        .map((id) => {
          const r = variantMap.get(id)
          return r ? `${r.product.title} (${r.label})` : ''
        })
        .filter(Boolean)
        .join(', ')

      return {
        ok: false,
        error: names
          ? `Sorry, ${names} is no longer available.`
          : 'One or more pieces in your bag are no longer available.',
        unavailableIds,
      }
    }
  }

  // Build line items in request order (deduplicate standard items by variantId, allow multiple made-to-order lines)
  const seenStandard = new Set<string>()
  const items: ReservedLineItem[] = []
  for (const reqItem of requestedItems) {
    const v = variantMap.get(reqItem.variantId)!
    if (!v.product.madeToOrder) {
      if (seenStandard.has(v.id)) continue
      seenStandard.add(v.id)
    }
    const customOption = reqItem.customOption?.trim() || undefined
    items.push({
      variantId: v.id,
      productId: v.product.id,
      productTitle: v.product.title,
      productSlug: v.product.slug,
      variantLabel: formatLineVariantLabel(v.label, customOption),
      customOption,
      madeToOrder: v.product.madeToOrder,
      pricePence: v.pricePence ?? v.product.pricePence,
      imageUrl: v.imageUrl ?? v.product.images[0] ?? null,
    })
  }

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

  let orderLines: Array<{ v: string; c?: string }> = []
  if (session.metadata?.orderLines) {
    try {
      const parsed = JSON.parse(session.metadata.orderLines)
      if (Array.isArray(parsed)) {
        orderLines = parsed.filter(
          (entry): entry is { v: string; c?: string } =>
            Boolean(entry && typeof entry.v === 'string')
        )
      }
    } catch {
      // Fall back to variantIds below
    }
  }

  const variantIdsRaw = session.metadata?.variantIds || ''
  const fallbackVariantIds = variantIdsRaw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  if (orderLines.length === 0 && fallbackVariantIds.length > 0) {
    orderLines = fallbackVariantIds.map((v) => ({ v }))
  }

  const uniqueVariantIds = Array.from(new Set(orderLines.map((l) => l.v)))
  const purchasedVariants =
    uniqueVariantIds.length > 0
      ? await db.query.variants.findMany({
          where: inArray(variants.id, uniqueVariantIds),
          with: { product: true },
        })
      : []

  // Mark ONLY standard (non-made-to-order) variants permanently sold
  const stockVariantIdsToSell = purchasedVariants
    .filter((v) => !v.product.madeToOrder)
    .map((v) => v.id)

  if (stockVariantIdsToSell.length > 0) {
    await db
      .update(variants)
      .set({
        status: 'sold',
        reservedUntil: null,
        reservedSessionId: session.id,
        updatedAt: new Date(),
      })
      .where(inArray(variants.id, stockVariantIdsToSell))
  } else if (uniqueVariantIds.length === 0) {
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
      ? 'Free Royal Mail Tracked 48'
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

  // Snapshot order items from variants + any custom made-to-order selections
  const variantMap = new Map(purchasedVariants.map((v) => [v.id, v]))
  const lineSnapshots = orderLines
    .map((line) => {
      const v = variantMap.get(line.v)
      if (!v) return null
      return {
        orderId: createdOrder.id,
        productId: v.product.id,
        variantId: v.id,
        productTitle: v.product.title,
        variantLabel: formatLineVariantLabel(v.label, line.c),
        pricePence: v.pricePence ?? v.product.pricePence,
        imageUrl: v.imageUrl ?? v.product.images[0] ?? null,
      }
    })
    .filter((row): row is NonNullable<typeof row> => row !== null)

  if (lineSnapshots.length > 0) {
    await db.insert(orderItems).values(lineSnapshots)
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
