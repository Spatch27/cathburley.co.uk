'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { track } from '@vercel/analytics'
import { loadStripe } from '@stripe/stripe-js'
import {
  EmbeddedCheckout,
  EmbeddedCheckoutProvider,
} from '@stripe/react-stripe-js'
import { ArrowLeft, Lock } from 'lucide-react'
import { useBag } from '@/components/bag-provider'
import {
  clearActiveCheckoutSessionId,
  getActiveCheckoutSessionId,
  setActiveCheckoutSessionId,
  waitForPendingCheckoutRelease,
} from '@/lib/checkout-session-storage'

const publishableKey = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || ''

export function EmbeddedCheckoutClient() {
  const router = useRouter()
  const { items, hydrated, removeItems } = useBag()
  const [clientSecret, setClientSecret] = useState<string | null>(null)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [releasing, setReleasing] = useState(false)
  const startedRef = useRef(false)

  const stripePromise = useMemo(
    () => (publishableKey ? loadStripe(publishableKey) : null),
    []
  )

  useEffect(() => {
    if (!hydrated || startedRef.current) return
    if (items.length === 0) return

    if (!publishableKey) {
      setError('Checkout is not configured yet. Please try again shortly.')
      return
    }

    startedRef.current = true

    async function createSession() {
      try {
        await waitForPendingCheckoutRelease()
        const previousSessionId = getActiveCheckoutSessionId()
        const res = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'embedded',
            ...(previousSessionId ? { previousSessionId } : {}),
            items: items.map((i) => ({
              variantId: i.variantId,
              ...(i.customOption ? { customOption: i.customOption } : {}),
            })),
          }),
        })

        const data = await res.json()
        if (!res.ok) {
          if (
            Array.isArray(data.unavailableIds) &&
            data.unavailableIds.length > 0
          ) {
            removeItems(data.unavailableIds)
          }
          setError(data.error || 'Could not start checkout. Please try again.')
          return
        }

        if (!data.clientSecret) {
          setError('Could not initialise checkout. Please try again.')
          return
        }

        setClientSecret(data.clientSecret)
        track('begin_checkout', { items: items.length })
        if (data.sessionId) {
          setSessionId(data.sessionId)
          setActiveCheckoutSessionId(data.sessionId)
        }
      } catch {
        setError('Network error starting checkout. Please try again.')
      }
    }

    createSession()
  }, [hydrated, items, removeItems])

  async function handleBackToShop() {
    if (releasing) return
    const activeId = sessionId || getActiveCheckoutSessionId()
    clearActiveCheckoutSessionId()
    if (activeId) {
      setReleasing(true)
      try {
        await fetch('/api/checkout/release', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId: activeId }),
        })
      } catch {
        // Best-effort release; Stripe expires session automatically after 30 min
      } finally {
        setReleasing(false)
      }
    }
    router.push('/shop')
  }

  if (!hydrated) {
    return (
      <div className="py-24 text-center text-sm text-muted">
        Preparing your secure checkout…
      </div>
    )
  }

  if (items.length === 0 && !clientSecret) {
    return (
      <div className="mx-auto max-w-xl py-20 text-center">
        <h1 className="font-serif text-4xl text-ink">Your bag is empty</h1>
        <p className="mt-3 text-sm text-muted">
          Add a piece to your bag before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="btn-primary mt-8 inline-block bg-ink px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark"
        >
          Browse Collection
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-10 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone pb-6">
        <div>
          <button
            type="button"
            onClick={handleBackToShop}
            disabled={releasing}
            className="link-editorial group inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-muted hover:text-ink py-0.5 cursor-pointer disabled:opacity-60"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1"
              aria-hidden="true"
            />
            {releasing ? 'Returning to shop…' : 'Back to Shop'}
          </button>
          <h1 className="mt-3 font-serif text-4xl text-ink">Checkout</h1>
        </div>

        <p className="flex items-center gap-1.5 text-xs text-muted">
          <Lock className="h-3.5 w-3.5 text-brass" aria-hidden="true" />
          Secured by Stripe · Reserved for 30 minutes
        </p>
      </div>

      {error ? (
        <div className="mt-8 border border-red-200 bg-red-50 p-6 text-sm text-red-800 space-y-4">
          <p>{error}</p>
          <Link
            href="/shop"
            className="btn-outline inline-block border border-ink px-5 py-2.5 text-xs font-medium tracking-[0.16em] uppercase text-ink hover:bg-ink hover:text-ivory"
          >
            Return to Shop
          </Link>
        </div>
      ) : !clientSecret || !stripePromise ? (
        <div className="mt-10 border border-stone bg-linen/40 px-6 py-24 text-center text-sm text-muted">
          Reserving your piece and loading secure Stripe checkout…
        </div>
      ) : (
        <div className="mt-8 overflow-hidden border border-stone bg-white p-3 sm:p-6">
          <EmbeddedCheckoutProvider
            stripe={stripePromise}
            options={{ clientSecret }}
          >
            <EmbeddedCheckout />
          </EmbeddedCheckoutProvider>
        </div>
      )}
    </div>
  )
}
