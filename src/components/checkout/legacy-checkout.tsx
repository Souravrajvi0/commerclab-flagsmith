'use client'

import Link from 'next/link'
import { useFlag, FLAGS } from '@/hooks/useFlag'
import { useState } from 'react'

/** Original CommerceLab Store checkout (store profile) — unchanged behaviour. */
export function LegacyCheckout() {
  const express = useFlag(FLAGS.expressCheckout)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function placeOrder() {
    setLoading(true)
    setError(null)
    setOrderId(null)
    try {
      const res = await fetch('/api/checkout', { method: 'POST' })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.success) {
        setOrderId(data.orderId)
        return
      }
      setError(data.error || 'Could not complete checkout. Try again or update your cart.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Checkout</h1>
        <p className="mt-2 text-stone-500">Review your order and complete purchase.</p>
      </div>

      {express && (
        <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Express checkout is available for your account.
        </p>
      )}

      <section className="glass-panel space-y-5 p-6">
        <div className="space-y-1">
          <h2 className="text-lg font-semibold text-stone-900">Shipping & payment</h2>
          <p className="text-sm text-stone-500">We&apos;ll use your cart total and email you a confirmation (demo).</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={placeOrder} disabled={loading} className="btn-primary disabled:opacity-50">
            {loading ? 'Processing…' : 'Place order'}
          </button>
          <Link href="/cart" className="btn-secondary inline-flex">
            Back to cart
          </Link>
        </div>
        {error && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">{error}</p>
        )}
        {orderId && (
          <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            Thank you! Your order <span className="font-mono">{orderId}</span> is confirmed.
          </p>
        )}
      </section>
    </div>
  )
}
