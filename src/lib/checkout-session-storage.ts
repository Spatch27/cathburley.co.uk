const ACTIVE_SESSION_KEY = 'cathburley_active_checkout_session_v1'

let pendingRelease: Promise<void> | null = null

export function getActiveCheckoutSessionId(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return window.sessionStorage.getItem(ACTIVE_SESSION_KEY)
  } catch {
    return null
  }
}

export function setActiveCheckoutSessionId(sessionId: string): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.setItem(ACTIVE_SESSION_KEY, sessionId)
  } catch {
    // Ignore storage quota/privacy errors
  }
}

export function clearActiveCheckoutSessionId(): void {
  if (typeof window === 'undefined') return
  try {
    window.sessionStorage.removeItem(ACTIVE_SESSION_KEY)
  } catch {
    // Ignore
  }
}

export async function waitForPendingCheckoutRelease(): Promise<void> {
  if (pendingRelease) {
    await pendingRelease.catch(() => {})
  }
}

/**
 * Releases this browser's previous unpaid checkout session (e.g. when a shopper
 * leaves /checkout via Back/header and edits their bag on the storefront).
 */
export function releaseActiveCheckoutSession(): Promise<void> {
  const sessionId = getActiveCheckoutSessionId()
  if (!sessionId) return Promise.resolve()

  let run: Promise<void> | null = null
  run = (async () => {
    try {
      const res = await fetch('/api/checkout/release', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
        keepalive: true,
      })
      if (res.ok && getActiveCheckoutSessionId() === sessionId) {
        clearActiveCheckoutSessionId()
      }
    } catch {
      // Leave sessionId in storage so /api/checkout can still pass previousSessionId
    } finally {
      if (pendingRelease === run) {
        pendingRelease = null
      }
    }
  })()

  pendingRelease = run
  return run
}
