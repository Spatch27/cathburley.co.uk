'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { formatGBP } from '@/lib/format'
import type { ProductWithVariants } from '@/lib/inventory'

const ENQUIRY_HREF =
  'mailto:cathburley@live.co.uk?subject=Collectables%20enquiry&body=' +
  encodeURIComponent(
    "Hi Cath,\n\nI saw your handmade Collectables on cathburley.co.uk and would love to enquire about buying one.\n\nBest wishes,"
  )

export function CollectablesCarousel({
  products,
}: {
  products: ProductWithVariants[]
}) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(products.length > 3)
  const [activePage, setActivePage] = useState(0)

  const pageCount = Math.max(1, Math.ceil(products.length / 3))

  const syncScrollState = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    setCanPrev(el.scrollLeft > 8)
    setCanNext(el.scrollLeft < maxScroll - 8)
    if (maxScroll > 0 && pageCount > 1) {
      const progress = el.scrollLeft / maxScroll
      setActivePage(
        Math.min(pageCount - 1, Math.round(progress * (pageCount - 1)))
      )
    }
  }, [pageCount])

  useEffect(() => {
    syncScrollState()
    window.addEventListener('resize', syncScrollState)
    return () => window.removeEventListener('resize', syncScrollState)
  }, [syncScrollState])

  if (products.length === 0) return null

  function scrollByDirection(dir: -1 | 1) {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' })
  }

  function scrollToPage(pageIdx: number) {
    const el = trackRef.current
    if (!el || pageCount <= 1) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    el.scrollTo({
      left: (maxScroll * pageIdx) / (pageCount - 1),
      behavior: 'smooth',
    })
  }

  return (
    <section
      aria-labelledby="collectables-heading"
      aria-roledescription="carousel"
      className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-20 pb-12"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-stone pb-6">
        <div className="max-w-2xl">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-brass">
            Also from My Workshop
          </p>
          <h2
            id="collectables-heading"
            className="mt-2 font-serif text-4xl text-ink"
          >
            Collectables
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            Beautiful handmade animals around 17cm tall (excluding hats). Made
            from mohair, wool felt, glass eyes and polyester filling. All
            clothes made by hand. Delivered in a dusky pink linen bag. Not
            suitable for children under 14 years of age. Each one takes hours to
            make which is why they cost £100!{' '}
            <a
              href={ENQUIRY_HREF}
              className="link-editorial font-medium text-ink hover:text-brass"
            >
              Get in touch
            </a>{' '}
            if you&apos;d like one.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0 self-start md:self-end">
          <Link
            href="/shop?category=collectables"
            className="link-editorial group inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-ink hover:text-brass py-0.5"
          >
            View All
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByDirection(-1)}
              disabled={!canPrev}
              aria-label="Previous collectables"
              className="btn-outline flex h-10 w-10 items-center justify-center border border-stone bg-ivory text-ink hover:border-ink hover:bg-linen/70 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft
                className="h-4 w-4 stroke-[1.75]"
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={() => scrollByDirection(1)}
              disabled={!canNext}
              aria-label="Next collectables"
              className="btn-outline flex h-10 w-10 items-center justify-center border border-stone bg-ivory text-ink hover:border-ink hover:bg-linen/70 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight
                className="h-4 w-4 stroke-[1.75]"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal 3-up seamless carousel linking straight to each Collectable PDP */}
      <div
        ref={trackRef}
        onScroll={syncScrollState}
        className="mt-8 flex gap-6 lg:gap-8 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {products.map((product) => {
          const isSoldOut = !product.variants.some(
            (v) => v.status === 'available'
          )
          const coverImage =
            product.images[0] || product.variants[0]?.imageUrl || null
          const price = product.variants[0]?.pricePence ?? product.pricePence

          return (
            <Link
              key={product.id}
              href={`/shop/${product.slug}`}
              className="group block shrink-0 snap-start basis-[78%] sm:basis-[calc(50%-0.75rem)] md:basis-[calc(33.333%-1rem)] lg:basis-[calc(33.333%-1.334rem)]"
            >
              <div className="relative aspect-square overflow-hidden bg-ivory">
                {coverImage && (
                  <Image
                    src={coverImage}
                    alt={product.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 78vw, (max-width: 768px) 48vw, 31vw"
                    className={`object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] ${
                      isSoldOut ? 'opacity-65 grayscale-[20%]' : ''
                    }`}
                  />
                )}
                {isSoldOut && (
                  <div className="absolute top-3 left-3 z-10">
                    <span className="inline-block bg-ink/80 px-2.5 py-1 text-[10px] font-medium tracking-[0.16em] uppercase text-ivory backdrop-blur-sm">
                      {product.madeToOrder ? 'Sold · Made to Order' : 'Sold'}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-3 flex items-start justify-between gap-3 px-1">
                <div>
                  <h3 className="font-sans text-[15px] font-medium leading-snug text-ink transition-colors duration-300 group-hover:text-brass-dark">
                    {product.title}
                  </h3>
                  {product.subtitle && (
                    <p className="mt-1 text-xs text-muted line-clamp-1">
                      {product.subtitle}
                    </p>
                  )}
                </div>
                <p className="text-sm font-medium text-ink shrink-0 pt-0.5 transition-colors duration-300 group-hover:text-brass-dark">
                  {formatGBP(price)}
                </p>
              </div>
            </Link>
          )
        })}
      </div>

      {/* Subtle page indicators (3 views of 3 on desktop) */}
      {pageCount > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2.5">
          {Array.from({ length: pageCount }).map((_, page) => (
            <button
              key={page}
              type="button"
              onClick={() => scrollToPage(page)}
              aria-label={`Show collectables ${page * 3 + 1} to ${Math.min(
                products.length,
                page * 3 + 3
              )}`}
              aria-pressed={activePage === page}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                activePage === page
                  ? 'w-7 bg-ink'
                  : 'w-2 bg-stone hover:bg-brass'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
