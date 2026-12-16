'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { track } from '@vercel/analytics'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gift,
  Mail,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  X,
  ZoomIn,
} from 'lucide-react'
import { useBag } from '@/components/bag-provider'
import {
  formatGBP,
  FREE_SHIPPING_THRESHOLD_PENCE,
  getMultiVariantLabel,
  getPhotographedFinishNote,
  ROYAL_MAIL_SPECIAL_DELIVERY_PENCE,
  ROYAL_MAIL_TRACKED_48_PENCE,
} from '@/lib/format'
import type { ProductWithVariants } from '@/lib/inventory'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

export function ProductDetailClient({
  product,
}: {
  product: ProductWithVariants
}) {
  const { addItem, hasVariant, isOpen: bagOpen, openBag } = useBag()

  const firstAvailable =
    product.variants.find((v) => v.status === 'available') ??
    product.variants[0]

  const initialImage =
    (firstAvailable &&
      firstAvailable.id !== product.variants[0]?.id &&
      firstAvailable.imageUrl) ||
    product.images[0] ||
    firstAvailable?.imageUrl ||
    ''

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    firstAvailable?.id ?? ''
  )
  const [selectedLetter, setSelectedLetter] = useState<string>('')
  const [letterError, setLetterError] = useState(false)
  const [activeImage, setActiveImage] = useState<string>(initialImage)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [ctaInView, setCtaInView] = useState(true)
  const actionRef = useRef<HTMLDivElement>(null)
  const letterPickerRef = useRef<HTMLDivElement>(null)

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

  const requiresLetterChoice = product.slug === 'letter-with-heart-necklace'
  const customOption =
    requiresLetterChoice && selectedLetter
      ? `Letter ${selectedLetter}`
      : undefined

  const alreadyInBag = selectedVariant
    ? hasVariant(selectedVariant.id, customOption)
    : false
  const isAvailable = selectedVariant?.status === 'available'
  const isReserved = selectedVariant?.status === 'reserved'
  const isSold = selectedVariant?.status === 'sold'
  const isMadeToOrderEnquiry = Boolean(product.madeToOrder && isSold)

  const enquirySubject = encodeURIComponent(
    `Made to order enquiry: ${product.title}`
  )
  const enquiryBody = encodeURIComponent(
    `Hi Cath,\n\nI saw the ${product.title} on cathburley.co.uk and would love to enquire about having one made to order.\n\nBest wishes,`
  )
  const enquiryHref = `mailto:cathburley@live.co.uk?subject=${enquirySubject}&body=${enquiryBody}`

  function handleSelectVariant(variantId: string) {
    setSelectedVariantId(variantId)
    const found = product.variants.find((v) => v.id === variantId)
    if (found?.imageUrl) {
      setActiveImage(found.imageUrl)
    }
  }

  const availableCount = product.variants.filter(
    (v) => v.status === 'available'
  ).length

  useEffect(() => {
    const el = actionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setCtaInView(entry.isIntersecting)
      },
      { threshold: 0.1 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [selectedVariant?.id, isAvailable])

  const photoNote = getPhotographedFinishNote(product, selectedVariant)
  const isMetalFinishPicker =
    product.variants.length > 1 &&
    product.variants.every((v) => /gold|silver|brass/i.test(v.label))
  const multiVariantEyebrow = getMultiVariantLabel(product.variants, 'pdp')

  const isGoldSelected = Boolean(
    selectedVariant && /gold/i.test(selectedVariant.label)
  )
  const deliverySummary =
    displayPrice >= FREE_SHIPPING_THRESHOLD_PENCE
      ? 'Free UK tracked delivery (Royal Mail Tracked 48)'
      : `UK tracked delivery ${formatGBP(ROYAL_MAIL_TRACKED_48_PENCE)} (free over ${formatGBP(FREE_SHIPPING_THRESHOLD_PENCE)})`
  const dispatchSummary = requiresLetterChoice
    ? isGoldSelected
      ? 'Made to order · Dispatches in 1–2 weeks'
      : 'Made to order · Dispatches in 5–7 working days'
    : product.madeToOrder
      ? 'Made to order in my workshop'
      : 'Dispatches in 2–3 working days'
  const packagingSummary =
    product.category === 'collectables'
      ? 'Arrives in a dusky pink linen bag'
      : 'Presentation box included'

  function handleAddToBag() {
    if (!selectedVariant || !isAvailable) return
    if (requiresLetterChoice && !selectedLetter) {
      setLetterError(true)
      return
    }
    if (alreadyInBag) {
      openBag()
      return
    }
    const baseLabel = selectedVariant.label
    const combinedLabel = customOption
      ? baseLabel && baseLabel !== 'Standard' && baseLabel !== 'One of a Kind'
        ? `${baseLabel} · ${customOption}`
        : customOption
      : baseLabel

    track('add_to_bag', {
      product: product.slug,
      finish: selectedVariant.label,
      priceGbp: Math.round(displayPrice / 100),
    })

    addItem({
      variantId: selectedVariant.id,
      productId: product.id,
      productSlug: product.slug,
      productTitle: product.title,
      variantLabel: combinedLabel,
      customOption,
      photoNote: photoNote?.bagNote,
      madeToOrder: product.madeToOrder,
      pricePence: displayPrice,
      imageUrl: selectedVariant.imageUrl || product.images[0] || null,
    })
  }

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-[auto_1fr] gap-y-6 lg:gap-x-14 lg:gap-y-0 items-start">
        {/* Title & Price (above image on mobile, top-right column on desktop) */}
        <div className="order-1 lg:order-none lg:col-start-8 lg:col-span-5 lg:row-start-1 border-b border-stone pb-5 lg:pb-6">
          {(isMadeToOrderEnquiry ||
            product.madeToOrder ||
            multiVariantEyebrow ||
            product.variants.length > 1) && (
            <p className="mb-2 text-[11px] font-medium tracking-[0.2em] uppercase text-brass">
              {isMadeToOrderEnquiry
                ? 'Sold · Available Made to Order'
                : product.madeToOrder
                  ? 'Made to Order'
                  : multiVariantEyebrow
                    ? multiVariantEyebrow
                    : isReserved
                      ? 'Reserved'
                      : 'Sold'}
            </p>
          )}
          <h1 className="font-serif text-3xl sm:text-4xl lg:text-[42px] leading-[1.1] text-ink">
            {product.title}
          </h1>
          {product.subtitle && (
            <p className="mt-2 text-sm text-muted">{product.subtitle}</p>
          )}
          <p className="mt-3 lg:mt-5 text-xl sm:text-2xl font-medium text-ink">
            {formatGBP(displayPrice)}
          </p>
        </div>

        {/* Gallery */}
        <div className="order-2 lg:order-none lg:col-start-1 lg:col-span-7 lg:row-start-1 lg:row-span-2 space-y-3 lg:space-y-4">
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
                  loading="eager"
                  fetchPriority="high"
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover animate-atelier-fade"
                />
                {photoNote && (
                  <span className="pointer-events-none absolute bottom-3 left-3 bg-ivory/95 px-2.5 py-1 text-[10px] font-medium tracking-[0.12em] uppercase text-ink border border-stone/80 backdrop-blur-sm">
                    {photoNote.badge}
                  </span>
                )}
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
            <div className="flex gap-2.5 overflow-x-auto pb-1 snap-x lg:grid lg:grid-cols-5 lg:gap-3 lg:overflow-visible lg:pb-0">
              {galleryImages.map((img, idx) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  aria-label={`View photo ${idx + 1} of ${product.title}`}
                  aria-pressed={displayImage === img}
                  className={`group relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 lg:w-auto lg:h-auto lg:aspect-square snap-start overflow-hidden border transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer ${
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

        {/* Purchase Controls & Specs */}
        <div className="order-3 lg:order-none lg:col-start-8 lg:col-span-5 lg:row-start-2 flex flex-col">
          {/* Variant Picker */}
          {product.variants.length > 1 && (
            <div className="pb-6 lg:pt-6 border-b border-stone">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-ink">
                  Choose{' '}
                  {isCompactTileGrid
                    ? 'Letter'
                    : isMetalFinishPicker
                      ? 'Finish'
                      : 'Style'}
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
                        ? product.madeToOrder
                          ? 'Made to Order'
                          : 'Available'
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
                              ? 'border-stone/70 bg-linen/70 text-muted line-through hover:border-stone'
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
                              ? 'border-stone/70 bg-linen/70 text-muted line-through'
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

              {photoNote ? (
                <p className="mt-3.5 border border-stone bg-linen/70 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                  {photoNote.detail}
                </p>
              ) : (
                !product.madeToOrder && (
                  <p className="mt-3 text-[11px] text-muted">
                    Each piece is individually made in my East Devon workshop.
                  </p>
                )
              )}
            </div>
          )}

          {/* Made-to-Order Letter Picker (A–Z) */}
          {requiresLetterChoice && isAvailable && (
            <div ref={letterPickerRef} className="py-6 border-b border-stone">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold tracking-[0.16em] uppercase text-ink">
                  Choose Letter (A–Z)
                </p>
                <p
                  className={`text-xs ${
                    letterError && !selectedLetter
                      ? 'text-red-700 font-medium'
                      : 'text-muted'
                  }`}
                >
                  {selectedLetter
                    ? `Selected: Letter ${selectedLetter}`
                    : 'Select any letter'}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-7 sm:grid-cols-9 gap-2">
                {ALPHABET.map((letter) => {
                  const active = selectedLetter === letter
                  return (
                    <button
                      key={letter}
                      type="button"
                      onClick={() => {
                        setSelectedLetter(letter)
                        setLetterError(false)
                      }}
                      className={`btn-outline h-10 flex items-center justify-center border font-serif text-base cursor-pointer ${
                        active
                          ? 'border-ink bg-ink text-ivory'
                          : 'border-stone bg-ivory text-ink hover:border-ink hover:bg-linen/60'
                      }`}
                      aria-pressed={active}
                      aria-label={`Choose letter ${letter}`}
                    >
                      {letter}
                    </button>
                  )
                })}
              </div>

              {letterError && !selectedLetter ? (
                <p className="mt-3 text-xs text-red-700">
                  Please pick a letter A–Z above before adding to your bag.
                </p>
              ) : (
                <p className="mt-3 text-[11px] text-muted">
                  Each letter is made to order in my workshop — please allow 5–7
                  working days for 925 sterling silver, or 1–2 weeks for 24ct
                  gold plated.
                </p>
              )}
            </div>
          )}

          {/* Action Button & Delivery Certainty */}
          <div ref={actionRef} className="py-6 border-b border-stone space-y-3">
            {selectedVariant && isAvailable ? (
              <>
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
                      {requiresLetterChoice && selectedLetter
                        ? `Add to Bag · Letter ${selectedLetter} · ${formatGBP(displayPrice)}`
                        : `Add to Bag · ${formatGBP(displayPrice)}`}
                    </>
                  )}
                </button>

                <div className="border border-stone/80 bg-linen/50 px-4 py-3 space-y-2 text-xs text-ink">
                  <div className="flex items-start gap-2.5">
                    <Truck className="h-4 w-4 text-brass shrink-0 mt-0.5" />
                    <span>{deliverySummary}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-brass shrink-0 mt-0.5" />
                    <span>{dispatchSummary}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Gift className="h-4 w-4 text-brass shrink-0 mt-0.5" />
                    <span>{packagingSummary}</span>
                  </div>
                </div>
              </>
            ) : isMadeToOrderEnquiry ? (
              <div className="space-y-3">
                <div className="flex w-full items-center justify-center gap-2 border border-stone bg-linen/70 px-6 py-3 text-xs font-medium tracking-[0.18em] uppercase text-muted">
                  Sold · Available Made to Order
                </div>
                <a
                  href={enquiryHref}
                  className="btn-primary flex w-full items-center justify-center gap-2.5 bg-ink px-6 py-4 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark"
                >
                  <Mail className="h-4 w-4" />
                  Enquire to Order
                </a>
                <p className="text-center text-xs text-muted">
                  This piece has now been sold, but if you&apos;d like me to make
                  one just like it, please{' '}
                  <a
                    href={enquiryHref}
                    className="link-editorial text-ink hover:text-brass"
                  >
                    contact me here
                  </a>
                  .
                </p>
              </div>
            ) : (
              <button
                type="button"
                disabled
                className="flex w-full items-center justify-center gap-2 bg-stone/70 px-6 py-4 text-xs font-medium tracking-[0.18em] uppercase text-muted cursor-not-allowed"
              >
                {isReserved ? 'Currently Reserved in Checkout' : 'Sold'}
              </button>
            )}
          </div>

          {/* Description & Specs */}
          <div className="py-6 space-y-5 text-sm leading-relaxed text-muted">
            {product.description && (
              <p className="whitespace-pre-line">{product.description}</p>
            )}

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
                  <dd className="col-span-2 text-muted">
                    {product.dimensions}
                  </dd>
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
                <span>Handmade in my East Devon workshop</span>
              </div>
              <div className="flex items-start gap-2">
                <Package className="h-4 w-4 text-brass shrink-0 mt-0.5" />
                <span>
                  Royal Mail Tracked {formatGBP(ROYAL_MAIL_TRACKED_48_PENCE)}{' '}
                  (free over {formatGBP(FREE_SHIPPING_THRESHOLD_PENCE)}) or
                  Insured {formatGBP(ROYAL_MAIL_SPECIAL_DELIVERY_PENCE)}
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

      {/* Sticky Mobile Purchase Bar */}
      {!ctaInView &&
        !lightboxOpen &&
        !bagOpen &&
        selectedVariant &&
        isAvailable && (
          <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-stone bg-ivory/95 backdrop-blur-md px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(28,25,23,0.18)]">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="truncate text-xs text-muted">
                  {selectedVariant.label !== 'Standard'
                    ? selectedVariant.label
                    : product.title}
                </p>
                <p className="text-base font-medium text-ink">
                  {formatGBP(displayPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (requiresLetterChoice && !selectedLetter) {
                    setLetterError(true)
                    letterPickerRef.current?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                    })
                    return
                  }
                  handleAddToBag()
                }}
                className="btn-primary shrink-0 bg-ink px-5 py-3 text-xs font-medium tracking-[0.16em] uppercase text-ivory hover:bg-brass-dark cursor-pointer"
              >
                {requiresLetterChoice && !selectedLetter
                  ? 'Choose Letter'
                  : alreadyInBag
                    ? 'View Bag'
                    : 'Add to Bag'}
              </button>
            </div>
          </div>
        )}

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
    </>
  )
}
