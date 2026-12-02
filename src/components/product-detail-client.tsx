'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Check, Package, ShieldCheck, ShoppingBag, Sparkles } from 'lucide-react'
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
        <div className="relative aspect-square overflow-hidden bg-linen border border-stone/70">
          {displayImage ? (
            <Image
              key={displayImage}
              src={displayImage}
              alt={product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover animate-atelier-fade"
            />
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
              ? `Small Batch · ${availableCount} of ${product.variants.length} Available`
              : 'One of a Kind Studio Piece'}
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
                Select {isCompactTileGrid ? 'Letter' : 'Piece'}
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
                      ? 'Available (1 of 1)'
                      : selectedVariant.status === 'reserved'
                        ? 'In another checkout'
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
              {isReserved
                ? 'Currently Reserved in Checkout'
                : 'Sold — One of a Kind'}
            </button>
          )}

          {product.variants.length === 1 && isAvailable && (
            <p className="text-center text-xs text-muted">
              Only 1 available — ready to post from Cath&apos;s East Devon studio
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
                  Reference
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
              <span>Hand-finished &amp; gift boxed</span>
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
    </div>
  )
}
