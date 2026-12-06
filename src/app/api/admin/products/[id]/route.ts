import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { and, eq, notInArray } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '@/db'
import {
  PRODUCT_CATEGORIES,
  products,
  VARIANT_STATUSES,
  variants,
} from '@/db/schema'
import { isAdminAuthenticated } from '@/lib/auth'
import { getProductByIdAdmin } from '@/lib/inventory'
import { generateSku, slugify } from '@/lib/format'

const variantInputSchema = z.object({
  id: z.string().uuid().optional(),
  label: z.string().min(1).max(120),
  sku: z.string().min(1).max(80).optional(),
  pricePence: z.number().int().min(100).nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  status: z.enum(VARIANT_STATUSES).optional(),
  sortOrder: z.number().int().optional(),
})

const updateProductSchema = z.object({
  title: z.string().min(1).max(160).optional(),
  slug: z.string().min(1).max(160).optional(),
  subtitle: z.string().max(240).optional(),
  description: z.string().max(4000).optional(),
  category: z.enum(PRODUCT_CATEGORIES).optional(),
  materials: z.string().max(400).optional(),
  dimensions: z.string().max(400).optional(),
  pricePence: z.number().int().min(100).optional(),
  images: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  madeToOrder: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  variants: z.array(variantInputSchema).min(1).optional(),
})

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await context.params
  const product = await getProductByIdAdmin(id)
  if (!product) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }
  return NextResponse.json({ product })
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const existing = await getProductByIdAdmin(id)
  if (!existing) {
    return NextResponse.json({ error: 'Piece not found' }, { status: 404 })
  }

  try {
    const body = await req.json()
    const parsed = updateProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid product data', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const data = parsed.data
    const db = getDb()
    const nextSlug = data.slug ? slugify(data.slug) : existing.slug

    await db
      .update(products)
      .set({
        ...(data.title !== undefined ? { title: data.title.trim() } : {}),
        ...(data.slug !== undefined ? { slug: nextSlug } : {}),
        ...(data.subtitle !== undefined
          ? { subtitle: data.subtitle.trim() }
          : {}),
        ...(data.description !== undefined
          ? { description: data.description.trim() }
          : {}),
        ...(data.category !== undefined ? { category: data.category } : {}),
        ...(data.materials !== undefined
          ? { materials: data.materials.trim() }
          : {}),
        ...(data.dimensions !== undefined
          ? { dimensions: data.dimensions.trim() }
          : {}),
        ...(data.pricePence !== undefined
          ? { pricePence: data.pricePence }
          : {}),
        ...(data.images !== undefined ? { images: data.images } : {}),
        ...(data.featured !== undefined ? { featured: data.featured } : {}),
        ...(data.published !== undefined ? { published: data.published } : {}),
        ...(data.madeToOrder !== undefined
          ? { madeToOrder: data.madeToOrder }
          : {}),
        ...(data.sortOrder !== undefined ? { sortOrder: data.sortOrder } : {}),
        updatedAt: new Date(),
      })
      .where(eq(products.id, id))

    if (data.variants) {
      const keepIds: string[] = []
      for (let i = 0; i < data.variants.length; i++) {
        const v = data.variants[i]
        if (v.id) {
          keepIds.push(v.id)
          await db
            .update(variants)
            .set({
              label: v.label.trim(),
              ...(v.sku ? { sku: v.sku.trim() } : {}),
              pricePence: v.pricePence ?? null,
              imageUrl: v.imageUrl || null,
              ...(v.status
                ? {
                    status: v.status,
                    ...(v.status !== 'reserved'
                      ? { reservedUntil: null, reservedSessionId: null }
                      : {}),
                  }
                : {}),
              sortOrder: v.sortOrder ?? i,
              updatedAt: new Date(),
            })
            .where(and(eq(variants.id, v.id), eq(variants.productId, id)))
        } else {
          const [inserted] = await db
            .insert(variants)
            .values({
              productId: id,
              label: v.label.trim(),
              sku: v.sku?.trim() || generateSku(nextSlug, v.label),
              pricePence: v.pricePence ?? null,
              imageUrl: v.imageUrl || null,
              status: v.status ?? 'available',
              sortOrder: v.sortOrder ?? i,
            })
            .returning({ id: variants.id })
          if (inserted) keepIds.push(inserted.id)
        }
      }

      if (keepIds.length > 0) {
        await db
          .delete(variants)
          .where(
            and(
              eq(variants.productId, id),
              notInArray(variants.id, keepIds)
            )
          )
      }
    }

    revalidatePath('/')
    revalidatePath('/shop')
    revalidatePath(`/shop/${existing.slug}`)
    revalidatePath(`/shop/${nextSlug}`)

    const updated = await getProductByIdAdmin(id)
    return NextResponse.json({ product: updated })
  } catch (err: unknown) {
    console.error('Update product error:', err)
    const msg = err instanceof Error ? err.message : 'Failed to update piece'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const { id } = await context.params
  const db = getDb()
  const [deleted] = await db
    .delete(products)
    .where(eq(products.id, id))
    .returning({ slug: products.slug })

  if (!deleted) {
    return NextResponse.json({ error: 'Piece not found' }, { status: 404 })
  }

  revalidatePath('/')
  revalidatePath('/shop')
  revalidatePath(`/shop/${deleted.slug}`)

  return NextResponse.json({ ok: true })
}
