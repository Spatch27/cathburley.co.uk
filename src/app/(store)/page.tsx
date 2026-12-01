import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Gift, Hammer, ShieldCheck } from 'lucide-react'
import { getPublishedProducts } from '@/lib/inventory'
import { ProductCard } from '@/components/product-card'
import { CathBurleyMonogram } from '@/components/brand-logo'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const featured = await getPublishedProducts({ featuredOnly: true })
  const displayProducts =
    featured.length > 0 ? featured : await getPublishedProducts()

  return (
    <div>
      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
              Handmade in the UK · Small Batch Studio
            </p>
            <h1 className="mt-4 font-serif text-5xl sm:text-6xl leading-[1.05] text-ink">
              One-of-a-kind silver &amp; stone jewellery
            </h1>
            <p className="mt-6 text-base leading-relaxed text-muted">
              Every pendant, ring, and hoop is hand-forged at the bench from
              recycled sterling silver and brushed gold. No moulds, no mass
              production—each piece exists as a singular original.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/shop"
                className="btn-primary group inline-flex items-center gap-2.5 bg-ink px-7 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark"
              >
                Explore the Collection
                <ArrowRight className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
              </Link>
              <Link
                href="/shop?category=necklaces"
                className="btn-outline inline-flex items-center gap-2 border border-stone px-6 py-3.5 text-xs font-medium tracking-[0.18em] uppercase text-ink hover:border-ink hover:bg-linen/70"
              >
                Necklaces
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="relative aspect-[3/2] overflow-hidden bg-linen border border-stone/70">
              <Image
                src="/images/hero-necklaces.jpg"
                alt="Six handmade Cath Burley 24ct gold plated necklaces suspended in a row: bird, hammered heart, twin fish with gemstone drop, hand-stamped love disc, sunburst circle, and heart cuff pendants"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Studio Values Strip */}
      <section className="border-y border-stone bg-linen/60">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
            <Hammer className="h-5 w-5 text-brass shrink-0 mt-0.5 stroke-[1.5]" />
            <div>
              <p className="text-xs font-semibold tracking-[0.15em] uppercase text-ink">
                Truly One of a Kind
              </p>
              <p className="mt-1 text-xs text-muted">
                Every listing is an individual handmade piece—what you see is
                the exact piece you receive.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
            <Gift className="h-5 w-5 text-brass shrink-0 mt-0.5 stroke-[1.5]" />
            <div>
              <p className="text-xs font-semibold tracking-[0.15em] uppercase text-ink">
                Ready to Gift
              </p>
              <p className="mt-1 text-xs text-muted">
                Presented in a cotton-lined jewellery box with a silver
                polishing cloth and care card.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-brass shrink-0 mt-0.5 stroke-[1.5]" />
            <div>
              <p className="text-xs font-semibold tracking-[0.15em] uppercase text-ink">
                Tracked UK Delivery
              </p>
              <p className="mt-1 text-xs text-muted">
                Dispatched via Royal Mail Tracked 48 (free over £75) or insured
                Special Delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Collection Grid */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone pb-6">
          <div>
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-brass">
              On the Bench
            </p>
            <h2 className="mt-2 font-serif text-4xl text-ink">
              Current Pieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="link-editorial group inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-ink hover:text-brass py-0.5"
          >
            View All Pieces
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
          </Link>
        </div>

        {displayProducts.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted">
            New studio pieces are being prepared. Please check back soon.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {displayProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Craft Story */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center bg-linen/70 border border-stone p-8 sm:p-14">
          <div className="lg:col-span-5 relative aspect-square overflow-hidden border border-stone/70">
            <Image
              src="/images/studio-hallmark.jpg"
              alt="Hand-forged sterling silver link bracelet with Cath Burley CB hallmark tag"
              fill
              sizes="(max-width: 1024px) 100vw, 40vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-7 lg:pl-6">
            <CathBurleyMonogram className="h-9 w-auto text-ink/85 mb-5" />
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-brass">
              The Studio
            </p>
            <h2 className="mt-3 font-serif text-4xl text-ink leading-tight">
              Quietly textured, shaped by hand
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-muted">
              Working in recycled 925 sterling silver, 9ct gold accents, and
              individually chosen gemstones, Cath Burley creates tactile
              everyday jewellery designed to age gracefully with the wearer.
              Each hammered mark and hand-stamped letter carries the subtle
              imprint of the maker&apos;s hand.
            </p>
            <Link
              href="/about"
              className="link-editorial group mt-7 inline-flex items-center gap-2 pb-0.5 text-xs font-medium tracking-[0.16em] uppercase text-ink hover:text-brass"
            >
              Read the Studio Story &amp; Care Guide
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
