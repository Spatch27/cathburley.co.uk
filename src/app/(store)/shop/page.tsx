import Link from 'next/link'
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/db/schema'
import { CATEGORY_LABELS } from '@/lib/format'
import { getPublishedProducts } from '@/lib/inventory'
import { ProductCard } from '@/components/product-card'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Shop Collection',
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sold?: string }>
}) {
  const params = await searchParams
  const activeCategory = params.category || 'all'
  const showSold = params.sold !== 'hide'

  const allItems = await getPublishedProducts({
    includeSoldOut: showSold,
  })

  const populatedCategories = PRODUCT_CATEGORIES.filter((cat) =>
    allItems.some((item) => item.category === cat)
  )

  const items =
    activeCategory === 'all'
      ? allItems
      : allItems.filter((item) => item.category === activeCategory)

  const buildHref = (cat: string, sold: boolean) => {
    const q = new URLSearchParams()
    if (cat !== 'all') q.set('category', cat)
    if (!sold) q.set('sold', 'hide')
    const qs = q.toString()
    return qs ? `/shop?${qs}` : '/shop'
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 pb-16">
      <div className="border-b border-stone pb-8">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          Studio Collection
        </p>
        <h1 className="mt-2 font-serif text-4xl sm:text-5xl text-ink">
          {activeCategory !== 'all' &&
          activeCategory in CATEGORY_LABELS
            ? CATEGORY_LABELS[activeCategory as ProductCategory]
            : 'All Pieces'}
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          Each piece is handmade in small batches and offered as a singular
          original (stock = 1). Sold pieces remain visible in the archive so you
          can explore past studio work.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={buildHref('all', showSold)}
              className={`btn-outline px-4 py-2 text-xs tracking-[0.14em] uppercase border ${
                activeCategory === 'all'
                  ? 'border-ink bg-ink text-ivory'
                  : 'border-stone text-muted hover:border-ink hover:bg-linen/70 hover:text-ink'
              }`}
            >
              All
            </Link>
            {populatedCategories.map((cat) => (
              <Link
                key={cat}
                href={buildHref(cat, showSold)}
                className={`btn-outline px-4 py-2 text-xs tracking-[0.14em] uppercase border ${
                  activeCategory === cat
                    ? 'border-ink bg-ink text-ivory'
                    : 'border-stone text-muted hover:border-ink hover:bg-linen/70 hover:text-ink'
                }`}
              >
                {CATEGORY_LABELS[cat]}
              </Link>
            ))}
          </div>

          <Link
            href={buildHref(activeCategory, !showSold)}
            className="link-editorial text-xs tracking-[0.12em] uppercase text-muted hover:text-ink py-0.5"
          >
            {showSold ? 'Available Only' : 'Show Sold Archive'}
          </Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif text-2xl text-ink">
            No pieces currently listed in this category
          </p>
          <p className="mt-2 text-sm text-muted">
            Check back soon for the next small batch or view all studio pieces.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-block border border-ink px-6 py-2.5 text-xs tracking-[0.16em] uppercase text-ink hover:bg-ink hover:text-ivory transition-colors"
          >
            View All Pieces
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
