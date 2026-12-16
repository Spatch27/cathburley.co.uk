import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Hammer, ShieldCheck } from 'lucide-react'
import { getPublishedProducts } from '@/lib/inventory'
import { ProductCard } from '@/components/product-card'
import { CollectablesCarousel } from '@/components/collectables-carousel'

export const dynamic = 'force-dynamic'

const STORE_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'JewelryStore',
      '@id': 'https://cathburley.co.uk/#store',
      name: 'Cath Burley Jewellery',
      url: 'https://cathburley.co.uk',
      image: 'https://cathburley.co.uk/images/hero-necklaces.jpg',
      description:
        'Handmade 925 sterling silver, brass, and 24ct gold-plated jewellery, all individually made in East Devon by Cath Burley.',
      email: 'cathburley@live.co.uk',
      priceRange: '££',
      currenciesAccepted: 'GBP',
      areaServed: {
        '@type': 'Country',
        name: 'United Kingdom',
      },
      address: {
        '@type': 'PostalAddress',
        addressRegion: 'Devon',
        addressCountry: 'GB',
      },
      sameAs: ['https://instagram.com/cathburleyjewellery'],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://cathburley.co.uk/#website',
      url: 'https://cathburley.co.uk',
      name: 'Cath Burley Jewellery',
      inLanguage: 'en-GB',
      publisher: {
        '@id': 'https://cathburley.co.uk/#store',
      },
    },
  ],
}

export default async function HomePage() {
  const [featured, collectables] = await Promise.all([
    getPublishedProducts({ featuredOnly: true }),
    getPublishedProducts({ category: 'collectables' }),
  ])
  const displayProducts =
    featured.length > 0 ? featured : await getPublishedProducts()

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_JSON_LD) }}
      />
      {/* Editorial Hero */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-10 pb-16 sm:pt-14 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <h1 className="font-serif text-5xl sm:text-6xl leading-[1.05] text-ink">
              Silver and gold jewellery
            </h1>
            <p className="mt-6 text-base leading-relaxed text-muted">
              Handmade silver and 24ct gold-plated jewellery, all individually
              made in my workshop in beautiful East Devon.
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
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Studio Values Strip */}
      <section className="border-y border-stone bg-linen/60">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 sm:grid-cols-2 gap-8 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3">
            <Hammer className="h-5 w-5 text-brass shrink-0 mt-0.5 stroke-[1.5]" />
            <div>
              <p className="text-xs font-semibold tracking-[0.15em] uppercase text-ink">
                Handmade in East Devon
              </p>
              <p className="mt-1 text-xs text-muted">
                Individually made in silver, brass, and 24ct gold plate in my
                East Devon workshop.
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
                Posted via Royal Mail Tracked 48 (free over £75) or insured Next
                Day Special Delivery.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Gift & Finish Shortcuts */}
      <section
        aria-label="Shop by finish and gift"
        className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-12 sm:pt-14"
      >
        <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-brass">
          Shop by Finish &amp; Gift
        </p>
        <div className="mt-4 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            {
              title: 'Gifts Under £75',
              subtext: 'Studs & drops from £45',
              href: '/shop?price=under-75',
            },
            {
              title: 'Personalised',
              subtext: 'Made-to-order A–Z letters',
              href: '/shop/letter-with-heart-necklace',
            },
            {
              title: 'Sterling Silver',
              subtext: 'Handmade 925 silver',
              href: '/shop?finish=silver',
            },
            {
              title: '24ct Gold Plated',
              subtext: 'Warm hammered gold plate',
              href: '/shop?finish=gold',
            },
          ].map((shortcut) => (
            <Link
              key={shortcut.title}
              href={shortcut.href}
              className="group flex flex-col justify-between border border-stone bg-linen/40 p-4 sm:p-5 transition-colors duration-300 hover:border-ink hover:bg-linen/80"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-serif text-xl sm:text-2xl leading-tight text-ink group-hover:text-brass-dark transition-colors">
                  {shortcut.title}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 mt-1 text-brass transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
              </div>
              <span className="mt-2 text-xs text-muted">
                {shortcut.subtext}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Collection Grid */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 pb-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone pb-6">
          <div>
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-brass">
              Featured
            </p>
            <h2 className="mt-2 font-serif text-4xl text-ink">
              Featured Pieces
            </h2>
          </div>
          <Link
            href="/shop"
            className="link-editorial group inline-flex items-center gap-2 text-xs tracking-[0.16em] uppercase text-ink hover:text-brass py-0.5"
          >
            View All Jewellery
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1" />
          </Link>
        </div>

        {displayProducts.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted">
            I&apos;m making new pieces — check back soon.
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {displayProducts.slice(0, 8).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Collectables Horizontal Carousel */}
      <CollectablesCarousel products={collectables} />
    </div>
  )
}
