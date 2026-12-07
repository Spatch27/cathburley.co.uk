'use client'

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { ArrowRight, ShoppingBag } from 'lucide-react'
import { useBag } from '@/components/bag-provider'
import { CathBurleyWordmark } from '@/components/brand-logo'

const NAV_LINKS = [
  { href: '/shop', label: 'Shop All', category: null },
  { href: '/shop?category=necklaces', label: 'Necklaces', category: 'necklaces' },
  { href: '/shop?category=earrings', label: 'Earrings', category: 'earrings' },
  { href: '/shop?category=bracelets', label: 'Bracelets', category: 'bracelets' },
  { href: '/about', label: 'About', category: 'about' },
] as const

function useActiveHref() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const category = searchParams.get('category')

  return (link: (typeof NAV_LINKS)[number]) => {
    if (link.href === '/about') return pathname === '/about'
    if (pathname !== '/shop') return false
    if (link.category === null) return !category || category === 'all'
    return category === link.category
  }
}

function DesktopNavLinks() {
  const isActive = useActiveHref()

  return (
    <nav
      className="hidden lg:flex items-center gap-6 xl:gap-8"
      aria-label="Primary navigation"
    >
      {NAV_LINKS.map((link) => {
        const active = isActive(link)
        return (
          <Link
            key={link.href}
            href={link.href}
            data-active={active ? 'true' : undefined}
            aria-current={active ? 'page' : undefined}
            className={`link-editorial whitespace-nowrap py-1 text-xs tracking-[0.14em] uppercase ${
              active ? 'text-ink font-medium' : 'text-muted hover:text-ink'
            }`}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}

function DesktopNavFallback() {
  return (
    <nav
      className="hidden lg:flex items-center gap-6 xl:gap-8"
      aria-label="Primary navigation"
    >
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className="link-editorial whitespace-nowrap py-1 text-xs tracking-[0.14em] uppercase text-muted hover:text-ink"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )
}

function MobileNavList({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const isActive = useActiveHref()

  return (
    <ul className="divide-y divide-stone/60 px-6 py-2">
      {NAV_LINKS.map((link, idx) => {
        const active = isActive(link)
        return (
          <li
            key={link.href}
            style={{
              transitionDelay: open ? `${idx * 45}ms` : '0ms',
            }}
            className={`transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              open ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1.5'
            }`}
          >
            <Link
              href={link.href}
              onClick={onClose}
              tabIndex={open ? 0 : -1}
              aria-current={active ? 'page' : undefined}
              className={`group flex items-center justify-between py-3.5 text-xs tracking-[0.16em] uppercase transition-colors duration-200 ${
                active
                  ? 'text-brass-dark font-medium'
                  : 'text-ink hover:text-brass'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={`h-1.5 w-1.5 rounded-full transition-all duration-200 ${
                    active
                      ? 'bg-brass scale-100'
                      : 'bg-brass/0 scale-0 group-hover:bg-brass/60 group-hover:scale-100'
                  }`}
                />
                {link.label}
              </span>
              <ArrowRight className="h-3.5 w-3.5 text-muted/60 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 group-hover:text-brass" />
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

export function SiteHeader() {
  const { items, openBag } = useBag()
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()

  // Close mobile menu automatically when navigating to a new route
  useEffect(() => {
    setMobileOpen(false)
  }, [pathname])

  // Close mobile menu on Escape
  useEffect(() => {
    if (!mobileOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  return (
    <header className="sticky top-0 z-40 border-b border-stone/80 bg-ivory/95 backdrop-blur-md">
      <div className="bg-ink text-ivory text-center text-[11px] tracking-[0.18em] uppercase py-2 px-4">
        Handmade in East Devon · Free UK Royal Mail delivery over £75
      </div>

      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8">
        {/* Animated Hamburger -> X Toggle (< lg) */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="group relative flex h-10 w-10 -ml-2 items-center justify-center text-ink hover:text-brass transition-colors duration-200 cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
          >
            <span className="relative h-3.5 w-5">
              <span
                className={`absolute left-0 block h-[1.5px] w-5 bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileOpen ? 'top-1.5 rotate-45' : 'top-0 rotate-0'
                }`}
              />
              <span
                className={`absolute left-0 top-1.5 block h-[1.5px] w-5 bg-current transition-all duration-200 ease-out ${
                  mobileOpen ? 'opacity-0 scale-x-50' : 'opacity-100 scale-x-100'
                }`}
              />
              <span
                className={`absolute left-0 block h-[1.5px] w-5 bg-current transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  mobileOpen ? 'top-1.5 -rotate-45' : 'top-3 rotate-0'
                }`}
              />
            </span>
          </button>
        </div>

        <Link
          href="/"
          className="shrink-0 text-ink hover:text-brass transition-colors duration-300 py-1"
          aria-label="Cath Burley Jewellery — Home"
        >
          <CathBurleyWordmark className="h-7 sm:h-8 w-auto" />
        </Link>

        <Suspense fallback={<DesktopNavFallback />}>
          <DesktopNavLinks />
        </Suspense>

        <button
          type="button"
          onClick={openBag}
          className="group shrink-0 flex items-center gap-2 whitespace-nowrap text-xs tracking-[0.14em] uppercase text-ink hover:text-brass transition-colors duration-250 cursor-pointer"
          aria-label="Open shopping bag"
        >
          <ShoppingBag className="h-4 w-4 stroke-[1.5] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5" />
          <span className="hidden sm:inline">Bag</span>
          <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-ink px-1.5 text-[10px] font-medium text-ivory transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-brass-dark group-hover:scale-105">
            {items.length}
          </span>
        </button>
      </div>

      {/* Smoothly Expanding Mobile Menu Drawer (< lg) */}
      <div
        id="mobile-nav-drawer"
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          mobileOpen
            ? 'grid-rows-[1fr] opacity-100 border-t border-stone/80'
            : 'grid-rows-[0fr] opacity-0 border-t border-transparent pointer-events-none'
        }`}
      >
        <nav
          className="overflow-hidden bg-ivory/98 backdrop-blur-md shadow-[0_14px_30px_-20px_rgba(28,25,23,0.28)]"
          aria-label="Mobile navigation"
        >
          <Suspense fallback={null}>
            <MobileNavList
              open={mobileOpen}
              onClose={() => setMobileOpen(false)}
            />
          </Suspense>
        </nav>
      </div>
    </header>
  )
}
