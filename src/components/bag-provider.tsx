'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import {
  clearActiveCheckoutSessionId,
  releaseActiveCheckoutSession,
} from '@/lib/checkout-session-storage'

export interface BagItem {
  variantId: string
  productId: string
  productSlug: string
  productTitle: string
  variantLabel: string
  customOption?: string
  photoNote?: string
  madeToOrder?: boolean
  pricePence: number
  imageUrl: string | null
}

export function getBagItemKey(item: {
  variantId: string
  customOption?: string
}): string {
  return item.customOption
    ? `${item.variantId}::${item.customOption}`
    : item.variantId
}

interface BagContextValue {
  items: BagItem[]
  hydrated: boolean
  isOpen: boolean
  openBag: () => void
  closeBag: () => void
  addItem: (item: BagItem) => void
  removeItem: (itemKey: string) => void
  removeItems: (variantIds: string[]) => void
  clearBag: () => void
  hasVariant: (variantId: string, customOption?: string) => boolean
  subtotalPence: number
}

const STORAGE_KEY = 'cathburley_bag_v1'

const BagContext = createContext<BagContextValue | null>(null)

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) {
          setItems(parsed)
        }
      }
    } catch {
      // Ignore corrupt storage
    } finally {
      setHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated])

  const openBag = useCallback(() => setIsOpen(true), [])
  const closeBag = useCallback(() => setIsOpen(false), [])

  const addItem = useCallback((item: BagItem) => {
    void releaseActiveCheckoutSession()
    const key = getBagItemKey(item)
    setItems((prev) => {
      if (prev.some((i) => getBagItemKey(i) === key)) {
        return prev
      }
      return [...prev, item]
    })
    setIsOpen(true)
  }, [])

  const removeItem = useCallback((itemKey: string) => {
    void releaseActiveCheckoutSession()
    setItems((prev) =>
      prev.filter((i) => getBagItemKey(i) !== itemKey && i.variantId !== itemKey)
    )
  }, [])

  const removeItems = useCallback((variantIds: string[]) => {
    const removeSet = new Set(variantIds)
    setItems((prev) => prev.filter((i) => !removeSet.has(i.variantId)))
  }, [])

  const clearBag = useCallback(() => {
    clearActiveCheckoutSessionId()
    setItems([])
  }, [])

  const hasVariant = useCallback(
    (variantId: string, customOption?: string) => {
      const targetKey = getBagItemKey({ variantId, customOption })
      return items.some((i) => getBagItemKey(i) === targetKey)
    },
    [items]
  )

  const subtotalPence = items.reduce((sum, item) => sum + item.pricePence, 0)

  return (
    <BagContext.Provider
      value={{
        items,
        hydrated,
        isOpen,
        openBag,
        closeBag,
        addItem,
        removeItem,
        removeItems,
        clearBag,
        hasVariant,
        subtotalPence,
      }}
    >
      {children}
    </BagContext.Provider>
  )
}

export function useBag() {
  const ctx = useContext(BagContext)
  if (!ctx) {
    throw new Error('useBag must be used inside BagProvider')
  }
  return ctx
}
