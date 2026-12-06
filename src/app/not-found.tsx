import Link from 'next/link'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex flex-1 flex-col items-center justify-center px-4 py-24 text-center">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          404
        </p>
        <h1 className="mt-3 font-serif text-4xl sm:text-5xl text-ink">
          We couldn&apos;t find that page
        </h1>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
          The piece or page you&apos;re looking for may have moved or been
          removed. You can browse the full jewellery collection below.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/shop"
            className="btn-primary bg-ink px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark"
          >
            Browse Jewellery
          </Link>
          <Link
            href="/"
            className="btn-outline border border-stone px-6 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ink hover:border-ink hover:bg-linen/70"
          >
            Back to Home
          </Link>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
