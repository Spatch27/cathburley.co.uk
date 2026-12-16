import type { Metadata } from 'next'
import Link from 'next/link'
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/db/schema'
import {
  CATEGORY_LABELS,
  matchesMetalFinish,
  type MetalFinishFilter,
} from '@/lib/format'
import { getPublishedProducts, type ProductWithVariants } from '@/lib/inventory'
import { ProductCard } from '@/components/product-card'
import { ShopFilterTracker } from '@/components/shop-filter-tracker'

export const dynamic = 'force-dynamic'

const CATEGORY_DESCRIPTIONS: Record<ProductCategory, string> = {
  necklaces:
    'Handmade 925 sterling silver and 24ct gold-plated necklaces individually made in East Devon by Cath Burley. Free UK Royal Mail delivery over £75.',
  earrings:
    'Handmade sterling silver, brass, and 24ct gold-plated stud, hoop, and drop earrings individually made in East Devon by Cath Burley.',
  bracelets:
    'Handmade 925 sterling silver link bracelets and hammered bangles individually made in East Devon by Cath Burley.',
  rings:
    'Handmade 925 sterling silver and gold-plated rings individually made in East Devon by Cath Burley.',
  collectables:
    'Handmade collectable animals around 17cm tall made in East Devon from mohair, wool felt, glass eyes, and hand-stitched clothes. Not suitable for children under 14.',
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string
    finish?: string
    price?: string
    sold?: string
    sort?: string
  }>
}): Promise<Metadata> {
  const params = await searchParams
  const cat = params.category
  const isKnownCategory = Boolean(cat && cat in CATEGORY_LABELS)
  const label = isKnownCategory
    ? CATEGORY_LABELS[cat as ProductCategory]
    : 'All Products'
  const canonical = isKnownCategory ? `/shop?category=${cat}` : '/shop'
  const description = isKnownCategory
    ? CATEGORY_DESCRIPTIONS[cat as ProductCategory]
    : 'Shop handmade 925 sterling silver, brass, and 24ct gold-plated jewellery and handmade collectable animals made in East Devon by Cath Burley. Free UK delivery over £75.'

  return {
    title: isKnownCategory ? `Handmade ${label}` : 'Shop All Products',
    description,
    alternates: { canonical },
    openGraph: {
      title: `${label} · Cath Burley Jewellery`,
      description,
      url: `https://cathburley.co.uk${canonical}`,
    },
  }
}

type SortKey = 'featured' | 'price-asc' | 'price-desc'
type FinishFilter = 'all' | MetalFinishFilter
type PriceFilter = 'all' | 'under-75'

const FINISH_OPTIONS: Array<{ key: FinishFilter; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'silver', label: 'Sterling Silver' },
  { key: 'gold', label: '24ct Gold Plated' },
  { key: 'brass', label: 'Brass' },
]

