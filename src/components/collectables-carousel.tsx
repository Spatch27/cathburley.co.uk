'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Mail, X, ZoomIn } from 'lucide-react'

interface CollectableItem {
  id: number
  src: string
  alt: string
}

const COLLECTABLES: CollectableItem[] = [
  {
    id: 1,
    src: '/images/collectables/collectable-1.jpg',
    alt: 'Handmade ginger felt and mohair dog wearing a mint party hat with yellow pom-pom, green knitted scarf, and striped dungarees',
  },
  {
    id: 2,
    src: '/images/collectables/collectable-2.jpg',
    alt: 'Handmade cream mohair elephant wearing a pale pink felt coat and purple gingham dress',
  },
  {
    id: 3,
    src: '/images/collectables/collectable-3.jpg',
    alt: 'Handmade cream mohair dog wearing a taupe wool coat, teal knitted scarf, and striped trousers',
  },
  {
    id: 4,
    src: '/images/collectables/collectable-4.jpg',
    alt: 'Handmade cream mohair dog wearing a taupe wool coat, grey knitted scarf, and pink floral Liberty print dress',
  },
  {
    id: 5,
    src: '/images/collectables/collectable-5.jpg',
    alt: 'Handmade ginger mohair elephant wearing a pink felt crown, mint wool coat, hot pink scarf, and floral dress',
  },
  {
    id: 6,
    src: '/images/collectables/collectable-6.jpg',
    alt: 'Handmade golden mohair dog wearing a lime party hat with blue pom-pom, mint wool coat, blue scarf, and striped trousers',
  },
  {
    id: 7,
    src: '/images/collectables/collectable-7.jpg',
    alt: 'Handmade cream mohair dog wearing a hand-knitted green striped jumper, blue scarf, and blue striped trousers',
  },
  {
    id: 8,
    src: '/images/collectables/collectable-8.jpg',
    alt: 'Handmade cream mohair dog wearing a pink felt crown, blush wool coat, and red floral dress',
  },
  {
    id: 9,
    src: '/images/collectables/collectable-9.jpg',
    alt: 'Handmade cream mohair elephant wearing a peach wool coat, floral button, grey scarf, and blue striped trousers',
  },
]

const ENQUIRY_HREF =
  'mailto:cathburley@live.co.uk?subject=Collectables%20enquiry&body=' +
  encodeURIComponent(
    "Hi Cath,\n\nI saw your handmade Collectables on cathburley.co.uk and would love to enquire about buying one.\n\nBest wishes,"
  )

