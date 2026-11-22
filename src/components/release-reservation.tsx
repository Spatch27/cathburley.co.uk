'use client'

import { useEffect } from 'react'

export function ReleaseReservation({ sessionId }: { sessionId?: string }) {
  useEffect(() => {
    if (!sessionId) return
    fetch('/api/checkout/release', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId }),
    }).catch(() => {})
  }, [sessionId])

  return null
}
