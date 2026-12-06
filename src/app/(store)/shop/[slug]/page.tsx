import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import {
  getProductBySlug,
  getPublishedProducts,
  type ProductWithVariants,
} from '@/lib/inventory'
import { ProductDetailClient } from '@/components/product-detail-client'
import { ProductCard } from '@/components/product-card'

export const dynamic = 'force-dynamic'

const SUBTYPE_KEYWORDS = [
  'bangle',
  'bracelet',
  'hoop',
  'dangle',
  'drop',
  'stud',
  'flower',
  'link',
] as const

const MOTIF_KEYWORDS = [
  'heart',
  'star',
  'moon',
  'sun',
  'fish',
  'disc',
  'circle',
  'porcelain',
  'bird',
  'letter',
  'love',
  'stone',
] as const

function getEffectivePrice(p: ProductWithVariants): number {
  const prices = p.variants.map((v) => v.pricePence ?? p.pricePence)
  return prices.length > 0 ? Math.min(...prices) : p.pricePence
}

function getSearchText(p: ProductWithVariants): string {
  return `${p.title} ${p.subtitle} ${p.materials}`.toLowerCase()
}

function getRelatedProducts(
  current: ProductWithVariants,
  candidates: ProductWithVariants[],
  limit = 3
): ProductWithVariants[] {
  const currentText = getSearchText(current)
  const currentPrice = getEffectivePrice(current)
  const currentSubtypes = SUBTYPE_KEYWORDS.filter((k) => currentText.includes(k))
  const currentMotifs = MOTIF_KEYWORDS.filter((k) => currentText.includes(k))
  const currentIsGold = currentText.includes('gold')
  const currentIsSilver =
    currentText.includes('silver') && !currentText.includes('24ct gold')

  return candidates
    .filter((p) => p.id !== current.id)
    .map((candidate) => {
      const text = getSearchText(candidate)
      const priceDiffPounds =
        Math.abs(getEffectivePrice(candidate) - currentPrice) / 100

      let score = 0
      // 1. Strongly prioritise the same category (necklaces, earrings, bracelets)
      if (candidate.category === current.category) {
        score += 1000
      }

      // 2. Prioritise matching jewellery form/sub-type (e.g. bangle -> bangle, hoop -> hoop, link -> link)
      const sharedSubtypes = currentSubtypes.filter((k) => text.includes(k))
      score += sharedSubtypes.length * 140

      // 3. Secondary boost for shared motif (heart, star, moon, flower, disc, fish)
      const sharedMotifs = currentMotifs.filter((k) => text.includes(k))
      score += Math.min(sharedMotifs.length, 2) * 35

      // 4. Gentle boost for matching primary metal finish
      const candIsGold = text.includes('gold')
      const candIsSilver = text.includes('silver') && !text.includes('24ct gold')
      if (
        (currentIsGold && candIsGold) ||
        (currentIsSilver && candIsSilver)
      ) {
        score += 20
      }

      // 5. Closest in price wins within the same category & sub-type (-2 pts per £1 difference)
      score -= priceDiffPounds * 2

      return { candidate, score, priceDiffPounds }
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score
      if (a.priceDiffPounds !== b.priceDiffPounds) {
        return a.priceDiffPounds - b.priceDiffPounds
      }
      return a.candidate.sortOrder - b.candidate.sortOrder
    })
    .slice(0, limit)
    .map((entry) => entry.candidate)
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return { title: 'Piece Not Found' }
  const description = product.description.slice(0, 155) || product.subtitle
  const ogImage = product.images[0]
  return {
    title: product.title,
    description,
    openGraph: {
      title: `${product.title} · Cath Burley Jewellery`,
      description,
      url: `https://cathburley.co.uk/shop/${product.slug}`,
      ...(ogImage
        ? {
            images: [{ url: ogImage, width: 1200, height: 1200, alt: product.title }],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.title} · Cath Burley Jewellery`,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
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
  const related = getRelatedProducts(product, allPublished, 3)

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 pt-8 pb-16">
      <div className="mb-8">
        <Link
          href="/shop"
          className="link-editorial group inline-flex items-center gap-2 text-xs tracking-[0.14em] uppercase text-muted hover:text-ink py-0.5"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-1" />
          Back to Collection
        </Link>
      </div>

      <ProductDetailClient product={product} />

      {related.length > 0 && (
        <section className="mt-24 pt-14 border-t border-stone">
          <h2 className="font-serif text-3xl text-ink">You May Also Like</h2>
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
