'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, ShoppingBag, X } from 'lucide-react'
import { useBag } from '@/components/bag-provider'
import { CathBurleyWordmark } from '@/components/brand-logo'

const NAV_LINKS = [
  { href: '/shop', label: 'Shop All' },
  { href: '/shop?category=necklaces', label: 'Necklaces' },
  { href: '/shop?category=earrings', label: 'Earrings' },
  { href: '/shop?category=bracelets', label: 'Bracelets' },
  { href: '/shop?category=bangles', label: 'Bangles' },
  { href: '/about', label: 'Studio & Care' },
]

export function SiteHeader() {
  const { items, openBag } = useBag()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 border-b border-stone/80 bg-ivory/95 backdrop-blur-md">
      <div className="bg-ink text-ivory text-center text-[11px] tracking-[0.18em] uppercase py-2 px-4">
        Handmade in small batches · Complimentary UK Royal Mail delivery over £75
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="p-2 -ml-2 text-ink hover:text-brass transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <Link
          href="/"
          className="text-ink hover:text-brass transition-colors py-1"
          aria-label="Cath Burley Jewellery — Home"
        >
          <CathBurleyWordmark className="h-7 sm:h-8 w-auto" />
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs tracking-[0.14em] uppercase text-muted hover:text-ink transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={openBag}
          className="flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-ink hover:text-brass transition-colors cursor-pointer"
          aria-label="Open shopping bag"
        >
          <ShoppingBag className="h-4 w-4 stroke-[1.5]" />
          <span className="hidden sm:inline">Bag</span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[10px] font-medium text-ivory">
            {items.length}
          </span>
        </button>
      </div>

      {mobileOpen && (
        <nav className="md:hidden border-t border-stone bg-ivory px-6 py-4 space-y-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="block text-xs tracking-[0.16em] uppercase text-ink py-1.5"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  )
}
