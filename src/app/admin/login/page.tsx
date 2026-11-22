'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Lock } from 'lucide-react'
import { CathBurleyMonogram, CathBurleyWordmark } from '@/components/brand-logo'

export default function AdminLoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Incorrect password.')
        setLoading(false)
        return
      }
      router.push('/admin')
      router.refresh()
    } catch {
      setError('Could not sign in. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-ivory px-4">
      <div className="w-full max-w-sm border border-stone bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <CathBurleyMonogram className="h-8 w-auto text-ink" />
          <div className="flex items-center gap-1.5 text-brass">
            <Lock className="h-3.5 w-3.5" />
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase">
              Studio Admin
            </p>
          </div>
        </div>

        <div className="mt-5">
          <CathBurleyWordmark className="h-6 w-auto text-ink" />
        </div>
        <p className="mt-1.5 text-xs text-muted">
          Sign in to manage pieces, variants, photos, and orders.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium uppercase tracking-[0.14em] text-ink"
            >
              Admin Password
            </label>
            <input
              id="password"
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 block w-full border border-stone bg-ivory/40 px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
              placeholder="Enter admin password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-ink py-3 text-xs font-medium tracking-[0.18em] uppercase text-ivory hover:bg-brass-dark disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-stone/70 text-center">
          <Link
            href="/"
            className="text-xs text-muted hover:text-ink transition-colors"
          >
            ← Back to cathburley.co.uk
          </Link>
        </div>
      </div>
    </div>
  )
}
