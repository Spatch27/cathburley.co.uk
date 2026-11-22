import Link from 'next/link'
import { ReleaseReservation } from '@/components/release-reservation'

export const metadata = {
  title: 'Checkout Cancelled',
}

export default async function CheckoutCancelledPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id: sessionId } = await searchParams

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8 py-24 text-center">
      <ReleaseReservation sessionId={sessionId} />

      <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-brass">
        Checkout Cancelled
      </p>
      <h1 className="mt-3 font-serif text-4xl text-ink">
        No payment was taken
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted">
        Your reservation has been released and your selected pieces remain in
        your bag if you&apos;d like to try again.
      </p>

      <div className="mt-8 flex justify-center gap-4">
        <Link
          href="/shop"
          className="bg-ink px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark transition-colors"
        >
          Return to Shop
        </Link>
      </div>
    </div>
  )
}
