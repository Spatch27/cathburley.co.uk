import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { getDb } from '@/db'
import {
  PRODUCT_CATEGORIES,
  products,
  VARIANT_STATUSES,
  variants,
} from '@/db/schema'
import { isAdminAuthenticated } from '@/lib/auth'
import { getAllProductsAdmin } from '@/lib/inventory'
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

const createProductSchema = z.object({
  title: z.string().min(1).max(160),
  slug: z.string().max(160).optional(),
  subtitle: z.string().max(240).optional().default(''),
  description: z.string().max(4000).optional().default(''),
  category: z.enum(PRODUCT_CATEGORIES).default('necklaces'),
  materials: z.string().max(400).optional().default(''),
  dimensions: z.string().max(400).optional().default(''),
  pricePence: z.number().int().min(100),
  images: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  madeToOrder: z.boolean().default(false),
  sortOrder: z.number().int().default(0),
  variants: z.array(variantInputSchema).min(1),
})

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const list = await getAllProductsAdmin()
  return NextResponse.json({ products: list })
}

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const parsed = createProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid product data', details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const data = parsed.data
    const baseSlug = slugify(data.slug?.trim() || data.title)
    if (!baseSlug) {
      return NextResponse.json(
        { error: 'Could not generate a valid URL slug.' },
        { status: 400 }
      )
    }

    const db = getDb()
    const [created] = await db
      .insert(products)
      .values({
        slug: baseSlug,
        title: data.title.trim(),
        subtitle: data.subtitle.trim(),
        description: data.description.trim(),
        category: data.category,
        materials: data.materials.trim(),
        dimensions: data.dimensions.trim(),
        pricePence: data.pricePence,
        images: data.images,
        featured: data.featured,
        published: data.published,
        madeToOrder: data.madeToOrder,
        sortOrder: data.sortOrder,
      })
      .returning()

    await db.insert(variants).values(
      data.variants.map((v, idx) => ({
        productId: created.id,
        label: v.label.trim(),
        sku: v.sku?.trim() || generateSku(baseSlug, v.label),
        pricePence: v.pricePence ?? null,
        imageUrl: v.imageUrl || null,
        status: v.status ?? 'available',
        sortOrder: v.sortOrder ?? idx,
      }))
    )

    revalidatePath('/')
    revalidatePath('/shop')
    revalidatePath(`/shop/${created.slug}`)

    return NextResponse.json({ id: created.id, slug: created.slug }, { status: 201 })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to create piece'
    if (msg.includes('unique')) {
      return NextResponse.json(
        { error: 'A piece with that URL slug or SKU already exists.' },
        { status: 409 }
      )
    }
    console.error('Create product error:', err)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
