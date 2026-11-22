'use client'

import { useEffect } from 'react'
import { useBag } from '@/components/bag-provider'

export function ClearBagOnSuccess() {
  const { clearBag } = useBag()

  useEffect(() => {
    clearBag()
  }, [clearBag])

  return null
}
