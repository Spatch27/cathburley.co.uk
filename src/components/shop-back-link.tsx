'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import {
  LAST_SHOP_LABEL_KEY,
  LAST_SHOP_URL_KEY,
} from '@/components/shop-filter-tracker'

export function ShopBackLink({
  productCategory,
  fallbackHref,
  fallbackLabel,
}: {
  productCategory: string
  fallbackHref: string
  fallbackLabel: string
}) {
  const [targetHref, setTargetHref] = useState(fallbackHref)
  const [targetLabel, setTargetLabel] = useState(fallbackLabel)

  useEffect(() => {
    try {
      const savedHref = window.sessionStorage.getItem(LAST_SHOP_URL_KEY)
      const savedLabel = window.sessionStorage.getItem(LAST_SHOP_LABEL_KEY)
      if (!savedHref || !savedHref.startsWith('/shop')) return

      const url = new URL(savedHref, window.location.origin)
      const savedCategory = url.searchParams.get('category')

      // Only reuse the saved shop filter if it was "All Products" or matches this product's category
      if (!savedCategory || savedCategory === productCategory) {
        setTargetHref(savedHref)
        if (savedLabel) {
          setTargetLabel(savedLabel)
        }
      }
    } catch {
      // Keep fallback
    }
  }, [productCategory])

  return (
    <Link
      href={targetHref}
      className="link-editorial group inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-muted hover:text-ink py-0.5"
    >
      <ArrowLeft
        className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1"
        aria-hidden="true"
      />
      Back to {targetLabel}
    </Link>
  )
}
