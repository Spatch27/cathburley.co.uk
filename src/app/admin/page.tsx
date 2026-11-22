import Link from 'next/link'
import { Plus } from 'lucide-react'
import { requireAdmin } from '@/lib/auth'
import {
  getAllProductsAdmin,
  getOrderStatsAdmin,
  releaseExpiredReservations,
} from '@/lib/inventory'
import { formatGBP } from '@/lib/format'
import { AdminNav } from '@/components/admin/admin-nav'
import { AdminProductsList } from '@/components/admin/products-list'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  await requireAdmin()
  await releaseExpiredReservations()

  const [productsList, orderStats] = await Promise.all([
    getAllProductsAdmin(),
    getOrderStatsAdmin(),
  ])

  const allVariants = productsList.flatMap((p) => p.variants)
  const availableVariants = allVariants.filter(
    (v) => v.status === 'available'
  ).length
  const soldVariants = allVariants.filter((v) => v.status === 'sold').length

  return (
    <div className="min-h-screen bg-ivory">
      <AdminNav />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="border border-stone bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
              Available Stock
            </p>
            <p className="mt-2 font-serif text-3xl text-ink">
              {availableVariants}
            </p>
            <p className="text-xs text-muted mt-0.5">
              across {productsList.length} listings
            </p>
          </div>
          <div className="border border-stone bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
              Sold Pieces
            </p>
            <p className="mt-2 font-serif text-3xl text-ink">{soldVariants}</p>
            <p className="text-xs text-muted mt-0.5">variants marked sold</p>
          </div>
          <div className="border border-stone bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
              Awaiting Dispatch
            </p>
            <p className="mt-2 font-serif text-3xl text-ink">
              {orderStats.awaitingDispatch}
            </p>
            <Link
              href="/admin/orders"
              className="text-xs text-brass hover:underline mt-0.5 inline-block"
            >
              View orders →
            </Link>
          </div>
          <div className="border border-stone bg-white p-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
              Online Sales
            </p>
            <p className="mt-2 font-serif text-3xl text-ink">
              {formatGBP(orderStats.revenuePence)}
            </p>
            <p className="text-xs text-muted mt-0.5">
              {orderStats.totalOrders} total orders
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-3xl text-ink">Jewellery Pieces</h1>
            <p className="text-xs text-muted mt-1">
              Manage photos, one-of-a-kind variants, and live stock status.
            </p>
          </div>

          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-xs font-medium tracking-[0.16em] uppercase text-ivory hover:bg-brass-dark transition-colors"
          >
            <Plus className="h-4 w-4" />
            New Piece
          </Link>
        </div>

        <AdminProductsList initialProducts={productsList} />
      </main>
    </div>
  )
}
