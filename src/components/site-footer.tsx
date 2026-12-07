import Link from 'next/link'
import { ExternalLink, Instagram, Mail, MapPin } from 'lucide-react'
import { CathBurleyMonogram, CathBurleyStacked } from '@/components/brand-logo'

export function SiteFooter() {
  return (
    <footer className="border-t border-stone bg-linen/60 mt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div>
            <Link
              href="/"
              aria-label="Cath Burley Jewellery — Home"
              className="inline-block text-ink hover:text-brass transition-colors duration-300"
            >
              <CathBurleyStacked className="h-14 w-auto" />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-muted max-w-xs">
              Handmade silver and 24ct gold-plated jewellery, all individually
              made in my workshop in beautiful East Devon.
            </p>
            <div className="mt-5 flex flex-col gap-2 text-xs text-muted">
              <a
                href="mailto:cathburley@live.co.uk"
                className="link-editorial w-fit inline-flex items-center gap-2 hover:text-ink"
              >
                <Mail className="h-3.5 w-3.5 text-brass stroke-[1.5]" />
                cathburley@live.co.uk
              </a>
              <a
                href="https://instagram.com/cathburleyjewellery"
                target="_blank"
                rel="noopener noreferrer"
                className="link-editorial w-fit inline-flex items-center gap-2 hover:text-ink"
              >
                <Instagram className="h-3.5 w-3.5 text-brass stroke-[1.5]" />
                @cathburleyjewellery
              </a>
              <a
                href="https://www.the-treasury.co.uk/"
                target="_blank"
                rel="noopener noreferrer"
                className="link-editorial w-fit inline-flex items-center gap-2 hover:text-ink"
              >
                <MapPin className="h-3.5 w-3.5 text-brass stroke-[1.5]" />
                Also available at The Treasury, Budleigh Salterton
                <ExternalLink className="h-3 w-3 text-muted/70" />
              </a>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-ink">
              Shop
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted">
              <li>
                <Link href="/shop" className="link-editorial hover:text-ink">
                  All Jewellery
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=necklaces"
                  className="link-editorial hover:text-ink"
                >
                  Necklaces
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=earrings"
                  className="link-editorial hover:text-ink"
                >
                  Earrings
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=bracelets"
                  className="link-editorial hover:text-ink"
                >
                  Bracelets
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=collectables"
                  className="link-editorial hover:text-ink"
                >
                  Collectables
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
                <Link href="/about" className="link-editorial hover:text-ink">
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/about#delivery"
                  className="link-editorial hover:text-ink"
                >
                  Delivery &amp; Returns
                </Link>
              </li>
              <li>
                <Link
                  href="/about#care"
                  className="link-editorial hover:text-ink"
                >
                  Jewellery Care
                </Link>
              </li>
              <li>
                <Link
                  href="/about#contact"
                  className="link-editorial hover:text-ink"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link
                  href="/about#privacy"
                  className="link-editorial hover:text-ink"
                >
                  Privacy Notice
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
