'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { track } from '@vercel/analytics'
import { ArrowRight, Lock, Trash2, X } from 'lucide-react'
import { getBagItemKey, useBag } from '@/components/bag-provider'
import {
  getActiveCheckoutSessionId,
  setActiveCheckoutSessionId,
} from '@/lib/checkout-session-storage'
import {
  formatGBP,
  FREE_SHIPPING_THRESHOLD_PENCE,
  ROYAL_MAIL_TRACKED_48_PENCE,
} from '@/lib/format'

const USE_EMBEDDED_CHECKOUT = Boolean(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
)

export function BagDrawer() {
  const router = useRouter()
  const { items, isOpen, closeBag, removeItem, removeItems, subtotalPence } =
    useBag()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeBag()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, closeBag])

  const remainingForFree = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_PENCE - subtotalPence
  )
  const progressPct = Math.min(
    100,
    Math.round((subtotalPence / FREE_SHIPPING_THRESHOLD_PENCE) * 100)
  )

  async function handleCheckout() {
    if (items.length === 0 || loading) return
    setError(null)

    if (USE_EMBEDDED_CHECKOUT) {
      closeBag()
      router.push('/checkout')
      return
    }

    setLoading(true)

    try {
      const previousSessionId = getActiveCheckoutSessionId()
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(previousSessionId ? { previousSessionId } : {}),
          items: items.map((i) => ({
            variantId: i.variantId,
            ...(i.customOption ? { customOption: i.customOption } : {}),
          })),
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        if (Array.isArray(data.unavailableIds) && data.unavailableIds.length > 0) {
          removeItems(data.unavailableIds)
        }
        setError(data.error || 'Could not start checkout.')
        setLoading(false)
        return
      }

      if (data.sessionId) {
        setActiveCheckoutSessionId(data.sessionId)
      }

      if (data.url) {
        track('begin_checkout', { items: items.length })
        window.location.href = data.url
      } else {
        setError('Checkout URL missing. Please try again.')
        setLoading(false)
      }
    } catch {
      setError('Network error starting checkout. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div
      aria-hidden={!isOpen}
      inert={!isOpen}
      className={`fixed inset-0 z-50 flex justify-end transition-visibility duration-350 ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div
        className={`fixed inset-0 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'opacity-100' : 'opacity-0'
        }`}
        onClick={closeBag}
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Shopping bag"
        className={`relative z-10 flex h-full w-full max-w-md flex-col bg-ivory shadow-2xl transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-stone px-6 py-5">
          <div>
            <h2 className="font-serif text-2xl text-ink">Your Bag</h2>
            <p className="text-xs text-muted">
              Items are reserved for 30 minutes at checkout
            </p>
          </div>
          <button
            type="button"
            onClick={closeBag}
            className="p-2 -mr-2 text-muted hover:text-ink transition-colors cursor-pointer"
            aria-label="Close bag"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-stone/70 bg-linen/60 px-6 py-3">
            <p className="text-xs text-ink">
              {remainingForFree === 0 ? (
                <span>
                  You&apos;ve unlocked{' '}
                  <strong className="font-semibold">
                    free Royal Mail Tracked 48 delivery
                  </strong>
                </span>
              ) : (
                <span>
                  Add{' '}
                  <strong className="font-semibold">
                    {formatGBP(remainingForFree)}
                  </strong>{' '}
                  more for free UK delivery
                </span>
              )}
            </p>
            <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-stone">
              <div
                className="h-full bg-brass transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {error && (
            <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error}
            </div>
          )}

          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <p className="font-serif text-2xl text-ink">Your bag is empty</p>
              <p className="mt-2 text-sm text-muted max-w-xs">
                Explore handmade silver, brass, and gold-plated pieces from my
                workshop.
              </p>
              <Link
                href="/shop"
                onClick={closeBag}
                className="btn-outline mt-6 inline-flex items-center gap-2 border border-ink px-6 py-2.5 text-xs tracking-[0.16em] uppercase text-ink hover:bg-ink hover:text-ivory"
              >
                Browse Collection
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-stone/80">
              {items.map((item) => {
                const itemKey = getBagItemKey(item)
                return (
                  <li key={itemKey} className="flex gap-4 py-5 first:pt-0">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-linen border border-stone/60">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.productTitle}
                          fill
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-widest text-muted">
                          Piece
                        </div>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/shop/${item.productSlug}`}
                            onClick={closeBag}
                            className="font-serif text-lg leading-snug text-ink hover:text-brass transition-colors"
                          >
                            {item.productTitle}
                          </Link>
                          {item.variantLabel &&
                            item.variantLabel !== 'Standard' &&
                            item.variantLabel !== 'One of a Kind' && (
                              <p className="mt-0.5 text-xs text-muted">
                                {item.variantLabel}
                              </p>
                            )}
                          {item.photoNote && (
                            <p className="mt-0.5 text-[11px] text-brass-dark">
                              {item.photoNote}
                            </p>
                          )}
                          {item.madeToOrder && (
                            <p className="mt-0.5 text-[11px] text-brass">
                              Made to order
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(itemKey)}
                          className="p-1 text-muted hover:text-red-700 transition-colors cursor-pointer"
                          aria-label={`Remove ${item.productTitle}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-sm font-medium text-ink">
                        {formatGBP(item.pricePence)}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-stone bg-linen/40 px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span className="text-ink font-medium">
                  {formatGBP(subtotalPence)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-muted">
                <span>UK Royal Mail Delivery</span>
                <span>
                  {remainingForFree === 0
                    ? 'Free'
                    : `From ${formatGBP(ROYAL_MAIL_TRACKED_48_PENCE)}`}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={loading}
              className="btn-primary group flex w-full items-center justify-center gap-2 bg-ink px-6 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                'Reserving your piece…'
              ) : (
                <>
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
                </>
              )}
            </button>

            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
              <Lock className="h-3 w-3" />
              Secure Stripe checkout · Apple Pay, Google Pay &amp; cards
            </p>
          </div>
        )}
      </aside>
    </div>
  )
}
