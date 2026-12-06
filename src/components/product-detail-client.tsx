'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react'
import { useBag } from '@/components/bag-provider'
import {
  formatGBP,
  FREE_SHIPPING_THRESHOLD_PENCE,
  ROYAL_MAIL_SPECIAL_DELIVERY_PENCE,
  ROYAL_MAIL_TRACKED_48_PENCE,
} from '@/lib/format'
import type { ProductWithVariants } from '@/lib/inventory'

export function ProductDetailClient({
  product,
}: {
  product: ProductWithVariants
}) {
  const { addItem, hasVariant, openBag } = useBag()

  const firstAvailable =
    product.variants.find((v) => v.status === 'available') ??
    product.variants[0]

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    firstAvailable?.id ?? ''
  )
  const [activeImage, setActiveImage] = useState<string>(
    product.images[0] || firstAvailable?.imageUrl || ''
  )
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? firstAvailable

  const galleryImages = Array.from(
    new Set([
      ...product.images,
      ...product.variants
        .map((v) => v.imageUrl)
        .filter((u): u is string => Boolean(u)),
    ])
  )

  const displayImage =
    activeImage || selectedVariant?.imageUrl || galleryImages[0] || null
  const activeIndex = displayImage ? galleryImages.indexOf(displayImage) : 0

  useEffect(() => {
    if (!lightboxOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false)
      } else if (e.key === 'ArrowRight' && galleryImages.length > 1) {
        setActiveImage(
          galleryImages[(activeIndex + 1) % galleryImages.length]
        )
      } else if (e.key === 'ArrowLeft' && galleryImages.length > 1) {
        setActiveImage(
          galleryImages[
            (activeIndex - 1 + galleryImages.length) % galleryImages.length
          ]
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxOpen, activeIndex, galleryImages])
  const displayPrice = selectedVariant?.pricePence ?? product.pricePence

  const isCompactTileGrid =
    product.variants.length > 1 &&
    product.variants.every((v) => v.label.trim().length <= 3)

  const alreadyInBag = selectedVariant ? hasVariant(selectedVariant.id) : false
  const isAvailable = selectedVariant?.status === 'available'
  const isReserved = selectedVariant?.status === 'reserved'

  function handleSelectVariant(variantId: string) {
    setSelectedVariantId(variantId)
    const found = product.variants.find((v) => v.id === variantId)
    if (found?.imageUrl) {
      setActiveImage(found.imageUrl)
    }
  }

  function handleAddToBag() {
    if (!selectedVariant || !isAvailable) return
    if (alreadyInBag) {
      openBag()
      return
    }
    addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      productSlug: product.slug,
      productTitle: product.title,
      variantLabel: selectedVariant.label,
      pricePence: displayPrice,
      imageUrl: selectedVariant.imageUrl || product.images[0] || null,
    })
  }

  const availableCount = product.variants.filter(
    (v) => v.status === 'available'
  ).length

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
      {/* Gallery */}
      <div className="lg:col-span-7 space-y-4">
        <div className="group relative aspect-square overflow-hidden bg-linen border border-stone/70">
          {displayImage ? (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="relative block h-full w-full cursor-zoom-in"
              aria-label={`Zoom in on ${product.title}`}
            >
              <Image
                key={displayImage}
                src={displayImage}
                alt={product.title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover animate-atelier-fade"
              />
              <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-ivory/90 px-2.5 py-1.5 text-[10px] font-medium tracking-[0.14em] uppercase text-ink border border-stone/70 backdrop-blur-sm opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <ZoomIn className="h-3.5 w-3.5 stroke-[1.5]" />
                Zoom
              </span>
            </button>
          ) : (
            <div className="flex h-full w-full items-center justify-center font-serif text-2xl text-muted">
              Cath Burley Jewellery
            </div>
          )}
        </div>

        {galleryImages.length > 1 && (
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
            {galleryImages.map((img) => (
              <button
                key={img}
                type="button"
                onClick={() => setActiveImage(img)}
                className={`group relative aspect-square overflow-hidden border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
                  displayImage === img
                    ? 'border-ink ring-1 ring-ink'
                    : 'border-stone/70 opacity-75 hover:opacity-100 hover:border-brass/70'
                }`}
              >
                <Image
                  src={img}
                  alt={`${product.title} studio view`}
                  fill
                  sizes="120px"
                  className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Purchase Details */}
      <div className="lg:col-span-5 flex flex-col">
        <div className="border-b border-stone pb-6">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-brass">
            {product.variants.length > 1
              ? `${availableCount} of ${product.variants.length} Available`
              : 'Handmade in East Devon'}
          </p>
          <h1 className="mt-2 font-serif text-4xl sm:text-[42px] leading-[1.1] text-ink">
            {product.title}
          </h1>
          {product.subtitle && (
            <p className="mt-2 text-sm text-muted">{product.subtitle}</p>
          )}
          <p className="mt-5 text-2xl font-medium text-ink">
            {formatGBP(displayPrice)}
          </p>
        </div>

        {/* Variant Picker */}
        {product.variants.length > 1 && (
          <div className="py-6 border-b border-stone">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-[0.16em] uppercase text-ink">
                Choose {isCompactTileGrid ? 'Letter' : 'Option'}
              </p>
              {selectedVariant && (
                <p className="text-xs text-muted">
                  {selectedVariant.label} ·{' '}
                  <span
                    className={
                      selectedVariant.status === 'available'
                        ? 'text-emerald-800 font-medium'
                        : 'text-muted'
                    }
                  >
                    {selectedVariant.status === 'available'
                      ? 'Available'
                      : selectedVariant.status === 'reserved'
                        ? 'Reserved'
                        : 'Sold'}
                  </span>
                </p>
              )}
            </div>

            {isCompactTileGrid ? (
              <div className="mt-4 grid grid-cols-5 sm:grid-cols-6 gap-2.5">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id
                  const sold = variant.status === 'sold'
                  const reserved = variant.status === 'reserved'
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleSelectVariant(variant.id)}
                      className={`btn-outline relative h-12 flex items-center justify-center border font-serif text-lg cursor-pointer ${
                        active
                          ? 'border-ink bg-ink text-ivory'
                          : sold || reserved
                            ? 'border-stone/70 bg-linen/70 text-muted/50 line-through hover:border-stone'
                            : 'border-stone bg-ivory text-ink hover:border-ink hover:bg-linen/60'
                      }`}
                      title={
                        sold
                          ? `${variant.label} — Sold`
                          : reserved
                            ? `${variant.label} — Reserved`
                            : `${variant.label} — Available`
                      }
                    >
                      {variant.label}
                    </button>
                  )
                })}
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap gap-2.5">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant?.id
                  const sold = variant.status === 'sold'
                  const reserved = variant.status === 'reserved'
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => handleSelectVariant(variant.id)}
                      className={`btn-outline px-4 py-2.5 text-xs tracking-[0.08em] border cursor-pointer ${
                        active
                          ? 'border-ink bg-ink text-ivory'
                          : sold || reserved
                            ? 'border-stone/70 bg-linen/70 text-muted/60 line-through'
                            : 'border-stone bg-ivory text-ink hover:border-ink hover:bg-linen/60'
                      }`}
                    >
                      {variant.label}
                      {sold ? ' (Sold)' : reserved ? ' (Reserved)' : ''}
                    </button>
                  )
                })}
              </div>
            )}

            <p className="mt-3 text-[11px] text-muted">
              Only one of each {isCompactTileGrid ? 'letter' : 'variation'} is
              made per batch.
            </p>
          </div>
        )}

        {/* Action Button */}
        <div className="py-6 border-b border-stone space-y-3">
          {selectedVariant && isAvailable ? (
            <button
              type="button"
              onClick={handleAddToBag}
              className="btn-primary group flex w-full items-center justify-center gap-2.5 bg-ink px-6 py-4 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark cursor-pointer"
            >
              {alreadyInBag ? (
                <>
                  <Check className="h-4 w-4" />
                  In Your Bag — View Bag
                </>
              ) : (
                <>
                  <ShoppingBag className="h-4 w-4" />
                  Add to Bag · {formatGBP(displayPrice)}
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="flex w-full items-center justify-center gap-2 bg-stone/70 px-6 py-4 text-xs font-medium tracking-[0.18em] uppercase text-muted cursor-not-allowed"
            >
              {isReserved ? 'Currently Reserved in Checkout' : 'Sold'}
            </button>
          )}

          {product.variants.length === 1 && isAvailable && (
            <p className="text-center text-xs text-muted">
              Ready to post from Cath&apos;s East Devon workshop
            </p>
          )}
        </div>

        {/* Description & Specs */}
        <div className="py-6 space-y-5 text-sm leading-relaxed text-muted">
          {product.description && <p className="whitespace-pre-line">{product.description}</p>}

          <dl className="space-y-3 pt-2 border-t border-stone/70 text-xs">
            {product.materials && (
              <div className="grid grid-cols-3 gap-2">
                <dt className="uppercase tracking-[0.14em] text-ink font-medium">
                  Materials
                </dt>
                <dd className="col-span-2 text-muted">{product.materials}</dd>
              </div>
            )}
            {product.dimensions && (
              <div className="grid grid-cols-3 gap-2">
                <dt className="uppercase tracking-[0.14em] text-ink font-medium">
                  Dimensions
                </dt>
                <dd className="col-span-2 text-muted">{product.dimensions}</dd>
              </div>
            )}
            {selectedVariant?.sku && (
              <div className="grid grid-cols-3 gap-2">
                <dt className="uppercase tracking-[0.14em] text-ink font-medium">
                  Code
                </dt>
                <dd className="col-span-2 font-mono text-[11px] text-muted">
                  {selectedVariant.sku}
                </dd>
              </div>
            )}
          </dl>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-stone/70 text-[11px]">
            <div className="flex items-start gap-2">
              <Sparkles className="h-4 w-4 text-brass shrink-0 mt-0.5" />
              <span>Handcrafted in East Devon</span>
            </div>
            <div className="flex items-start gap-2">
              <Package className="h-4 w-4 text-brass shrink-0 mt-0.5" />
              <span>
                Royal Mail Tracked {formatGBP(ROYAL_MAIL_TRACKED_48_PENCE)} (free
                over {formatGBP(FREE_SHIPPING_THRESHOLD_PENCE)}) or Insured{' '}
                {formatGBP(ROYAL_MAIL_SPECIAL_DELIVERY_PENCE)}
              </span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="h-4 w-4 text-brass shrink-0 mt-0.5" />
              <span>Secure Stripe, Apple Pay &amp; Google Pay</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Screen Photo Lightbox */}
      {lightboxOpen && displayImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.title} photo zoom`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/90 p-4 sm:p-8 backdrop-blur-sm animate-atelier-fade"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 flex h-10 w-10 items-center justify-center text-ivory/80 hover:text-ivory transition-colors cursor-pointer"
            aria-label="Close zoom"
          >
            <X className="h-6 w-6" />
          </button>

          {galleryImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setActiveImage(
                    galleryImages[
                      (activeIndex - 1 + galleryImages.length) %
                        galleryImages.length
                    ]
                  )
                }}
                className="absolute left-3 sm:left-6 flex h-11 w-11 items-center justify-center bg-ivory/10 text-ivory hover:bg-ivory/20 transition-colors cursor-pointer"
                aria-label="Previous photo"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  setActiveImage(
                    galleryImages[(activeIndex + 1) % galleryImages.length]
                  )
                }}
                className="absolute right-3 sm:right-6 flex h-11 w-11 items-center justify-center bg-ivory/10 text-ivory hover:bg-ivory/20 transition-colors cursor-pointer"
                aria-label="Next photo"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="relative w-full max-w-2xl aspect-square overflow-hidden bg-ivory shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              key={displayImage}
              src={displayImage}
              alt={product.title}
              fill
              sizes="(max-width: 768px) 100vw, 672px"
              className="object-contain animate-atelier-fade"
            />
          </div>

          {galleryImages.length > 1 && (
            <p className="absolute bottom-5 text-xs tracking-[0.18em] uppercase text-ivory/75">
              {activeIndex + 1} / {galleryImages.length}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
