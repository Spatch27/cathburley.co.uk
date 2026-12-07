import Link from 'next/link'
import { CheckCircle2 } from 'lucide-react'
import { getStripe } from '@/lib/stripe'
import { fulfillCheckoutSession } from '@/lib/inventory'
import { formatGBP } from '@/lib/format'
import { ClearBagOnSuccess } from '@/components/clear-bag-on-success'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Order Confirmed',
  robots: { index: false, follow: false },
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id: sessionId } = await searchParams

  let order = null
  let errorMessage: string | null = null

  if (sessionId) {
    try {
      const stripe = getStripe()
      const session = await stripe.checkout.sessions.retrieve(sessionId)
      if (session.payment_status === 'paid') {
        order = await fulfillCheckoutSession(session)
      } else {
        errorMessage =
          'Your payment is still processing. You will receive an email receipt from Stripe once confirmed.'
      }
    } catch (err) {
      console.error('Order verification error:', err)
      errorMessage =
        'We could not look up that order reference. If your card was charged, Stripe has emailed your receipt.'
    }
  } else {
    errorMessage = 'No checkout session was provided.'
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-20">
      <ClearBagOnSuccess />

      <div className="border border-stone bg-linen/50 p-8 sm:p-12">
        <div className="flex items-center gap-3 text-emerald-800">
          <CheckCircle2 className="h-6 w-6" />
          <p className="text-xs font-semibold tracking-[0.18em] uppercase">
            Thank You for Your Order
          </p>
        </div>

        <h1 className="mt-4 font-serif text-4xl text-ink">
          {order ? 'Thank you — your order is confirmed' : 'Order Received'}
        </h1>

        {errorMessage && (
          <p className="mt-4 text-sm text-muted">{errorMessage}</p>
        )}

        {order && (
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-2 gap-4 border-y border-stone py-4 text-xs">
              <div>
                <p className="uppercase tracking-[0.14em] text-muted">
                  Order Reference
                </p>
                <p className="mt-1 font-mono text-sm text-ink">
                  {order.orderNumber}
                </p>
              </div>
              <div>
                <p className="uppercase tracking-[0.14em] text-muted">
                  Confirmation Sent To
                </p>
                <p className="mt-1 text-sm text-ink">{order.customerEmail}</p>
              </div>
            </div>

            {order.items.length > 0 && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink">
                  Your Order
                </p>
                <ul className="mt-3 divide-y divide-stone/70">
                  {order.items.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between py-3 text-sm"
                    >
                      <div>
                        <p className="font-serif text-lg text-ink">
                          {item.productTitle}
                        </p>
                        {item.variantLabel &&
                          item.variantLabel !== 'Standard' &&
                          item.variantLabel !== 'One of a Kind' && (
                            <p className="text-xs text-muted">
                              {item.variantLabel}
                            </p>
                          )}
                      </div>
                      <p className="font-medium text-ink">
                        {formatGBP(item.pricePence)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="space-y-1.5 border-t border-stone pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>{order.shippingMethod}</span>
                <span>
                  {order.shippingPence === 0
                    ? 'Free'
                    : formatGBP(order.shippingPence)}
                </span>
              </div>
              <div className="flex justify-between font-medium text-ink text-base pt-1">
                <span>Total Paid</span>
                <span>{formatGBP(order.totalPence)}</span>
              </div>
            </div>

            {order.shippingAddress && (
              <div className="border-t border-stone pt-4 text-xs text-muted">
                <p className="font-semibold uppercase tracking-[0.14em] text-ink">
                  Delivery Address
                </p>
                <p className="mt-2 leading-relaxed">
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
              </div>
            )}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/shop"
            className="btn-primary inline-block bg-ink px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark"
          >
            Continue Browsing
          </Link>
          <p className="text-xs text-muted">
            Questions? Email{' '}
            <a
              href="mailto:cathburley@live.co.uk"
              className="link-editorial text-ink hover:text-brass"
            >
              cathburley@live.co.uk
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}
