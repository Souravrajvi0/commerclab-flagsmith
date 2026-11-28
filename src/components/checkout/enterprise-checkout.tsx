'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Capabilities } from '@/lib/flags/capabilities'
import {
  CheckoutAddressValidationHint,
  CheckoutGroupOneChrome,
  CheckoutOrderSummaryExtra,
  CheckoutPaymentExtras,
  CheckoutShippingExtras,
  OrderConfirmationExtras,
  checkoutPrimaryButtonClass,
} from '@/components/enterprise/checkout-group-one'

/**
 * Enterprise checkout (simulated). Every option shown here comes from the server's effective
 * capability evaluation (/api/checkout/quote) and is re-validated by /api/checkout.
 * No real payment is processed and no card data is collected.
 */

type Quote = {
  lines: { productId: string; name: string; quantity: number; lineCents: number; lineListCents: number; lineDiscountCents: number }[]
  subtotalListCents: number
  productDiscountCents: number
  subtotalCents: number
  coupon: { code: string; label: string } | null
  couponDiscountCents: number
  couponError: string | null
  shippingMethod: 'standard' | 'express'
  shippingError: string | null
  shippingCents: number
  totalCents: number
  loyaltyPoints: number
}

type Estimate = { label: string }
type QuoteResponse = {
  capabilities: Capabilities
  quote: Quote
  delivery: { standard: Estimate; express: Estimate | null } | null
  flagSource: 'flagsmith' | 'fallback'
}

type Placed = {
  orderId: string
  totalCents: number
  mode: string
  shippingMethod: string
  paymentMethod: string
  paymentAttempts: number
  delivery: Estimate | null
  quote: { loyaltyPoints: number }
}

type Decline = { retryable: boolean; hint: string; attempt: number; error: string }

const money = (c: number) => `$${(c / 100).toFixed(2)}`

