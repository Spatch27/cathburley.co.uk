import type { ReactNode } from 'react'
import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { BagDrawer } from '@/components/bag-drawer'

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <BagDrawer />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  )
}
