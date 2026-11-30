import Image from 'next/image'
import Link from 'next/link'
import { formatGBP } from '@/lib/format'
import type { ProductWithVariants } from '@/lib/inventory'
import { CathBurleyMonogram } from '@/components/brand-logo'

export function ProductCard({ product }: { product: ProductWithVariants }) {
  const availableCount = product.variants.filter(
    (v) => v.status === 'available'
  ).length
  const totalVariants = product.variants.length
  const isSoldOut = availableCount === 0
  const coverImage =
    product.images.find((url) => !url.includes('/catalog-modelled/')) ||
    product.variants[0]?.imageUrl ||
    product.images[0] ||
    null

  const prices = product.variants.map((v) => v.pricePence ?? product.pricePence)
  const minPrice = prices.length > 0 ? Math.min(...prices) : product.pricePence
  const maxPrice = prices.length > 0 ? Math.max(...prices) : product.pricePence
  const priceLabel =
    minPrice !== maxPrice ? `From ${formatGBP(minPrice)}` : formatGBP(minPrice)

  const badgeText = isSoldOut
    ? 'Sold'
    : totalVariants > 1
      ? `${availableCount} of ${totalVariants} available`
      : 'One of a Kind'

  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden bg-linen border border-stone/60">
        {coverImage ? (
          <Image
            src={coverImage}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
              isSoldOut ? 'opacity-65 grayscale-[20%]' : ''
            }`}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted/40">
            <CathBurleyMonogram className="h-12 w-auto" />
          </div>
        )}

        <div className="absolute top-3 left-3">
          <span
            className={`inline-block px-2.5 py-1 text-[10px] font-medium tracking-[0.16em] uppercase backdrop-blur-sm ${
              isSoldOut
                ? 'bg-ink/80 text-ivory'
                : 'bg-ivory/90 text-ink border border-stone/70'
            }`}
          >
            {badgeText}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl leading-snug text-ink group-hover:text-brass transition-colors">
            {product.title}
          </h3>
          {product.subtitle && (
            <p className="mt-1 text-xs text-muted line-clamp-1">
              {product.subtitle}
            </p>
          )}
        </div>
        <p className="text-sm font-medium text-ink shrink-0 pt-0.5">
          {priceLabel}
        </p>
      </div>
    </Link>
  )
}