function getMinPrice(p: ProductWithVariants): number {
  const prices = p.variants.map((v) => v.pricePence ?? p.pricePence)
  return prices.length > 0 ? Math.min(...prices) : p.pricePence
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string
    finish?: string
    price?: string
    sold?: string
    sort?: string
  }>
}) {
  const params = await searchParams
  const activeCategory = params.category || 'all'
  const activeFinish: FinishFilter =
    params.finish === 'silver' ||
    params.finish === 'gold' ||
    params.finish === 'brass'
      ? params.finish
      : 'all'
  const activePrice: PriceFilter =
    params.price === 'under-75' ? 'under-75' : 'all'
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

  const categoryFiltered =
    activeCategory === 'all'
      ? allItems
      : allItems.filter((item) => item.category === activeCategory)

  const finishFiltered =
    activeFinish === 'all'
      ? categoryFiltered
      : categoryFiltered.filter((item) =>
          matchesMetalFinish(item, activeFinish)
        )

  const filtered =
    activePrice === 'under-75'
      ? finishFiltered.filter((item) => getMinPrice(item) <= 7500)
      : finishFiltered

  const items = [...filtered].sort((a, b) => {
    if (activeSort === 'price-asc') return getMinPrice(a) - getMinPrice(b)
    if (activeSort === 'price-desc') return getMinPrice(b) - getMinPrice(a)
    return a.sortOrder - b.sortOrder
  })

  const buildHref = (
    cat: string,
    sold: boolean,
    sort: SortKey,
    finish: FinishFilter = activeFinish,
    price: PriceFilter = activePrice
  ) => {
    const q = new URLSearchParams()
    if (cat !== 'all') q.set('category', cat)
    if (finish !== 'all') q.set('finish', finish)
    if (price !== 'all') q.set('price', price)
    if (!sold) q.set('sold', 'hide')
    if (sort !== 'featured') q.set('sort', sort)
    const qs = q.toString()
    return qs ? `/shop?${qs}` : '/shop'
  }

  const isKnownCategory =
    activeCategory !== 'all' && activeCategory in CATEGORY_LABELS
  const finishLabel =
    activeFinish === 'silver'
      ? 'Sterling Silver'
      : activeFinish === 'gold'
        ? '24ct Gold Plated'
        : activeFinish === 'brass'
          ? 'Brass'
          : null
  const pageHeading = isKnownCategory
    ? CATEGORY_LABELS[activeCategory as ProductCategory]
    : activePrice === 'under-75' && !finishLabel
      ? 'Gifts Under £75'
      : finishLabel ?? 'All Products'

  const trackerLabel = isKnownCategory
    ? [
        pageHeading,
        finishLabel,
        activePrice === 'under-75' ? 'Under £75' : null,
      ]
        .filter(Boolean)
        .join(' · ')
    : finishLabel && activePrice === 'under-75'
      ? `${finishLabel} Under £75`
      : pageHeading

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeFinish !== 'all' ||
    activePrice !== 'all'

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://cathburley.co.uk',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Shop',
        item: 'https://cathburley.co.uk/shop',
      },
      ...(isKnownCategory
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: pageHeading,
              item: `https://cathburley.co.uk/shop?category=${activeCategory}`,
            },
          ]
        : []),
    ],
  }

  const currentShopHref = buildHref(
    activeCategory,
    showSold,
    activeSort,
    activeFinish,
    activePrice
  )

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 pb-16">
      <ShopFilterTracker href={currentShopHref} label={trackerLabel} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <div className="border-b border-stone pb-8">
        <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
          Shop
        </p>
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="font-serif text-4xl sm:text-5xl text-ink">
            {pageHeading}
          </h1>
          <p className="text-xs tracking-[0.14em] uppercase text-muted">
            {items.length} {items.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
        <p className="mt-3 max-w-2xl text-sm text-muted">
          {activeCategory === 'collectables'
            ? 'Beautiful handmade animals around 17cm tall (excluding hats). Made from mohair, wool felt, glass eyes and polyester filling. All clothes made by hand. Delivered in a dusky pink linen bag. Not suitable for children under 14 years of age.'
            : 'Handmade silver, brass, and 24ct gold-plated jewellery, all individually made in my East Devon workshop.'}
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
              <span className="text-muted">Sort:</span>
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

        <div className="mt-4 pt-4 border-t border-stone/60 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="tracking-[0.12em] uppercase text-muted mr-1">
              Finish:
            </span>
            {FINISH_OPTIONS.map((option) => (
              <Link
                key={option.key}
                href={buildHref(
                  activeCategory,
                  showSold,
                  activeSort,
                  option.key,
                  activePrice
                )}
                className={`btn-outline px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase border ${
                  activeFinish === option.key
                    ? 'border-ink bg-ink text-ivory'
                    : 'border-stone text-muted hover:border-ink hover:bg-linen/70 hover:text-ink'
                }`}
              >
                {option.label}
              </Link>
            ))}

            <span className="hidden sm:inline text-stone mx-1">|</span>

            <span className="tracking-[0.12em] uppercase text-muted mr-1">
              Price:
            </span>
            <Link
              href={buildHref(
                activeCategory,
                showSold,
                activeSort,
                activeFinish,
                activePrice === 'under-75' ? 'all' : 'under-75'
              )}
              className={`btn-outline px-3 py-1.5 text-[11px] tracking-[0.12em] uppercase border ${
                activePrice === 'under-75'
                  ? 'border-ink bg-ink text-ivory'
                  : 'border-stone text-muted hover:border-ink hover:bg-linen/70 hover:text-ink'
              }`}
            >
              Under £75
            </Link>
          </div>

          {hasActiveFilters && (
            <Link
              href={buildHref('all', showSold, activeSort, 'all', 'all')}
              className="link-editorial text-[11px] tracking-[0.12em] uppercase text-muted hover:text-ink py-0.5"
            >
              Clear filters
            </Link>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="py-24 text-center">
          <p className="font-serif text-2xl text-ink">
            {hasActiveFilters
              ? 'No pieces match these filters'
              : 'No pieces currently listed in this category'}
          </p>
          <p className="mt-2 text-sm text-muted">
            Check back soon for new pieces or view the full collection.
          </p>
          <Link
            href="/shop"
            className="btn-outline mt-6 inline-block border border-ink px-6 py-2.5 text-xs tracking-[0.16em] uppercase text-ink hover:bg-ink hover:text-ivory"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <section aria-label={pageHeading} className="mt-10">
          <h2 className="sr-only">{pageHeading}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
