/**
 * Storefront capabilities and the CommerceLab Enterprise Flagsmith flag that controls each one.
 *
 * A boolean means the capability is always on or off in this demo (not backed by a flag).
 * The storefront reads effective state from Flagsmith (SDK / flags API); native prerequisites
 * are enforced by Flagsmith, not re-implemented here.
 *
 * Keep in sync with commercelab-enterprise/manifests/storefront-integrations.json.
 */

type CapabilityDef = {
  flag: string | boolean
  /** Human description used in docs / debug output. */
  behaviour: string
}

export const CAPABILITIES = {
  homepageHeadline: { flag: 'homepage_headline', behaviour: 'Homepage hero headline from flag value' },
  flashSales: { flag: 'flash_sales', behaviour: 'Flash-sale banner + discounted product strip on the homepage' },
  discountEngine: { flag: 'discount_engine', behaviour: 'Product sale discounts applied to cart/checkout totals' },
  salePriceDisplay: { flag: 'discount_engine', behaviour: 'Sale prices shown on product cards/pages' },
  couponCodes: { flag: 'coupon_codes', behaviour: 'Coupon field at checkout with server-side mock codes' },
  newCheckout: { flag: 'new_checkout', behaviour: 'Multi-step modern checkout instead of one-button legacy checkout' },
  expressCheckout: { flag: 'express_checkout', behaviour: 'Reduced-step express checkout path' },
  walletPayments: { flag: 'wallet_payments', behaviour: 'Simulated wallet payment option' },
  paymentRetry: { flag: 'payment_retry', behaviour: 'Retry after a simulated payment decline' },
  realTimeStock: { flag: 'real_time_stock', behaviour: 'Live stock counts on product pages/cards' },
  lowStockAlerts: { flag: 'low_stock_alerts', behaviour: '"Only N left" alerts for low-stock products' },
  deliveryEstimates: { flag: 'delivery_estimates', behaviour: 'Estimated delivery date ranges' },
  expressShipping: { flag: 'express_shipping', behaviour: 'Express shipping option at checkout' },
  loyaltyRewards: { flag: 'loyalty_rewards', behaviour: 'Reward points earned at checkout' },
  premiumSupport: { flag: 'premium_support', behaviour: 'Premium support panel' },
  recommendationsV2: { flag: 'recommendations_v2', behaviour: 'Recommended product sections' },
  smartSearch: { flag: 'smart_search', behaviour: 'Ranked, typo-tolerant catalog search' },
  productCardRedesign: { flag: 'product_card_redesign', behaviour: 'Alternative product card layout' },
  categoryNavigationV2: { flag: 'category_navigation_v2', behaviour: 'Category tiles with counts on the Shop page' },
  checkoutProgressIndicator: { flag: 'checkout_progress_indicator', behaviour: 'Step progress indicator in checkout' },
} as const satisfies Record<string, CapabilityDef>

export type CapabilityId = keyof typeof CAPABILITIES
export type Capabilities = Record<CapabilityId, boolean>

export const CAPABILITY_IDS = Object.keys(CAPABILITIES) as CapabilityId[]

/** @deprecated Store profile removed; Enterprise is the only wiring. */
export type FlagProfile = 'enterprise'

export function capabilityFlag(cap: CapabilityId): string | null {
  const target = CAPABILITIES[cap].flag
  return typeof target === 'string' ? target : null
}

/**
 * Resolve capabilities from effective flag states. Missing flags resolve to `false`
 * (conservative: a Flagsmith outage never switches restricted demo capabilities on).
 */
export function resolveCapabilities(enabled: Record<string, boolean>): Capabilities {
  const out = {} as Capabilities
  for (const id of CAPABILITY_IDS) {
    const target = CAPABILITIES[id].flag
    out[id] = typeof target === 'boolean' ? target : Boolean(enabled[target])
  }
  return out
}

/** All flag names the storefront reads (for SDK requests / discovery). */
export function storefrontFlagNames(): string[] {
  const names = new Set<string>()
  for (const id of CAPABILITY_IDS) {
    const f = capabilityFlag(id)
    if (f) names.add(f)
  }
  return [...names]
}

/** @deprecated Use storefrontFlagNames(). */
export function flagNamesForProfile(..._args: []): string[] {
  void _args
  return storefrontFlagNames()
}