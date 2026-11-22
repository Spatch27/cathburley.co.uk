import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import { getProductByIdAdmin } from '@/lib/inventory'
import { AdminNav } from '@/components/admin/admin-nav'
import { ProductEditor } from '@/components/admin/product-editor'

export const dynamic = 'force-dynamic'

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  await requireAdmin()
  const { id } = await params
  const product = await getProductByIdAdmin(id)
  if (!product) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-ivory">
      <AdminNav />
      <main className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
        <ProductEditor product={product} />
      </main>
    </div>
  )
}
