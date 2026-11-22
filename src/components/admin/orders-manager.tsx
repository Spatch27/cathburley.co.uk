'use client'

import { useState } from 'react'
import { Check, Truck } from 'lucide-react'
import { ORDER_STATUSES, type Order, type OrderItem, type OrderStatus } from '@/db/schema'
import { formatGBP } from '@/lib/format'

export interface OrderWithItems extends Order {
  items: OrderItem[]
}

export function OrdersManager({
  initialOrders,
}: {
  initialOrders: OrderWithItems[]
}) {
  const [orders, setOrders] = useState(initialOrders)
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        initialOrders.map((o) => [o.id, o.trackingNumber ?? ''])
      )
  )
  const [savingId, setSavingId] = useState<string | null>(null)
  const [savedId, setSavedId] = useState<string | null>(null)

  async function saveOrder(orderId: string, status: OrderStatus) {
    setSavingId(orderId)
    setSavedId(null)
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          trackingNumber: trackingDrafts[orderId] ?? '',
        }),
      })
      if (res.ok) {
        const data = await res.json()
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o))
        )
        setSavedId(orderId)
        setTimeout(() => setSavedId(null), 2000)
      }
    } finally {
      setSavingId(null)
    }
  }

  if (orders.length === 0) {
    return (
      <div className="border border-stone bg-white p-12 text-center">
        <p className="font-serif text-2xl text-ink">No orders yet</p>
        <p className="mt-2 text-sm text-muted">
          Completed Stripe checkouts will appear here automatically with the
          customer&apos;s UK delivery address and Royal Mail option.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      {orders.map((order) => (
        <div key={order.id} className="border border-stone bg-white p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone/70 pb-4">
            <div>
              <div className="flex items-center gap-3">
                <p className="font-mono text-sm font-semibold text-ink">
                  {order.orderNumber}
                </p>
                <span
                  className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    order.status === 'dispatched'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : order.status === 'refunded'
                        ? 'bg-stone/50 text-muted'
                        : 'bg-amber-50 text-amber-900 border border-amber-200'
                  }`}
                >
                  {order.status}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted">
                {new Date(order.createdAt).toLocaleString('en-GB', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}{' '}
                · {order.customerName || 'Customer'} ({order.customerEmail})
              </p>
            </div>

            <div className="text-right">
              <p className="text-lg font-medium text-ink">
                {formatGBP(order.totalPence)}
              </p>
              <p className="text-xs text-muted">{order.shippingMethod}</p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Pieces
              </p>
              <ul className="mt-2 space-y-1.5 text-sm">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between gap-2">
                    <span className="text-ink">
                      {item.productTitle}{' '}
                      <span className="text-muted">({item.variantLabel})</span>
                    </span>
                    <span className="text-muted shrink-0">
                      {formatGBP(item.pricePence)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Delivery Address
              </p>
              {order.shippingAddress ? (
                <p className="mt-2 text-xs leading-relaxed text-ink">
                  {order.shippingAddress.name && (
                    <>
                      {order.shippingAddress.name}
                      <br />
                    </>
                  )}
                  {order.shippingAddress.line1}
                  {order.shippingAddress.line2 && (
                    <>
                      <br />
                      {order.shippingAddress.line2}
                    </>
                  )}
                  <br />
                  {order.shippingAddress.city}{' '}
                  {order.shippingAddress.postal_code}
                </p>
              ) : (
                <p className="mt-2 text-xs text-muted">Not provided</p>
              )}
            </div>

            <div className="md:col-span-4 space-y-2.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                Dispatch &amp; Tracking
              </p>
              <input
                type="text"
                value={trackingDrafts[order.id] ?? ''}
                onChange={(e) =>
                  setTrackingDrafts((prev) => ({
                    ...prev,
                    [order.id]: e.target.value,
                  }))
                }
                placeholder="Royal Mail tracking number"
                className="w-full border border-stone px-3 py-2 text-xs font-mono focus:border-ink focus:outline-none"
              />
              <div className="flex gap-2">
                <select
                  value={order.status}
                  onChange={(e) =>
                    saveOrder(order.id, e.target.value as OrderStatus)
                  }
                  disabled={savingId === order.id}
                  className="flex-1 border border-stone bg-white px-2.5 py-2 text-xs focus:border-ink focus:outline-none"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st.charAt(0).toUpperCase() + st.slice(1)}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={savingId === order.id}
                  onClick={() => saveOrder(order.id, 'dispatched')}
                  className="inline-flex items-center gap-1.5 bg-ink px-3.5 py-2 text-xs uppercase tracking-[0.12em] text-ivory hover:bg-brass-dark disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {savedId === order.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" /> Saved
                    </>
                  ) : (
                    <>
                      <Truck className="h-3.5 w-3.5" /> Mark Dispatched
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
