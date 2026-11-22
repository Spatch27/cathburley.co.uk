import { desc } from 'drizzle-orm'
import { getDb } from '@/db'
import { orders } from '@/db/schema'
import { requireAdmin } from '@/lib/auth'
import { AdminNav } from '@/components/admin/admin-nav'
import { OrdersManager } from '@/components/admin/orders-manager'

export const dynamic = 'force-dynamic'

export default async function AdminOrdersPage() {
  await requireAdmin()
  const db = getDb()
  const allOrders = await db.query.orders.findMany({
    with: { items: true },
    orderBy: [desc(orders.createdAt)],
  })

  return (
    <div className="min-h-screen bg-ivory">
      <AdminNav />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
        <div className="mb-6">
          <h1 className="font-serif text-3xl text-ink">Orders</h1>
          <p className="text-xs text-muted mt-1">
            Paid orders from Stripe Checkout. Add Royal Mail tracking numbers
            and mark parcels dispatched.
          </p>
        </div>

        <OrdersManager initialOrders={allOrders} />
      </main>
    </div>
  )
}
