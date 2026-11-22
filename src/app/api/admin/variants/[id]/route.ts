import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '@/db'
import { VARIANT_STATUSES, variants } from '@/db/schema'
import { isAdminAuthenticated } from '@/lib/auth'

const patchVariantSchema = z.object({
  status: z.enum(VARIANT_STATUSES).optional(),
  label: z.string().min(1).max(120).optional(),
  pricePence: z.number().int().min(100).nullable().optional(),
})

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await context.params
  const body = await req.json()
  const parsed = patchVariantSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid variant update' }, { status: 400 })
  }

  const db = getDb()
  const [updated] = await db
    .update(variants)
    .set({
      ...(parsed.data.status !== undefined
        ? {
            status: parsed.data.status,
            reservedUntil: null,
            reservedSessionId: null,
          }
        : {}),
      ...(parsed.data.label !== undefined
        ? { label: parsed.data.label.trim() }
        : {}),
      ...(parsed.data.pricePence !== undefined
        ? { pricePence: parsed.data.pricePence }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(variants.id, id))
    .returning()

  if (!updated) {
    return NextResponse.json({ error: 'Variant not found' }, { status: 404 })
  }

  revalidatePath('/')
  revalidatePath('/shop')
  return NextResponse.json({ variant: updated })
}
