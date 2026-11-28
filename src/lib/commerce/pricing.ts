/** Pure, server-authoritative pricing for the simulated checkout. All amounts in cents. */

import type { Capabilities } from '@/lib/flags/capabilities'

export const STANDARD_SHIPPING_CENTS = 590
export const EXPRESS_SHIPPING_CENTS = 1490
export const FREE_SHIPPING_THRESHOLD_CENTS = 7500
export const POINTS_PER_DOLLAR = 1
export const DISCOUNT_PERCENTAGE_FALLBACK_PCT = 5

export type ShippingMethod = 'standard' | 'express'

export type PricingCaps = {
  discountEngine: boolean
  discountPercentage: boolean
  couponCodes: boolean
  expressShipping: boolean
  loyaltyRewards: boolean
  freeShippingThresholdCents?: number
  discountDriver?: 'discount_engine' | 'discount_percentage' | 'none'
}

export type CouponDef =
  | { code: string; kind: 'percent'; pct: number; label: string }
  | { code: string; kind: 'free_shipping'; label: string }

/** Synthetic demo coupons. */
export const COUPONS: Record<string, CouponDef> = {
  DEMO10: { code: 'DEMO10', kind: 'percent', pct: 10, label: '10% off your order (demo coupon)' },
  SHIPFREE: { code: 'SHIPFREE', kind: 'free_shipping', label: 'Free standard shipping (demo coupon)' },
}

export type PricingInputLine = {
  productId: string
  name: string
  quantity: number
  priceCents: number
  discountPct: number | null
}

export type QuoteLine = PricingInputLine & {
  lineListCents: number
  lineDiscountCents: number
  lineCents: number
}

export function toPricingCaps(
  caps: Capabilities,
  values?: Record<string, string | number | boolean | null>,
): PricingCaps {
  const thresholdRaw = values?.shipping_threshold ?? values?.shipping_free_threshold
  let freeShippingThresholdCents: number | undefined
  if (thresholdRaw != null && `${thresholdRaw}`.trim() !== '') {
    const dollars = Number(thresholdRaw)
    if (!Number.isNaN(dollars) && dollars > 0) freeShippingThresholdCents = Math.round(dollars * 100)
  }
  return {
    discountEngine: caps.discountEngine,
    discountPercentage: caps.discountPercentage,
    couponCodes: caps.couponCodes,
    expressShipping: caps.expressShipping,
    loyaltyRewards: caps.loyaltyRewards,
    freeShippingThresholdCents,
  }
}

export type Quote = {
  discountDriver?: 'discount_engine' | 'discount_percentage'
  lines: QuoteLine[]
  itemCount: number
  subtotalListCents: number
  productDiscountCents: number
  subtotalCents: number
  coupon: CouponDef | null
  couponDiscountCents: number
  couponError: string | null
  requestedShippingMethod: ShippingMethod
  shippingMethod: ShippingMethod
  shippingError: string | null
  shippingCents: number
  totalCents: number
  loyaltyPoints: number
}

export function buildQuote(input: {
  lines: PricingInputLine[]
  caps: PricingCaps
  shippingMethod?: ShippingMethod
  coupon?: string | null
}): Quote {
  const { caps } = input
  let discountDriver: PricingCaps['discountDriver'] = 'none'
  const lines: QuoteLine[] = input.lines.map((l) => {
    const lineListCents = l.priceCents * l.quantity
    let pct = 0
    if (caps.discountEngine && l.discountPct && l.discountPct > 0) {
      pct = l.discountPct
      discountDriver = 'discount_engine'
    } else if (caps.discountPercentage && l.discountPct && l.discountPct > 0) {
      pct = DISCOUNT_PERCENTAGE_FALLBACK_PCT
      discountDriver = 'discount_percentage'
    }
    const lineDiscountCents = Math.round((lineListCents * pct) / 100)
    return { ...l, lineListCents, lineDiscountCents, lineCents: lineListCents - lineDiscountCents }
  })
  const subtotalListCents = sum(lines.map((l) => l.lineListCents))
  const productDiscountCents = sum(lines.map((l) => l.lineDiscountCents))
  const subtotalCents = subtotalListCents - productDiscountCents

  // coupon
  let coupon: CouponDef | null = null
  let couponError: string | null = null
  const code = (input.coupon || '').trim().toUpperCase()
  if (code) {
    if (!caps.couponCodes) couponError = 'Coupon codes are not available right now.'
    else if (!COUPONS[code]) couponError = `"${code}" is not a valid coupon.`
    else coupon = COUPONS[code]
  }
  const couponDiscountCents = coupon?.kind === 'percent' ? Math.round((subtotalCents * coupon.pct) / 100) : 0

  // shipping
  const requested: ShippingMethod = input.shippingMethod === 'express' ? 'express' : 'standard'
  let shippingMethod: ShippingMethod = requested
  let shippingError: string | null = null
  if (requested === 'express' && !caps.expressShipping) {
    shippingMethod = 'standard'
    shippingError = 'Express shipping is currently unavailable.'
  }
  const merchandise = subtotalCents - couponDiscountCents
  const freeThreshold = caps.freeShippingThresholdCents ?? FREE_SHIPPING_THRESHOLD_CENTS
  let shippingCents =
    shippingMethod === 'express'
      ? EXPRESS_SHIPPING_CENTS
      : merchandise >= freeThreshold || coupon?.kind === 'free_shipping'
        ? 0
        : STANDARD_SHIPPING_CENTS
  if (lines.length === 0) shippingCents = 0

  const totalCents = Math.max(0, merchandise + shippingCents)
  const loyaltyPoints = caps.loyaltyRewards ? Math.floor(merchandise / 100) * POINTS_PER_DOLLAR : 0

  return {
    ...(discountDriver !== 'none' ? { discountDriver } : {}),
    lines,
    itemCount: sum(lines.map((l) => l.quantity)),
    subtotalListCents,
    productDiscountCents,
    subtotalCents,
    coupon,
    couponDiscountCents,
    couponError,
    requestedShippingMethod: requested,
    shippingMethod,
    shippingError,
    shippingCents,
    totalCents,
    loyaltyPoints,
  }
}

/** Collapse duplicate cart rows (the cart stores one row per "add to cart" click). */
export function groupCartLines(lines: PricingInputLine[]): PricingInputLine[] {
  const map = new Map<string, PricingInputLine>()
  for (const l of lines) {
    const cur = map.get(l.productId)
    if (cur) cur.quantity += l.quantity
    else map.set(l.productId, { ...l })
  }
  return [...map.values()]
}

function sum(xs: number[]) {
  return xs.reduce((a, b) => a + b, 0)
}

export function formatCents(c: number) {
  return `$${(c / 100).toFixed(2)}`
}