export function EnterpriseCheckout() {
  const [data, setData] = useState<QuoteResponse | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [mode, setMode] = useState<'standard' | 'express'>('standard')
  const [contact, setContact] = useState({ name: '', email: '' })
  const [address, setAddress] = useState({ line1: '', city: '', postcode: '', country: 'Australia' })
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard')
  const [paymentMethod, setPaymentMethod] = useState<'demo_card' | 'demo_wallet'>('demo_card')
  const [couponInput, setCouponInput] = useState('')
  const [coupon, setCoupon] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<'approve' | 'decline'>('approve')
  const [attempt, setAttempt] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [decline, setDecline] = useState<Decline | null>(null)
  const [placed, setPlaced] = useState<Placed | null>(null)
  const [locked, setLocked] = useState(false)
  const [installment, setInstallment] = useState<'full' | '3'>('full')
  const [trustDevice, setTrustDevice] = useState(false)
  const [redeemPoints, setRedeemPoints] = useState(false)
  const [shipDemo, setShipDemo] = useState<'standard' | 'express' | 'same_day'>('standard')

  const loadQuote = useCallback(async () => {
    try {
      const res = await fetch('/api/checkout/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shippingMethod, coupon }),
      })
      if (!res.ok) throw new Error(`quote failed (${res.status})`)
      setData(await res.json())
      setLoadError(null)
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : 'Could not load checkout')
    }
  }, [shippingMethod, coupon])

  useEffect(() => {
    loadQuote()
  }, [loadQuote])

  const caps = data?.capabilities
  // Keep selections valid if a capability is (or becomes) unavailable.
  useEffect(() => {
    if (!caps) return
    if (!caps.expressCheckout && mode === 'express') setMode('standard')
    if (!caps.walletPayments && paymentMethod === 'demo_wallet') setPaymentMethod('demo_card')
    if (!caps.expressShipping && shippingMethod === 'express') setShippingMethod('standard')
  }, [caps, mode, paymentMethod, shippingMethod])

  const steps = useMemo(() => {
    const contactDone = mode === 'express' ? Boolean(contact.email) : Boolean(contact.name && contact.email)
    const addressDone = mode === 'express' ? Boolean(address.postcode) : Boolean(address.line1 && address.city && address.postcode)
    return mode === 'express'
      ? [
          { label: 'Contact', done: contactDone && addressDone },
          { label: 'Payment', done: contactDone && addressDone },
          { label: 'Review', done: false },
        ]
      : [
          { label: 'Contact', done: contactDone },
          { label: 'Address', done: addressDone },
          { label: 'Shipping', done: contactDone && addressDone },
          { label: 'Payment', done: contactDone && addressDone },
          { label: 'Review', done: false },
        ]
  }, [mode, contact, address])

  async function submit(opts: { legacy?: boolean; retry?: boolean } = {}) {
    setBusy(true)
    setError(null)
    const nextAttempt = opts.retry ? attempt + 1 : attempt
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          opts.legacy
            ? { mode: 'legacy' }
            : {
                mode,
                contact: { name: contact.name || undefined, email: contact.email || undefined },
                address,
                shippingMethod,
                paymentMethod,
                coupon,
                simulateDecline: opts.retry ? false : outcome === 'decline',
                attempt: nextAttempt,
              },
        ),
      })
      const body = await res.json().catch(() => ({}))
      if (res.ok && body.success) {
        setPlaced(body)
        setDecline(null)
        return
      }
      if (res.status === 402 && body.declined) {
        setAttempt(nextAttempt)
        setDecline({ retryable: body.retryable, hint: body.hint, attempt: body.attempt, error: body.error })
        if (!body.retryable) setLocked(true)
        return
      }
      setError(body.error || 'Checkout could not be completed.')
      loadQuote()
    } finally {
      setBusy(false)
    }
  }

  if (placed) {
    return (
      <div data-testid="order-confirmation" className="mx-auto max-w-2xl space-y-4">
        <h1 className="text-3xl font-bold text-stone-900">Thank you!</h1>
        <div className="glass-panel space-y-2 p-6 text-sm text-stone-700">
          <p>
            Order <span className="font-mono font-semibold">{placed.orderId}</span> is confirmed (simulated).
          </p>
          <p>Total charged (demo): {money(placed.totalCents)}</p>
          <p>
            Checkout: {placed.mode} · Shipping: {placed.shippingMethod} · Payment: {placed.paymentMethod === 'demo_wallet' ? 'demo wallet' : 'demo card'}
            {placed.paymentAttempts > 1 ? ` · succeeded on attempt ${placed.paymentAttempts}` : ''}
          </p>
          {placed.delivery && <p data-testid="confirmation-delivery">Estimated delivery: {placed.delivery.label}</p>}
          {placed.quote?.loyaltyPoints > 0 && (
            <p data-testid="confirmation-points" className="font-medium text-violet-700">
              You earned {placed.quote.loyaltyPoints} reward points.
            </p>
          )}
        </div>
        <OrderConfirmationExtras caps={caps!} orderId={placed.orderId} />
        <Link href="/products" className="btn-primary inline-flex">
          Continue shopping
        </Link>
      </div>
    )
  }

  if (loadError) return <p className="mx-auto max-w-2xl text-amber-800">{loadError}</p>
  if (!data || !caps) return <div className="mx-auto h-64 max-w-2xl animate-pulse rounded-2xl bg-stone-100" />

  const { quote, delivery } = data
  if (quote.lines.length === 0) {
    return (
      <div className="glass-panel mx-auto max-w-lg p-12 text-center">
        <h1 className="text-2xl font-bold text-stone-900">Your cart is empty</h1>
        <Link href="/products" className="btn-primary mt-6 inline-flex">
          Go shopping
        </Link>
      </div>
    )
  }

  const summary = (
    <aside data-testid="order-summary" className="glass-panel space-y-2 p-6 text-sm">
      <h2 className="text-lg font-semibold text-stone-900">Order summary</h2>
      {quote.lines.map((l) => (
        <div key={l.productId} className="flex justify-between text-stone-600">
          <span>
            {l.name} × {l.quantity}
          </span>
          <span>{money(l.lineCents)}</span>
        </div>
      ))}
      <hr className="border-stone-100" />
      <Row label="Subtotal" value={money(quote.subtotalListCents)} />
      {quote.productDiscountCents > 0 && <Row testId="summary-discount" label="Promotions" value={`−${money(quote.productDiscountCents)}`} green />}
      {quote.coupon && <Row testId="summary-coupon" label={`Coupon ${quote.coupon.code}`} value={quote.couponDiscountCents ? `−${money(quote.couponDiscountCents)}` : quote.coupon.label} green />}
      <Row label={`Shipping (${quote.shippingMethod})`} value={quote.shippingCents ? money(quote.shippingCents) : 'Free'} />
      <Row label="Total" value={money(quote.totalCents)} bold />
      {caps.checkoutOrderSummary && <CheckoutOrderSummaryExtra />}
      {caps.loyaltyRewards && quote.loyaltyPoints > 0 && (
        <p data-testid="summary-points" className="pt-1 text-xs font-medium text-violet-700">
          You&apos;ll earn {quote.loyaltyPoints} reward points with this order.
        </p>
      )}
      {data.flagSource === 'fallback' && (
        <p className="pt-2 text-xs text-stone-400">Feature service unavailable — showing the basic checkout.</p>
      )}
    </aside>
  )

  // Modern checkout effectively disabled → legacy one-button checkout.
  if (!caps.newCheckout) {
    return (
      <div data-testid="legacy-checkout" className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-3xl font-bold text-stone-900">Checkout</h1>
        {summary}
        <div className="flex gap-3">
          <button type="button" onClick={() => submit({ legacy: true })} disabled={busy} className="btn-primary disabled:opacity-50">
            {busy ? 'Processing…' : 'Place order'}
          </button>
          <Link href="/cart" className="btn-secondary">
            Back to cart
          </Link>
        </div>
        {error && <Alert>{error}</Alert>}
      </div>
    )
  }

  const input =
    'w-full rounded-lg border border-stone-200 px-3 py-2 text-sm focus:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-100'

  return (
    <div data-testid="modern-checkout" className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-stone-900">Checkout</h1>
        <p className="mt-1 text-sm text-stone-500">Demonstration checkout — no real payment is taken.</p>
      </div>

      <CheckoutGroupOneChrome caps={caps} quoteTotalCents={quote.totalCents} />

      {caps.checkoutProgressIndicator && (
        <ol data-testid="checkout-progress" className="flex flex-wrap gap-2">
          {steps.map((s, i) => (
            <li
              key={s.label}
              className={`flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium ${
                s.done ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-stone-200 bg-white text-stone-500'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-stone-100 text-[10px]">{s.done ? '✓' : i + 1}</span>
              {s.label}
            </li>
          ))}
        </ol>
      )}

      {caps.expressCheckout ? (
        <div data-testid="checkout-mode" className="inline-flex rounded-xl border border-stone-200 bg-white p-1 text-sm">
          {(['standard', 'express'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-4 py-1.5 font-medium ${mode === m ? 'bg-sky-500 text-white' : 'text-stone-600'}`}
            >
              {m === 'standard' ? 'Standard checkout' : '⚡ Express checkout'}
            </button>
          ))}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-5">
          <Section title={mode === 'express' ? 'Express details' : '1. Contact'}>
            <div className="grid gap-3 sm:grid-cols-2">
              {mode === 'standard' && (
                <input aria-label="Full name" placeholder="Full name" className={input} value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
              )}
              <input aria-label="Email" placeholder="Email (demo)" className={input} value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
              {mode === 'express' && (
                <input aria-label="Postcode" placeholder="Postcode" className={input} value={address.postcode} onChange={(e) => setAddress({ ...address, postcode: e.target.value })} />
              )}
            </div>
            {mode === 'express' && <p className="mt-2 text-xs text-stone-500">Express checkout uses your saved demo address and skips the address and review steps.</p>}
          </Section>

          {mode === 'standard' && (
            <Section title="2. Shipping address">
              <div className="grid gap-3 sm:grid-cols-2">
                <input aria-label="Address" placeholder="Street address" className={`${input} sm:col-span-2`} value={address.line1} onChange={(e) => setAddress({ ...address, line1: e.target.value })} />
                <input aria-label="City" placeholder="City" className={input} value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
                <input aria-label="Postcode" placeholder="Postcode" className={input} value={address.postcode} onChange={(e) => setAddress({ ...address, postcode: e.target.value })} />
              </div>
              <CheckoutAddressValidationHint caps={caps} field="Address" />
            </Section>
          )}

          <Section title={mode === 'express' ? 'Shipping' : '3. Shipping method'}>
            <div className="space-y-2 text-sm">
              <Radio name="ship" checked={shippingMethod === 'standard'} onChange={() => setShippingMethod('standard')}>
                Standard shipping — free over $75, otherwise $5.90
                {delivery && <span className="block text-xs text-sky-700">Arrives {delivery.standard.label}</span>}
              </Radio>
              {caps.expressShipping ? (
                <Radio testId="express-shipping-option" name="ship" checked={shippingMethod === 'express'} onChange={() => setShippingMethod('express')}>
                  Express shipping (1–2 business days) — $14.90
                  {delivery?.express && <span className="block text-xs text-sky-700">Arrives {delivery.express.label}</span>}
                </Radio>
              ) : (
                <p data-testid="express-shipping-unavailable" className="rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500">
                  Express shipping is currently unavailable.
                </p>
              )}
              <CheckoutShippingExtras caps={caps} shippingMethod={shipDemo} setShippingMethod={setShipDemo} />
              {quote.shippingError && <Alert>{quote.shippingError}</Alert>}
            </div>
          </Section>

          <Section title={mode === 'express' ? 'Payment' : '4. Payment'}>
            <div className="space-y-2 text-sm">
              <Radio name="pay" checked={paymentMethod === 'demo_card'} onChange={() => setPaymentMethod('demo_card')}>
                Demo card •••• 4242 <span className="text-xs text-stone-500">(synthetic — no card details are collected)</span>
              </Radio>
              {caps.walletPayments ? (
                <Radio testId="wallet-option" name="pay" checked={paymentMethod === 'demo_wallet'} onChange={() => setPaymentMethod('demo_wallet')}>
                  Demo wallet <span className="text-xs text-stone-500">(simulated wallet payment)</span>
                </Radio>
              ) : (
                <p data-testid="wallet-unavailable" className="rounded-lg bg-stone-50 px-3 py-2 text-xs text-stone-500">Wallet payments are not available.</p>
              )}
              <CheckoutPaymentExtras
                caps={caps}
                quoteTotalCents={quote.totalCents}
                btnClass="btn-primary"
                installment={installment}
                setInstallment={setInstallment}
                redeemPoints={redeemPoints}
                setRedeemPoints={setRedeemPoints}
                trustDevice={trustDevice}
                onTrustDevice={setTrustDevice}
              />
              <label className="mt-3 flex items-center gap-2 text-xs text-stone-600">
                Demo payment outcome:
                <select data-testid="payment-outcome" value={outcome} onChange={(e) => setOutcome(e.target.value as 'approve' | 'decline')} className="rounded border border-stone-200 px-2 py-1">
                  <option value="approve">Approve</option>
                  <option value="decline">Simulate decline</option>
                </select>
              </label>
            </div>
          </Section>

          {caps.couponCodes && (
            <Section title="Coupon">
              <div data-testid="coupon-form" className="flex gap-2">
                <input aria-label="Coupon code" placeholder="Try DEMO10 or SHIPFREE" className={input} value={couponInput} onChange={(e) => setCouponInput(e.target.value)} />
                <button type="button" className="btn-secondary shrink-0" onClick={() => setCoupon(couponInput.trim() || null)}>
                  Apply
                </button>
              </div>
              {quote.couponError && <Alert>{quote.couponError}</Alert>}
            </Section>
          )}

          {decline && (
            <div data-testid="payment-declined" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
              <p className="font-semibold">{decline.error}</p>
              <p className="mt-1">{decline.hint}</p>
              {decline.retryable ? (
                <button type="button" data-testid="retry-payment" disabled={busy} onClick={() => submit({ retry: true })} className="btn-primary mt-3 disabled:opacity-50">
                  {busy ? 'Retrying…' : 'Retry payment'}
                </button>
              ) : (
                <Link href="/cart" className="btn-secondary mt-3 inline-flex">
                  Return to cart
                </Link>
              )}
            </div>
          )}

          {error && <Alert>{error}</Alert>}

          {!locked && !decline?.retryable && (
            <button
              type="button"
              data-testid="place-order"
              onClick={() => submit()}
              disabled={busy}
              className={checkoutPrimaryButtonClass(caps, 'btn-primary w-full disabled:opacity-50 sm:w-auto')}
            >
              {busy ? 'Processing…' : mode === 'express' ? '⚡ Pay now' : 'Place order'}
            </button>
          )}
        </div>
        {summary}
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="glass-panel space-y-3 p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-500">{title}</h2>
      {children}
    </section>
  )
}

function Radio({ name, checked, onChange, children, testId }: { name: string; checked: boolean; onChange: () => void; children: React.ReactNode; testId?: string }) {
  return (
    <label data-testid={testId} className={`flex cursor-pointer gap-3 rounded-lg border px-3 py-2 ${checked ? 'border-sky-300 bg-sky-50' : 'border-stone-200'}`}>
      <input type="radio" name={name} checked={checked} onChange={onChange} className="mt-1" />
      <span>{children}</span>
    </label>
  )
}

function Row({ label, value, bold, green, testId }: { label: string; value: string; bold?: boolean; green?: boolean; testId?: string }) {
  return (
    <div data-testid={testId} className={`flex justify-between ${bold ? 'pt-1 text-base font-bold text-stone-900' : green ? 'text-emerald-700' : 'text-stone-600'}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  )
}

function Alert({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">{children}</p>
}
