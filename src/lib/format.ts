import type { ProductCategory, VariantStatus } from '@/db/schema'

export const FREE_SHIPPING_THRESHOLD_PENCE = 7500 // £75
export const ROYAL_MAIL_TRACKED_48_PENCE = 395 // £3.95
export const ROYAL_MAIL_SPECIAL_DELIVERY_PENCE = 850 // £8.50
export const RESERVATION_MINUTES = 30

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  necklaces: 'Necklaces',
  earrings: 'Earrings',
  bracelets: 'Bracelets',
  rings: 'Rings',
  collectables: 'Collectables',
}

export function formatGBP(pence: number): string {
  const pounds = pence / 100
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: pence % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(pounds)
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function generateSku(slug: string, label: string): string {
  const prodPart = slug
    .replace(/[^a-z0-9]/gi, '')
    .slice(0, 6)
    .toUpperCase()
  const varPart = label
    .replace(/[^a-z0-9]/gi, '')
    .slice(0, 6)
    .toUpperCase()
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase()
  return `CB-${prodPart || 'ITEM'}-${varPart || 'ONE'}-${rand}`
}

export function getEffectiveVariantStatus(variant: {
  status: VariantStatus
  reservedUntil: Date | string | null
}): VariantStatus {
  if (variant.status !== 'reserved') return variant.status
  if (!variant.reservedUntil) return 'available'
  const expiresAt =
    variant.reservedUntil instanceof Date
      ? variant.reservedUntil
      : new Date(variant.reservedUntil)
  return expiresAt.getTime() > Date.now() ? 'reserved' : 'available'
}

export interface PhotographedFinishNote {
  badge: string
  detail: string
  bagNote: string
}

export function getPhotographedFinishNote(
  product: {
    variants: Array<{ id: string; label: string; imageUrl: string | null }>
  },
  selectedVariant:
    | { id: string; label: string; imageUrl: string | null }
    | undefined
): PhotographedFinishNote | null {
  if (
    product.variants.length <= 1 ||
    !selectedVariant ||
    selectedVariant.imageUrl ||
    selectedVariant.id === product.variants[0]?.id
  ) {
    return null
  }

  const photographed = product.variants[0].label
  const selected = selectedVariant.label

  if (
    /gold/i.test(photographed) &&
    /silver/i.test(selected) &&
    !/gold/i.test(selected)
  ) {
    return {
      badge: 'Shown in 24ct gold plate',
      detail:
        'Photographed in 24ct gold plate — your chosen piece will be supplied in 925 sterling silver.',
      bagNote: 'Photo shows gold · Supplied in 925 sterling silver',
    }
  }

  if (
    /silver/i.test(photographed) &&
    !/gold/i.test(photographed) &&
    /gold/i.test(selected)
  ) {
    return {
      badge: 'Shown in 925 sterling silver',
      detail:
        'Photographed in 925 sterling silver — your chosen piece will be supplied in 24ct gold plate.',
      bagNote: 'Photo shows silver · Supplied in 24ct gold plate',
    }
  }

  return null
}

export function getMultiVariantLabel(
  variants: Array<{ label: string; status: VariantStatus }>,
  mode: 'card' | 'pdp'
): string | null {
  if (variants.length <= 1) return null
  const available = variants.filter((v) => v.status === 'available')
  if (available.length === 0) return null

  const allMetal = variants.every((v) => /gold|silver|brass/i.test(v.label))
  if (allMetal) {
    const hasGold = available.some((v) => /gold/i.test(v.label))
    const hasSilver = available.some(
      (v) => /silver/i.test(v.label) && !/gold/i.test(v.label)
    )
    if (hasGold && hasSilver) {
      return mode === 'card' ? 'Gold & Silver' : 'Available in Gold & Silver'
    }
    if (hasGold) {
      return mode === 'card' ? 'Gold Only' : 'Available in 24ct Gold Plate'
    }
    if (hasSilver) {
      return mode === 'card'
        ? 'Silver Only'
        : 'Available in 925 Sterling Silver'
    }
  }

  if (available.length > 1) {
    return mode === 'card'
      ? `${available.length} Styles`
      : `${available.length} Styles Available`
  }
  return mode === 'card' ? '1 Style Left' : 'Last Style Available'
}

export type MetalFinishFilter = 'silver' | 'gold' | 'brass'

export function matchesMetalFinish(
  product: {
    category: string
    title: string
    materials: string
    variants: Array<{ label: string }>
  },
  finish: MetalFinishFilter
): boolean {
  if (product.category === 'collectables') return false
  const materialsLower = product.materials.toLowerCase()
  const titleLower = product.title.toLowerCase()

  if (finish === 'silver') {
    return (
      product.variants.some(
        (v) => /silver/i.test(v.label) && !/gold/i.test(v.label)
      ) ||
      titleLower.includes('silver') ||
      materialsLower.includes('solid 925 sterling silver')
    )
  }

  if (finish === 'gold') {
    return (
      product.variants.some((v) => /gold/i.test(v.label)) ||
      materialsLower.includes('gold')
    )
  }

  return (
    product.variants.some((v) => /brass/i.test(v.label)) ||
    materialsLower.includes('brass')
  )
}
