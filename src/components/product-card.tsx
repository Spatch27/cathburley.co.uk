import Image from 'next/image'
import Link from 'next/link'
import { formatGBP, getMultiVariantLabel } from '@/lib/format'
import type { ProductWithVariants } from '@/lib/inventory'
import { CathBurleyMonogram } from '@/components/brand-logo'

export function ProductCard({ product }: { product: ProductWithVariants }) {
  const availableCount = product.variants.filter(
    (v) => v.status === 'available'
  ).length
  const reservedCount = product.variants.filter(
    (v) => v.status === 'reserved'
  ).length
  const totalVariants = product.variants.length
  const isReservedOnly = availableCount === 0 && reservedCount > 0
  const isSoldOut = availableCount === 0 && reservedCount === 0
  const coverImage =
    product.images.find((url) => !url.includes('/catalog-modelled/')) ||
    product.variants[0]?.imageUrl ||
    product.images[0] ||
    null

  const modelledImage =
    product.images.find((url) => url.includes('/catalog-modelled/')) || null
  const hoverImage =
    modelledImage && modelledImage !== coverImage ? modelledImage : null

  const prices = product.variants.map((v) => v.pricePence ?? product.pricePence)
  const minPrice = prices.length > 0 ? Math.min(...prices) : product.pricePence
  const maxPrice = prices.length > 0 ? Math.max(...prices) : product.pricePence
  const priceLabel =
    minPrice !== maxPrice ? `From ${formatGBP(minPrice)}` : formatGBP(minPrice)

  const multiVariantBadge = getMultiVariantLabel(product.variants, 'card')
  const badgeText = isReservedOnly
    ? 'Reserved'
    : isSoldOut
      ? product.madeToOrder
        ? 'Sold · Made to Order'
        : 'Sold'
      : product.madeToOrder
        ? 'Made to Order'
        : totalVariants > 1
          ? multiVariantBadge
          : null

  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="relative aspect-square overflow-hidden bg-linen border border-stone/60 transition-[border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:border-brass/60 group-hover:shadow-[0_14px_32px_-20px_rgba(28,25,23,0.28)]">
        {coverImage ? (
          <>
            <Image
              src={coverImage}
              alt={product.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className={`object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                hoverImage ? '' : 'group-hover:scale-[1.04]'
              } ${isSoldOut ? 'opacity-65 grayscale-[20%]' : ''}`}
            />
            {hoverImage && (
              <Image
                src={hoverImage}
                alt=""
                aria-hidden="true"
                fill
                loading="lazy"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className={`hidden [@media(hover:hover)]:block object-cover opacity-0 transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:opacity-100 group-focus-visible:opacity-100 ${
                  isSoldOut ? 'grayscale-[20%]' : ''
                }`}
              />
            )}
          </>
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted/40">
            <CathBurleyMonogram className="h-12 w-auto" />
          </div>
        )}

        {badgeText && (
          <div className="absolute top-3 left-3 z-10">
            <span
              className={`inline-block px-2.5 py-1 text-[10px] font-medium tracking-[0.16em] uppercase backdrop-blur-sm transition-colors duration-300 ${
                isSoldOut
                  ? 'bg-ink/80 text-ivory'
                  : 'bg-ivory/90 text-ink border border-stone/70 group-hover:border-brass/50'
              }`}
            >
              {badgeText}
            </span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="font-sans text-[15px] font-medium leading-snug text-ink transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-brass-dark">
            {product.title}
          </h3>
          {product.subtitle && (
            <p className="mt-1 text-xs text-muted line-clamp-1">
              {product.subtitle}
            </p>
          )}
        </div>
        <p className="text-sm font-medium text-ink shrink-0 pt-0.5 transition-colors duration-300 group-hover:text-brass-dark">
          {priceLabel}
        </p>
      </div>
    </Link>
  )
}
