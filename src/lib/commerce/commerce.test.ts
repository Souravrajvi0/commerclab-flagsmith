import { describe, expect, it } from 'vitest'
import { buildQuote, groupCartLines, toPricingCaps, type PricingCaps } from './pricing'
import type { Capabilities } from '@/lib/flags/capabilities'
import { basicSearch, editDistance, smartSearch } from './search'
import { estimateDelivery } from './delivery'
import { CAPABILITIES, flagNamesForProfile, resolveCapabilities } from '@/lib/flags/capabilities'

const OFF: PricingCaps = {
  discountEngine: false,
  discountPercentage: false,
  couponCodes: false,
  expressShipping: false,
  loyaltyRewards: false,
}
const ON: PricingCaps = {
  discountEngine: true,
  discountPercentage: false,
  couponCodes: true,
  expressShipping: true,
  loyaltyRewards: true,
}
const lines = [
  { productId: 'p1', name: 'A', quantity: 2, priceCents: 2000, discountPct: 15 },
  { productId: 'p2', name: 'B', quantity: 1, priceCents: 1000, discountPct: 0 },
]

describe('buildQuote', () => {
  it('charges list price when discount_engine is off', () => {
    const q = buildQuote({ lines, caps: OFF })
    expect(q.subtotalCents).toBe(5000)
    expect(q.productDiscountCents).toBe(0)
    expect(q.shippingCents).toBe(590)
    expect(q.totalCents).toBe(5590)
    expect(q.loyaltyPoints).toBe(0)
  })

  it('applies product discounts when discount_engine is on', () => {
    const q = buildQuote({ lines, caps: ON })
    expect(q.productDiscountCents).toBe(600)
    expect(q.subtotalCents).toBe(4400)
    expect(q.loyaltyPoints).toBe(44)
  })

  it('rejects coupons when coupon_codes is off', () => {
    const q = buildQuote({ lines, caps: OFF, coupon: 'DEMO10' })
    expect(q.coupon).toBeNull()
    expect(q.couponError).toMatch(/not available/)
  })

  it('applies DEMO10 and SHIPFREE when coupon_codes is on', () => {
    expect(buildQuote({ lines, caps: ON, coupon: 'demo10' }).couponDiscountCents).toBe(440)
    expect(buildQuote({ lines, caps: ON, coupon: 'SHIPFREE' }).shippingCents).toBe(0)
    expect(buildQuote({ lines, caps: ON, coupon: 'NOPE' }).couponError).toMatch(/not a valid/)
  })

  it('falls back to standard shipping when express_shipping is off', () => {
    const q = buildQuote({ lines, caps: OFF, shippingMethod: 'express' })
    expect(q.shippingMethod).toBe('standard')
    expect(q.shippingError).toMatch(/unavailable/)
    expect(buildQuote({ lines, caps: ON, shippingMethod: 'express' }).shippingCents).toBe(1490)
  })

  it('gives free standard shipping over the threshold', () => {
    const big = [{ productId: 'x', name: 'X', quantity: 1, priceCents: 9000, discountPct: 0 }]
    expect(buildQuote({ lines: big, caps: OFF }).shippingCents).toBe(0)
  })

  it('uses discount_percentage fallback when discount_engine is off', () => {
    const q = buildQuote({
      lines,
      caps: { ...OFF, discountPercentage: true },
    })
    expect(q.productDiscountCents).toBe(200)
    expect(q.discountDriver).toBe('discount_percentage')
  })

  it('maps shipping_threshold flag value into pricing caps', () => {
    const base = resolveCapabilities('enterprise', {})
    const caps = { ...base, discountEngine: false, discountPercentage: false } as Capabilities
    const priced = toPricingCaps(caps, { shipping_threshold: '50' })
    const q = buildQuote({
      lines: [{ productId: 'x', name: 'X', quantity: 1, priceCents: 5100, discountPct: 0 }],
      caps: priced,
    })
    expect(q.shippingCents).toBe(0)
  })

  it('groups duplicate cart rows', () => {
    const g = groupCartLines([lines[1], { ...lines[1] }])
    expect(g).toHaveLength(1)
    expect(g[0].quantity).toBe(2)
  })
})

describe('search', () => {
  const rows = [
    { name: 'Aurora Phone', brand: 'Northline', category: 'Electronics', description: 'Demo phone', tags: 'Electronics,demo', rating: 4.1 },
    { name: 'Linen Jacket', brand: 'Westfold', category: 'Fashion', description: 'Light jacket', tags: 'Fashion,demo', rating: 4.8 },
  ]
  it('basic search only matches name/brand substrings', () => {
    expect(basicSearch(rows, 'electronics')).toHaveLength(0)
    expect(basicSearch(rows, 'aurora')).toHaveLength(1)
  })
  it('smart search matches category and tolerates typos', () => {
    expect(smartSearch(rows, 'electronics').map((h) => h.product.name)).toEqual(['Aurora Phone'])
    expect(smartSearch(rows, 'jakcet').map((h) => h.product.name)).toEqual(['Linen Jacket'])
    expect(smartSearch(rows, 'phone westfold')).toHaveLength(0)
  })
  it('edit distance', () => {
    expect(editDistance('jacket', 'jakcet')).toBe(2)
    expect(editDistance('phone', 'phone')).toBe(0)
  })
})

describe('delivery estimates', () => {
  it('skips weekends', () => {
    const fri = new Date(Date.UTC(2026, 10, 27)) // Friday
    expect(estimateDelivery('express', fri).earliest).toBe('2026-11-30') // Monday
    expect(estimateDelivery('standard', fri).latest).toBe('2026-12-04')
  })
})

describe('capabilities', () => {
  it('store profile keeps legacy constants and names', () => {
    const caps = resolveCapabilities('store', { flash_sale_mode: true })
    expect(caps.flashSales).toBe(true)
    expect(caps.realTimeStock).toBe(true)
    expect(caps.walletPayments).toBe(false)
  })
  it('enterprise profile reads only effective flag states and defaults to off', () => {
    const caps = resolveCapabilities('enterprise', { express_checkout: true })
    expect(caps.expressCheckout).toBe(true)
    expect(caps.realTimeStock).toBe(false)
    expect(Object.values(resolveCapabilities('enterprise', {})).every((v) => v === false)).toBe(true)
  })
  it('enterprise profile references storefront capability flags', () => {
    const names = flagNamesForProfile('enterprise')
    expect(names.length).toBeGreaterThanOrEqual(19)
    expect(new Set(names).size).toBe(names.length)
    expect(Object.keys(CAPABILITIES).length).toBeGreaterThanOrEqual(60)
  })
})
