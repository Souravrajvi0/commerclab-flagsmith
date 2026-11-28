import { randomUUID } from 'crypto'
import { z } from 'zod'
import { db } from '@/lib/db/client'
import { orderDetails, orders } from '@/lib/db/schema'
import { clearCart } from '@/lib/checkout/cart'
import { cartPricingLines, cartStockIssues } from '@/lib/commerce/catalog'
import { estimateDelivery } from '@/lib/commerce/delivery'
import { buildQuote, toPricingCaps, type Quote } from '@/lib/commerce/pricing'
import type { Capabilities } from '@/lib/flags/capabilities'

/**
 * Simulated Enterprise checkout. Every capability decision is made here on the server from
 * effective flag evaluation — the client UI only mirrors it. No real payment is processed and
 * no card data is collected.
 */

const text = (max: number) => z.string().trim().max(max)
const email = z.string().trim().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Enter a valid email address')

export const CheckoutRequest = z.object({
  mode: z.enum(['legacy', 'standard', 'express']).default('standard'),
  contact: z.object({ name: text(120).optional(), email: email.optional() }).default({}),
  address: z
    .object({ line1: text(200).optional(), city: text(100).optional(), postcode: text(20).optional(), country: text(60).optional() })
    .default({}),
  shippingMethod: z.enum(['standard', 'express']).default('standard'),
  paymentMethod: z.enum(['demo_card', 'demo_wallet']).default('demo_card'),
  coupon: text(40).optional().nullable(),
  simulateDecline: z.boolean().default(false),
  attempt: z.number().int().min(1).max(10).default(1),
})
export type CheckoutRequest = z.infer<typeof CheckoutRequest>

export const QuoteRequest = z.object({
  shippingMethod: z.enum(['standard', 'express']).default('standard'),
  coupon: text(40).optional().nullable(),
})

/** Full effective capabilities for checkout UI (includes group-one surfaces). */
export function checkoutCapabilities(caps: Capabilities): Capabilities {
  return caps
}

export function quoteForCart(
  cartId: string,
  caps: Capabilities,
  shippingMethod: 'standard' | 'express',
  coupon?: string | null,
  values?: Record<string, string | number | boolean | null>,
) {
  const quote = buildQuote({
    lines: cartPricingLines(cartId),
    caps: toPricingCaps(caps, values),
    shippingMethod,
    coupon,
  })
  const delivery = caps.deliveryEstimates
    ? {
        standard: estimateDelivery('standard'),
        express: caps.expressShipping ? estimateDelivery('express') : null,
      }
    : null
  return { quote, delivery }
}

type Result = { status: number; body: Record<string, unknown> }

const fail = (status: number, error: string, extra: Record<string, unknown> = {}): Result => ({
  status,
  body: { success: false, error, ...extra },
})

export function runEnterpriseCheckout(
  cartId: string,
  input: CheckoutRequest,
  caps: Capabilities,
  values?: Record<string, string | number | boolean | null>,
): Result {
  const modernCheckout = caps.newCheckout && !caps.legacyCheckoutPath
  const mode = modernCheckout ? input.mode : 'legacy'
  if (mode === 'express' && !caps.expressCheckout) {
    return fail(422, 'Express checkout is not available right now. Please use the standard checkout.', { capability: 'express_checkout' })
  }
  if (mode === 'standard') {
    const { name, email: em } = input.contact
    const { line1, city, postcode } = input.address
    if (!name || !em || !line1 || !city || !postcode) {
      return fail(400, 'Please complete your contact details and shipping address.')
    }
  }
  if (mode === 'express' && (!input.contact.email || !input.address.postcode)) {
    return fail(400, 'Express checkout needs an email address and postcode.')
  }

  const shippingMethod = mode === 'legacy' ? 'standard' : input.shippingMethod
  if (shippingMethod === 'express' && !caps.expressShipping) {
    return fail(422, 'Express shipping is currently unavailable. Choose standard shipping.', { capability: 'express_shipping' })
  }
  const paymentMethod = mode === 'legacy' ? 'demo_card' : input.paymentMethod
  if (paymentMethod === 'demo_wallet' && !caps.walletPayments) {
    return fail(422, 'Wallet payments are not available right now. Use the demo card.', { capability: 'wallet_payments' })
  }
  const coupon = mode === 'legacy' ? null : input.coupon || null
  const { quote, delivery } = quoteForCart(cartId, caps, shippingMethod, coupon, values)
  if (quote.lines.length === 0) return fail(400, 'Your cart is empty.')
  if (quote.couponError) return fail(422, quote.couponError, { capability: 'coupon_codes' })

  if (caps.stockAwareCheckout) {
    const issues = cartStockIssues(cartId)
    if (issues.length > 0) {
      const names = issues.map((i) => `${i.name} (asked ${i.quantity}, ${i.stock} left)`).join('; ')
      return fail(422, `Stock-aware checkout blocked: ${names}`, { capability: 'stock_aware_checkout', stockIssues: issues })
    }
  }

  // Simulated payment outcome. Cart is retained on decline.
  if (input.simulateDecline && mode !== 'legacy') {
    const fraudNote = caps.fraudDetection ? ' Fraud screening flagged this attempt (fraud_detection).' : ''
    return fail(402, `The demo payment was declined (simulated).${fraudNote}`, {
      declined: true,
      retryable: caps.paymentRetry,
      attempt: input.attempt,
      hint: caps.paymentRetry
        ? 'Payment retry is available — your cart and details are kept.'
        : 'Payment retry is unavailable. Return to your cart and start checkout again.',
      fraudDetection: caps.fraudDetection,
    })
  }

  const orderId = `ord-${randomUUID().slice(0, 8)}`
  const createdAt = new Date().toISOString()
  db.insert(orders)
    .values({
      id: orderId,
      cartId,
      identityId: 'storefront-guest',
      totalCents: quote.totalCents,
      status: 'placed',
      pipeline: `enterprise-${mode}`,
      createdAt,
    })
    .run()
  const details = {
    mode,
    shippingMethod: quote.shippingMethod,
    paymentMethod,
    paymentAttempts: input.attempt,
    quote: summariseQuote(quote),
    delivery: delivery ? (quote.shippingMethod === 'express' ? delivery.express : delivery.standard) : null,
    capabilities: checkoutCapabilities(caps),
    simulated: true,
  }
  db.insert(orderDetails).values({ orderId, details: JSON.stringify(details), createdAt }).run()
  clearCart(cartId)
  return { status: 200, body: { success: true, orderId, pipeline: `enterprise-${mode}`, totalCents: quote.totalCents, ...details } }
}

function summariseQuote(q: Quote) {
  return {
    subtotalListCents: q.subtotalListCents,
    productDiscountCents: q.productDiscountCents,
    couponCode: q.coupon?.code ?? null,
    couponDiscountCents: q.couponDiscountCents,
    shippingCents: q.shippingCents,
    totalCents: q.totalCents,
    loyaltyPoints: q.loyaltyPoints,
    itemCount: q.itemCount,
  }
}
