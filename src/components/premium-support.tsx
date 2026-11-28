'use client'

import { FormEvent, useState } from 'react'
import { useCapability } from '@/hooks/useCapability'

/** Floating premium support panel (premium_support). Renders nothing when the capability is off. */
export function PremiumSupport() {
  const enabled = useCapability('premiumSupport')
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [reply, setReply] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  if (!enabled) return null

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.ok) {
        setReply(`Ticket ${data.ticketId}: ${data.reply}`)
        setMessage('')
      } else setError(data.error || 'Support is unavailable.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div data-testid="premium-support" className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-80 rounded-2xl border border-violet-200 bg-white p-4 shadow-xl">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-violet-900">Premium support</p>
            <button type="button" onClick={() => setOpen(false)} className="text-xs text-stone-500 hover:text-stone-800">
              Close
            </button>
          </div>
          <p className="mb-3 text-xs text-stone-500">Priority help · average reply under 2 minutes (demo).</p>
          <form onSubmit={submit} className="space-y-2">
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="How can we help?"
              className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-violet-300 focus:outline-none"
            />
            <button type="submit" disabled={busy || !message.trim()} className="w-full rounded-lg bg-violet-600 py-2 text-sm font-semibold text-white disabled:opacity-50">
              {busy ? 'Sending…' : 'Send to priority queue'}
            </button>
          </form>
          {reply && <p className="mt-2 text-xs text-emerald-700">{reply}</p>}
          {error && <p className="mt-2 text-xs text-amber-800">{error}</p>}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="rounded-full bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-300 hover:bg-violet-500"
        >
          ★ Premium support
        </button>
      )}
    </div>
  )
}