export function CollectablesCarousel() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [canPrev, setCanPrev] = useState(false)
  const [canNext, setCanNext] = useState(true)
  const [activePage, setActivePage] = useState(0)
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null)

  const syncScrollState = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    setCanPrev(el.scrollLeft > 8)
    setCanNext(el.scrollLeft < maxScroll - 8)
    if (maxScroll > 0) {
      const progress = el.scrollLeft / maxScroll
      setActivePage(Math.min(2, Math.round(progress * 2)))
    }
  }, [])

  useEffect(() => {
    syncScrollState()
    window.addEventListener('resize', syncScrollState)
    return () => window.removeEventListener('resize', syncScrollState)
  }, [syncScrollState])

  useEffect(() => {
    if (lightboxIdx === null) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIdx(null)
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev + 1) % COLLECTABLES.length
        )
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null
            ? null
            : (prev - 1 + COLLECTABLES.length) % COLLECTABLES.length
        )
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxIdx])

  function scrollByDirection(dir: -1 | 1) {
    const el = trackRef.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' })
  }

  function scrollToPage(pageIdx: number) {
    const el = trackRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    el.scrollTo({ left: (maxScroll * pageIdx) / 2, behavior: 'smooth' })
  }

  const activeLightboxItem =
    lightboxIdx !== null ? COLLECTABLES[lightboxIdx] : null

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
            clothes made by hand. Not suitable for children under 14 years of
            age. Each one takes hours to make which is why each one costs £100
            to buy.{' '}
            <a
              href={ENQUIRY_HREF}
              className="link-editorial font-medium text-ink hover:text-brass"
            >
              Get in touch
            </a>{' '}
            if you&apos;d like one.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-start md:self-end">
          <button
            type="button"
            onClick={() => scrollByDirection(-1)}
            disabled={!canPrev}
            aria-label="Previous collectables"
            className="btn-outline flex h-10 w-10 items-center justify-center border border-stone bg-ivory text-ink hover:border-ink hover:bg-linen/70 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollByDirection(1)}
            disabled={!canNext}
            aria-label="Next collectables"
            className="btn-outline flex h-10 w-10 items-center justify-center border border-stone bg-ivory text-ink hover:border-ink hover:bg-linen/70 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight className="h-4 w-4 stroke-[1.75]" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal 3-up seamless carousel (no dividing lines, uniform warm ivory background) */}
      <div
        ref={trackRef}
        onScroll={syncScrollState}
        className="mt-8 flex gap-4 sm:gap-6 lg:gap-8 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {COLLECTABLES.map((item, idx) => (
          <div
            key={item.id}
            className="shrink-0 snap-start basis-[78%] sm:basis-[calc(50%-0.75rem)] md:basis-[calc(33.333%-1rem)] lg:basis-[calc(33.333%-1.334rem)]"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(idx)}
              aria-label={`View larger photo: ${item.alt}`}
              className="group relative block w-full aspect-[4/5] overflow-hidden bg-ivory cursor-zoom-in"
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                loading="lazy"
                sizes="(max-width: 640px) 78vw, (max-width: 768px) 48vw, 31vw"
                className="object-contain transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
              <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-ivory/90 px-2.5 py-1 text-[10px] font-medium tracking-[0.14em] uppercase text-ink border border-stone/70 backdrop-blur-sm opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                <ZoomIn className="h-3 w-3 stroke-[1.5]" aria-hidden="true" />
                Zoom
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* Subtle page indicators (3 views of 3 on desktop) */}
      <div className="mt-6 flex items-center justify-center gap-2.5">
        {[0, 1, 2].map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => scrollToPage(page)}
            aria-label={`Show collectables ${page * 3 + 1} to ${page * 3 + 3}`}
            aria-pressed={activePage === page}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              activePage === page
                ? 'w-7 bg-ink'
                : 'w-2 bg-stone hover:bg-brass'
            }`}
          />
        ))}
      </div>

      {/* Full-Screen Zoom Lightbox */}
      {activeLightboxItem && lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Handmade collectable zoom view"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-ink/90 p-4 sm:p-8 backdrop-blur-sm animate-atelier-fade"
          onClick={() => setLightboxIdx(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            className="absolute top-4 right-4 sm:top-6 sm:right-6 flex h-10 w-10 items-center justify-center text-ivory/80 hover:text-ivory transition-colors cursor-pointer"
            aria-label="Close zoom"
          >
            <X className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIdx(
                (lightboxIdx - 1 + COLLECTABLES.length) % COLLECTABLES.length
              )
            }}
            className="absolute left-3 sm:left-6 flex h-11 w-11 items-center justify-center bg-ivory/10 text-ivory hover:bg-ivory/20 transition-colors cursor-pointer"
            aria-label="Previous collectable"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation()
              setLightboxIdx((lightboxIdx + 1) % COLLECTABLES.length)
            }}
            className="absolute right-3 sm:right-6 flex h-11 w-11 items-center justify-center bg-ivory/10 text-ivory hover:bg-ivory/20 transition-colors cursor-pointer"
            aria-label="Next collectable"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          <div
            className="relative w-full max-w-lg aspect-[4/5] overflow-hidden bg-ivory shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              key={activeLightboxItem.src}
              src={activeLightboxItem.src}
              alt={activeLightboxItem.alt}
              fill
              sizes="(max-width: 768px) 92vw, 512px"
              className="object-contain animate-atelier-fade"
            />
          </div>

          <div
            className="mt-5 flex flex-wrap items-center justify-center gap-5 text-xs tracking-[0.16em] uppercase text-ivory/85"
            onClick={(e) => e.stopPropagation()}
          >
            <span>
              {lightboxIdx + 1} / {COLLECTABLES.length}
            </span>
            <a
              href={ENQUIRY_HREF}
              className="inline-flex items-center gap-2 border border-ivory/40 px-4 py-2 text-ivory hover:border-ivory hover:bg-ivory/10 transition-colors"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              Enquire · £100
            </a>
          </div>
        </div>
      )}
    </section>
  )
}
