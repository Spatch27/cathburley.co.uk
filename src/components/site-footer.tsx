import Link from 'next/link'
import { CathBurleyMonogram, CathBurleyStacked } from '@/components/brand-logo'

export function SiteFooter() {
  return (
    <footer className="border-t border-stone bg-linen/60 mt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <Link href="/" className="inline-block text-ink hover:text-brass transition-colors">
              <CathBurleyStacked className="h-14 w-auto" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted max-w-xs">
              One-of-a-kind contemporary jewellery, hand-forged in small batches
              in the UK using recycled sterling silver, gold, and natural stones.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-ink">
              Collections
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/shop" className="hover:text-ink transition-colors">
                  All Pieces
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=necklaces"
                  className="hover:text-ink transition-colors"
                >
                  Necklaces
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=earrings"
                  className="hover:text-ink transition-colors"
                >
                  Earrings
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=bracelets"
                  className="hover:text-ink transition-colors"
                >
                  Bracelets
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=bangles"
                  className="hover:text-ink transition-colors"
                >
                  Bangles
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-ink">
              Information
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/about" className="hover:text-ink transition-colors">
                  About the Studio
                </Link>
              </li>
              <li>
                <Link
                  href="/about#delivery"
                  className="hover:text-ink transition-colors"
                >
                  UK Delivery &amp; Returns
                </Link>
              </li>
              <li>
                <Link
                  href="/about#care"
                  className="hover:text-ink transition-colors"
                >
                  Jewellery Care
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="text-muted/70 hover:text-ink transition-colors"
                >
                  Studio Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-stone/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <div className="flex items-center gap-3">
            <CathBurleyMonogram className="h-5 w-auto text-ink/75" />
            <p>© {new Date().getFullYear()} Cath Burley Jewellery · cathburley.co.uk</p>
          </div>
          <p>Secure checkout powered by Stripe · Apple Pay &amp; Google Pay accepted</p>
        </div>
      </div>
    </footer>
  )
}
