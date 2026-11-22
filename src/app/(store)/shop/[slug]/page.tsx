import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { getProductBySlug, getPublishedProducts } from '@/lib/inventory'
import { ProductDetailClient } from '@/components/product-detail-client'
import { ProductCard } from '@/components/product-card'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Piece Not Found' }
  return {
    title: product.title,
    description: product.subtitle || product.description.slice(0, 155),
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) {
    notFound()
  }

  const allPublished = await getPublishedProducts({ includeSoldOut: false })
  const related = allPublished
    .filter((p) => p.id !== product.id)
    .slice(0, 3)

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-16">
      <div className="mb-8">
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Collection
        </Link>
      </div>

      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section className="mt-24 pt-14 border-t border-stone">
          <h2 className="font-serif text-3xl text-ink">More from the Studio</h2>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-8">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
