/**
 * Storefront capabilities and the Flagsmith flag that controls each one, per flag profile.
 *
 * - `store` profile: the original "CommerceLab Store" project (legacy flag names). A boolean
 *   means "constant in this profile" — used to keep pre-existing storefront behaviour unchanged.
 * - `enterprise` profile: the "CommerceLab Enterprise" project (80-feature dataset).
 *
 * The storefront only ever reads the *effective* state served by Flagsmith (SDK / flags API),
 * so native prerequisites are enforced by Flagsmith, not re-implemented here. For example
 * `expressShipping` reads `express_shipping` only; if `logistics_integration` is off, Flagsmith
 * serves `express_shipping` as disabled and the option disappears.
 *
 * Keep in sync with commercelab-enterprise/manifests/storefront-integrations.json.
 */

export type FlagProfile = 'store' | 'enterprise'

type CapabilityDef = {
  enterprise: string
  store: string | boolean
  /** Human description used in docs / debug output. */
  behaviour: string
}

export const CAPABILITIES = {
  homepageHeadline: { enterprise: 'homepage_headline', store: 'homepage_headline', behaviour: 'Homepage hero headline from flag value' },
  flashSales: { enterprise: 'flash_sales', store: 'flash_sale_mode', behaviour: 'Flash-sale banner + discounted product strip on the homepage' },
  discountEngine: { enterprise: 'discount_engine', store: false, behaviour: 'Product sale discounts applied to cart/checkout totals' },
  salePriceDisplay: { enterprise: 'discount_engine', store: true, behaviour: 'Sale prices shown on product cards/pages' },
  couponCodes: { enterprise: 'coupon_codes', store: false, behaviour: 'Coupon field at checkout with server-side mock codes' },
  newCheckout: { enterprise: 'new_checkout', store: 'new_checkout', behaviour: 'Multi-step modern checkout instead of one-button legacy checkout' },
  expressCheckout: { enterprise: 'express_checkout', store: 'express_checkout', behaviour: 'Reduced-step express checkout path' },
  walletPayments: { enterprise: 'wallet_payments', store: false, behaviour: 'Simulated wallet payment option' },
  paymentRetry: { enterprise: 'payment_retry', store: false, behaviour: 'Retry after a simulated payment decline' },
  realTimeStock: { enterprise: 'real_time_stock', store: true, behaviour: 'Live stock counts on product pages/cards' },
  lowStockAlerts: { enterprise: 'low_stock_alerts', store: true, behaviour: '"Only N left" alerts for low-stock products' },
  deliveryEstimates: { enterprise: 'delivery_estimates', store: false, behaviour: 'Estimated delivery date ranges' },
  expressShipping: { enterprise: 'express_shipping', store: false, behaviour: 'Express shipping option at checkout' },
  loyaltyRewards: { enterprise: 'loyalty_rewards', store: false, behaviour: 'Reward points earned at checkout' },
  premiumSupport: { enterprise: 'premium_support', store: false, behaviour: 'Premium support panel' },
  recommendationsV2: { enterprise: 'recommendations_v2', store: 'recommendations_v2', behaviour: 'Recommended product sections' },
  smartSearch: { enterprise: 'smart_search', store: false, behaviour: 'Ranked, typo-tolerant catalog search' },
  productCardRedesign: { enterprise: 'product_card_redesign', store: false, behaviour: 'Alternative product card layout' },
  categoryNavigationV2: { enterprise: 'category_navigation_v2', store: false, behaviour: 'Category tiles with counts on the Shop page' },
  checkoutProgressIndicator: { enterprise: 'checkout_progress_indicator', store: false, behaviour: 'Step progress indicator in checkout' },
} as const satisfies Record<string, CapabilityDef>

export type CapabilityId = keyof typeof CAPABILITIES
export type Capabilities = Record<CapabilityId, boolean>

export const CAPABILITY_IDS = Object.keys(CAPABILITIES) as CapabilityId[]

export function parseFlagProfile(raw: string | undefined | null): FlagProfile {
  return raw?.trim().toLowerCase() === 'enterprise' ? 'enterprise' : 'store'
}

/** Flag name controlling a capability in a profile, or null when it is a constant. */
export function capabilityFlag(profile: FlagProfile, cap: CapabilityId): string | null {
  const target = CAPABILITIES[cap][profile]
  return typeof target === 'string' ? target : null
}

/**
 * Resolve capabilities from effective flag states. Missing flags resolve to `false`
 * (conservative: a Flagsmith outage never switches restricted demo capabilities on).
 */
export function resolveCapabilities(profile: FlagProfile, enabled: Record<string, boolean>): Capabilities {
  const out = {} as Capabilities
  for (const id of CAPABILITY_IDS) {
    const target = CAPABILITIES[id][profile]
    out[id] = typeof target === 'boolean' ? target : Boolean(enabled[target])
  }
  return out
}

/** All flag names the storefront reads in a profile (for SDK requests / discovery). */
export function flagNamesForProfile(profile: FlagProfile): string[] {
  const names = new Set<string>()
  for (const id of CAPABILITY_IDS) {
    const f = capabilityFlag(profile, id)
    if (f) names.add(f)
  }
  return [...names]
}
