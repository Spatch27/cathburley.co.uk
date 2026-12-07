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
