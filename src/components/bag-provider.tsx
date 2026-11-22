'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

export interface BagItem {
  variantId: string
  productId: string
  productSlug: string
  productTitle: string
  variantLabel: string
  pricePence: number
  imageUrl: string | null
}

interface BagContextValue {
  items: BagItem[]
  isOpen: boolean
  openBag: () => void
  closeBag: () => void
  addItem: (item: BagItem) => void
  removeItem: (variantId: string) => void
  removeItems: (variantIds: string[]) => void
  clearBag: () => void
  hasVariant: (variantId: string) => boolean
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
    setItems((prev) => {
      if (prev.some((i) => i.variantId === item.variantId)) {
        return prev
      }
      return [...prev, item]
    })
    setIsOpen(true)
  }, [])

  const removeItem = useCallback((variantId: string) => {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId))
  }, [])

  const removeItems = useCallback((variantIds: string[]) => {
    const removeSet = new Set(variantIds)
    setItems((prev) => prev.filter((i) => !removeSet.has(i.variantId)))
  }, [])

  const clearBag = useCallback(() => {
    setItems([])
  }, [])

  const hasVariant = useCallback(
    (variantId: string) => items.some((i) => i.variantId === variantId),
    [items]
  )

  const subtotalPence = items.reduce((sum, item) => sum + item.pricePence, 0)

  return (
    <BagContext.Provider
      value={{
        items,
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
