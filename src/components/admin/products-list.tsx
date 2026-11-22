'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Edit3, Eye, EyeOff } from 'lucide-react'
import { CATEGORY_LABELS, formatGBP } from '@/lib/format'
import type { ProductWithVariants } from '@/lib/inventory'
import type { ProductCategory, VariantStatus } from '@/db/schema'

export function AdminProductsList({
  initialProducts,
}: {
  initialProducts: ProductWithVariants[]
}) {
  const [items, setItems] = useState(initialProducts)
  const [busyVariantId, setBusyVariantId] = useState<string | null>(null)

  async function toggleVariantStatus(
    productId: string,
    variantId: string,
    currentStatus: VariantStatus
  ) {
    const nextStatus: VariantStatus =
      currentStatus === 'available' ? 'sold' : 'available'
    setBusyVariantId(variantId)

    try {
      const res = await fetch(`/api/admin/variants/${variantId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      if (res.ok) {
        setItems((prev) =>
          prev.map((p) =>
            p.id !== productId
              ? p
              : {
                  ...p,
                  variants: p.variants.map((v) =>
                    v.id === variantId ? { ...v, status: nextStatus } : v
                  ),
                }
          )
        )
      }
    } finally {
      setBusyVariantId(null)
    }
  }

  if (items.length === 0) {
    return (
      <div className="border border-stone bg-white p-12 text-center">
        <p className="font-serif text-2xl text-ink">No pieces added yet</p>
        <p className="mt-2 text-sm text-muted">
          Add your first one-of-a-kind piece or letter pendant batch.
        </p>
        <Link
          href="/admin/products/new"
          className="mt-6 inline-block bg-ink px-6 py-3 text-xs font-medium tracking-[0.16em] uppercase text-ivory hover:bg-brass-dark transition-colors"
        >
          + Add First Piece
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {items.map((product) => {
        const availableCount = product.variants.filter(
          (v) => v.status === 'available'
        ).length
        const cover = product.images[0] || product.variants[0]?.imageUrl || null
        const catLabel =
          product.category in CATEGORY_LABELS
            ? CATEGORY_LABELS[product.category as ProductCategory]
            : product.category

        return (
          <div
            key={product.id}
            className="border border-stone bg-white p-5 flex flex-col sm:flex-row gap-5"
          >
            <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-stone/70 bg-linen">
              {cover ? (
                <Image
                  src={cover}
                  alt={product.title}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-widest text-muted">
                  No Photo
                </div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/admin/products/${product.id}`}
                      className="font-serif text-2xl text-ink hover:text-brass transition-colors"
                    >
                      {product.title}
                    </Link>
                    {product.published ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-emerald-800 border border-emerald-200">
                        <Eye className="h-3 w-3" /> Live
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-stone/50 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted">
                        <EyeOff className="h-3 w-3" /> Draft
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-muted">
                    {catLabel} · {formatGBP(product.pricePence)} ·{' '}
                    <span className="text-ink font-medium">
                      {availableCount} of {product.variants.length} available
                    </span>
                  </p>
                </div>

                <Link
                  href={`/admin/products/${product.id}`}
                  className="inline-flex items-center gap-1.5 border border-stone px-3.5 py-2 text-xs font-medium tracking-[0.12em] uppercase text-ink hover:border-ink transition-colors"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Piece
                </Link>
              </div>

              {/* Quick 1-click stock toggle chips */}
              <div className="mt-4 pt-3 border-t border-stone/60">
                <p className="text-[10px] uppercase tracking-[0.14em] text-muted mb-2">
                  Quick Stock Toggle (click to mark Available / Sold):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {product.variants.map((variant) => {
                    const isAvail = variant.status === 'available'
                    const isReserved = variant.status === 'reserved'
                    const isBusy = busyVariantId === variant.id
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          toggleVariantStatus(
                            product.id,
                            variant.id,
                            variant.status
                          )
                        }
                        className={`px-2.5 py-1 text-xs border transition-all cursor-pointer disabled:opacity-50 ${
                          isAvail
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                            : isReserved
                              ? 'border-amber-300 bg-amber-50 text-amber-900'
                              : 'border-stone bg-linen text-muted line-through hover:border-ink'
                        }`}
                        title={`SKU: ${variant.sku} · Status: ${variant.status}`}
                      >
                        {variant.label}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
