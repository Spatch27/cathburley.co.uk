import { requireAdmin } from '@/lib/auth'
import { AdminNav } from '@/components/admin/admin-nav'
import { ProductEditor } from '@/components/admin/product-editor'

export const dynamic = 'force-dynamic'

export default async function NewProductPage() {
  await requireAdmin()

  return (
    <div className="min-h-screen bg-ivory">
      <AdminNav />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
        <ProductEditor />
      </main>
    </div>
  )
}
