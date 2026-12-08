'use client'

import { useEffect } from 'react'

export const LAST_SHOP_URL_KEY = 'cathburley_last_shop_url_v1'
export const LAST_SHOP_LABEL_KEY = 'cathburley_last_shop_label_v1'

export function ShopFilterTracker({
  href,
  label,
}: {
  href: string
  label: string
}) {
  useEffect(() => {
    try {
      window.sessionStorage.setItem(LAST_SHOP_URL_KEY, href)
      window.sessionStorage.setItem(LAST_SHOP_LABEL_KEY, label)
    } catch {
      // Ignore private-browsing storage errors
    }
  }, [href, label])

  return null
}
