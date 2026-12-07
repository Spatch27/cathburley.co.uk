import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

export const PRODUCT_CATEGORIES = [
  'necklaces',
  'earrings',
  'bracelets',
  'rings',
  'collectables',
] as const

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export const VARIANT_STATUSES = ['available', 'reserved', 'sold'] as const
export type VariantStatus = (typeof VARIANT_STATUSES)[number]

export const ORDER_STATUSES = ['paid', 'dispatched', 'refunded'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

export interface ShippingAddress {
  name?: string | null
  line1?: string | null
  line2?: string | null
  city?: string | null
  state?: string | null
  postal_code?: string | null
  country?: string | null
}

export const products = pgTable(
  'products',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    subtitle: text('subtitle').notNull().default(''),
    description: text('description').notNull().default(''),
    category: text('category').notNull().default('necklaces'),
    materials: text('materials').notNull().default(''),
    dimensions: text('dimensions').notNull().default(''),
    pricePence: integer('price_pence').notNull(),
    images: jsonb('images').$type<string[]>().notNull().default([]),
    featured: boolean('featured').notNull().default(false),
    published: boolean('published').notNull().default(true),
    madeToOrder: boolean('made_to_order').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('products_category_idx').on(table.category),
    index('products_published_idx').on(table.published),
  ]
)

export const variants = pgTable(
  'variants',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    productId: uuid('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    label: text('label').notNull(),
    sku: text('sku').notNull().unique(),
    pricePence: integer('price_pence'),
    imageUrl: text('image_url'),
    status: text('status').$type<VariantStatus>().notNull().default('available'),
    reservedUntil: timestamp('reserved_until', { withTimezone: true }),
    reservedSessionId: text('reserved_session_id'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index('variants_product_idx').on(table.productId),
    index('variants_status_idx').on(table.status),
    index('variants_session_idx').on(table.reservedSessionId),
  ]
)

export const orders = pgTable('orders', {
  id: uuid('id').defaultRandom().primaryKey(),
  orderNumber: text('order_number').notNull().unique(),
  stripeSessionId: text('stripe_session_id').notNull().unique(),
  stripePaymentIntentId: text('stripe_payment_intent_id'),
  customerEmail: text('customer_email').notNull(),
  customerName: text('customer_name').notNull().default(''),
  shippingAddress: jsonb('shipping_address').$type<ShippingAddress | null>(),
  shippingMethod: text('shipping_method').notNull().default('Royal Mail Tracked 48'),
  subtotalPence: integer('subtotal_pence').notNull(),
  shippingPence: integer('shipping_pence').notNull().default(0),
  totalPence: integer('total_pence').notNull(),
  status: text('status').$type<OrderStatus>().notNull().default('paid'),
  trackingNumber: text('tracking_number'),
  notes: text('notes'),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
})

export const orderItems = pgTable(
  'order_items',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    orderId: uuid('order_id')
      .notNull()
      .references(() => orders.id, { onDelete: 'cascade' }),
    productId: uuid('product_id').references(() => products.id, {
      onDelete: 'set null',
    }),
    variantId: uuid('variant_id').references(() => variants.id, {
      onDelete: 'set null',
    }),
    productTitle: text('product_title').notNull(),
    variantLabel: text('variant_label').notNull(),
    pricePence: integer('price_pence').notNull(),
    imageUrl: text('image_url'),
  },
  (table) => [index('order_items_order_idx').on(table.orderId)]
)

export const productsRelations = relations(products, ({ many }) => ({
  variants: many(variants),
}))

export const variantsRelations = relations(variants, ({ one }) => ({
  product: one(products, {
    fields: [variants.productId],
    references: [products.id],
  }),
}))

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems),
}))

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
}))

export type Product = typeof products.$inferSelect
export type NewProduct = typeof products.$inferInsert
export type Variant = typeof variants.$inferSelect
export type NewVariant = typeof variants.$inferInsert
export type Order = typeof orders.$inferSelect
export type OrderItem = typeof orderItems.$inferSelect
