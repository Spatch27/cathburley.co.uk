import { NextResponse } from 'next/server'
import { eq } from 'drizzle-orm'
import { z } from 'zod'
import { getDb } from '@/db'
import { ORDER_STATUSES, orders } from '@/db/schema'
import { isAdminAuthenticated } from '@/lib/auth'

const updateOrderSchema = z.object({
  status: z.enum(ORDER_STATUSES).optional(),
  trackingNumber: z.string().max(120).nullable().optional(),
  notes: z.string().max(1000).nullable().optional(),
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
  const parsed = updateOrderSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid order update' }, { status: 400 })
  }

  const db = getDb()
  const [updated] = await db
    .update(orders)
    .set({
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.trackingNumber !== undefined
        ? { trackingNumber: parsed.data.trackingNumber?.trim() || null }
        : {}),
      ...(parsed.data.notes !== undefined
        ? { notes: parsed.data.notes?.trim() || null }
        : {}),
      updatedAt: new Date(),
    })
    .where(eq(orders.id, id))
    .returning()

  if (!updated) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  return NextResponse.json({ order: updated })
}
