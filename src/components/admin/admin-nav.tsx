'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ExternalLink, LogOut, Package, ShoppingBag } from 'lucide-react'
import { CathBurleyMonogram } from '@/components/brand-logo'

export function AdminNav() {
  const pathname = usePathname()
  const router = useRouter()

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/admin/login')
    router.refresh()
  }

  const isOrders = pathname.startsWith('/admin/orders')
  const isPieces = !isOrders

  return (
    <header className="border-b border-stone bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-6 sm:gap-8">
          <Link
            href="/admin"
            className="flex items-center gap-2.5 text-ink hover:text-brass transition-colors"
          >
            <CathBurleyMonogram className="h-6 w-auto" />
            <span className="font-sans text-[10px] font-semibold tracking-[0.2em] uppercase text-brass">
              Studio Admin
            </span>
          </Link>

          <nav className="flex items-center gap-1 sm:gap-2">
            <Link
              href="/admin"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-[0.1em] uppercase rounded transition-colors ${
                isPieces
                  ? 'bg-ink text-ivory'
                  : 'text-muted hover:text-ink hover:bg-linen'
              }`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              Pieces
            </Link>
            <Link
              href="/admin/orders"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium tracking-[0.1em] uppercase rounded transition-colors ${
                isOrders
                  ? 'bg-ink text-ivory'
                  : 'text-muted hover:text-ink hover:bg-linen'
              }`}
            >
              <Package className="h-3.5 w-3.5" />
              Orders
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink transition-colors"
          >
            <span className="hidden sm:inline">View Store</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 border border-stone px-3 py-1.5 text-xs text-muted hover:border-ink hover:text-ink transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  )
}
