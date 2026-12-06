import Link from 'next/link'
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/db/schema'
import { CATEGORY_LABELS } from '@/lib/format'
import { getPublishedProducts, type ProductWithVariants } from '@/lib/inventory'
import { ProductCard } from '@/components/product-card'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Shop',
}

type SortKey = 'featured' | 'price-asc' | 'price-desc'

function getMinPrice(p: ProductWithVariants): number {
  const prices = p.variants.map((v) => v.pricePence ?? p.pricePence)
  return prices.length > 0 ? Math.min(...prices) : p.pricePence
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sold?: string; sort?: string }>
}) {
  const params = await searchParams
  const activeCategory = params.category || 'all'
  const showSold = params.sold !== 'hide'
  const activeSort: SortKey =
    params.sort === 'price-asc' || params.sort === 'price-desc'
      ? params.sort
      : 'featured'

  const allItems = await getPublishedProducts({
    includeSoldOut: showSold,
  })

  const populatedCategories = PRODUCT_CATEGORIES.filter((cat) =>
    allItems.some((item) => item.category === cat)
  )

  const filtered =
    activeCategory === 'all'
      ? allItems
      : allItems.filter((item) => item.category === activeCategory)

  const items = [...filtered].sort((a, b) => {
    if (activeSort === 'price-asc') return getMinPrice(a) - getMinPrice(b)
    if (activeSort === 'price-desc') return getMinPrice(b) - getMinPrice(a)
    return a.sortOrder - b.sortOrder
  })

  const buildHref = (cat: string, sold: boolean, sort: SortKey) => {
    const q = new URLSearchParams()
    if (cat !== 'all') q.set('category', cat)
    if (!sold) q.set('sold', 'hide')
    if (sort !== 'featured') q.set('sort', sort)
    const qs = q.toString()
    return qs ? `/shop?${qs}` : '/shop'
  }

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 pb-16">
      <div className="border-b border-stone pb-8">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          Shop
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="font-serif text-4xl sm:text-5xl text-ink">
            {activeCategory !== 'all' &&
            activeCategory in CATEGORY_LABELS
              ? CATEGORY_LABELS[activeCategory as ProductCategory]
              : 'All Jewellery'}
          </h1>
          <p className="text-xs tracking-[0.14em] uppercase text-muted">
            {items.length} {items.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          Handmade silver, brass, and 24ct gold-plated jewellery, all
          individually made in my East Devon workshop.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={buildHref('all', showSold, activeSort)}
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
                href={buildHref(cat, showSold, activeSort)}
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

          <div className="flex flex-wrap items-center gap-4 text-xs tracking-[0.12em] uppercase">
            <div className="flex items-center gap-2.5 text-muted">
              <span className="text-muted/70">Sort:</span>
              <Link
                href={buildHref(activeCategory, showSold, 'featured')}
                data-active={activeSort === 'featured' ? 'true' : undefined}
                className={`link-editorial py-0.5 ${
                  activeSort === 'featured'
                    ? 'text-ink font-medium'
                    : 'hover:text-ink'
                }`}
              >
                Featured
              </Link>
              <span className="text-stone">/</span>
              <Link
                href={buildHref(activeCategory, showSold, 'price-asc')}
                data-active={activeSort === 'price-asc' ? 'true' : undefined}
                className={`link-editorial py-0.5 ${
                  activeSort === 'price-asc'
                    ? 'text-ink font-medium'
                    : 'hover:text-ink'
                }`}
              >
                Price ↑
              </Link>
              <span className="text-stone">/</span>
              <Link
                href={buildHref(activeCategory, showSold, 'price-desc')}
                data-active={activeSort === 'price-desc' ? 'true' : undefined}
                className={`link-editorial py-0.5 ${
                  activeSort === 'price-desc'
                    ? 'text-ink font-medium'
                    : 'hover:text-ink'
                }`}
              >
                Price ↓
              </Link>
            </div>

            <span className="hidden sm:inline text-stone">|</span>

            <Link
              href={buildHref(activeCategory, !showSold, activeSort)}
              className="link-editorial text-muted hover:text-ink py-0.5"
            >
              {showSold ? 'Hide Sold' : 'Show Sold'}
            </Link>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif text-2xl text-ink">
            No pieces currently listed in this category
          </p>
          <p className="mt-2 text-sm text-muted">
            Check back soon for new pieces or view the full collection.
          </p>
          <Link
            href="/shop"
            className="btn-outline mt-6 inline-block border border-ink px-6 py-2.5 text-xs tracking-[0.16em] uppercase text-ink hover:bg-ink hover:text-ivory"
          >
            View All Jewellery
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
