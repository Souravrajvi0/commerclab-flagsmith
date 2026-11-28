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
  // Group-one enterprise demo surfaces (store profile: always off)
  seasonalTheme: { enterprise: 'seasonal_theme', store: false, behaviour: 'Seasonal sitewide colour theme' },
  shippingBanner: { enterprise: 'shipping_banner', store: false, behaviour: 'Promotional shipping banner' },
  securityNotice: { enterprise: 'security_notice', store: false, behaviour: 'Security notice banner' },
  promotionEngine: { enterprise: 'promotion_engine', store: false, behaviour: 'Promotion engine status chip' },
  campaignManagement: { enterprise: 'campaign_management', store: false, behaviour: 'Campaign management status chip' },
  checkoutButtonRedesign: { enterprise: 'checkout_button_redesign', store: false, behaviour: 'Checkout CTA restyle' },
  paymentReceiptRedesign: { enterprise: 'payment_receipt_redesign', store: false, behaviour: 'Receipt confirmation restyle' },
  privacyCenterRedesign: { enterprise: 'privacy_center_redesign', store: false, behaviour: 'Privacy center page styling' },
  customerDashboardRedesign: { enterprise: 'customer_dashboard_redesign', store: false, behaviour: 'Customer dashboard styling' },
  customerHelpWidget: { enterprise: 'customer_help_widget', store: false, behaviour: 'Floating customer help widget' },
  paymentHelpCenter: { enterprise: 'payment_help_center', store: false, behaviour: 'Payment help articles' },
  deliveryHelpCenter: { enterprise: 'delivery_help_center', store: false, behaviour: 'Delivery help articles' },
  checkoutAddressValidation: { enterprise: 'checkout_address_validation', store: false, behaviour: 'Inline address validation hints' },
  checkoutOrderSummary: { enterprise: 'checkout_order_summary', store: false, behaviour: 'Itemised checkout summary block' },
  checkoutRecovery: { enterprise: 'checkout_recovery', store: false, behaviour: 'Abandoned checkout recovery banner' },
  guestCheckout: { enterprise: 'guest_checkout', store: false, behaviour: 'Guest vs sign-in checkout choice' },
  oneClickPurchase: { enterprise: 'one_click_purchase', store: false, behaviour: 'Buy now on product detail' },
  oneClickPayment: { enterprise: 'one_click_payment', store: false, behaviour: 'One-click pay shortcut' },
  savedPaymentMethods: { enterprise: 'saved_payment_methods', store: false, behaviour: 'Saved payment method picker' },
  installmentPayments: { enterprise: 'installment_payments', store: false, behaviour: 'Installment plan selector' },
  instantRefunds: { enterprise: 'instant_refunds', store: false, behaviour: 'Instant refund link on confirmation' },
  personalizedOffers: { enterprise: 'personalized_offers', store: false, behaviour: 'Personalised offers carousel' },
  dynamicCheckoutDiscounts: { enterprise: 'dynamic_checkout_discounts', store: false, behaviour: 'Surprise checkout discount line' },
  cartAbandonmentCampaigns: { enterprise: 'cart_abandonment_campaigns', store: false, behaviour: 'Cart abandonment prompt' },
  personalizedDashboard: { enterprise: 'personalized_dashboard', store: false, behaviour: 'Personalised dashboard widgets' },
  customerWallet: { enterprise: 'customer_wallet', store: false, behaviour: 'Store credit wallet chip' },
  vipCheckout: { enterprise: 'vip_checkout', store: false, behaviour: 'VIP checkout lane styling' },
  rewardRedemption: { enterprise: 'reward_redemption', store: false, behaviour: 'Redeem points at checkout' },
  orderTracking: { enterprise: 'order_tracking', store: false, behaviour: 'Order tracking page link' },
  sameDayDelivery: { enterprise: 'same_day_delivery', store: false, behaviour: 'Same-day delivery option' },
  scheduledDelivery: { enterprise: 'scheduled_delivery', store: false, behaviour: 'Scheduled delivery slot picker' },
  smartShippingQuotes: { enterprise: 'smart_shipping_quotes', store: false, behaviour: 'Carrier-quoted shipping label' },
  backorderManagement: { enterprise: 'backorder_management', store: false, behaviour: 'Backorder notify CTA' },
  multiWarehouseStock: { enterprise: 'multi_warehouse_stock', store: false, behaviour: 'Warehouse availability label' },
  promotedProducts: { enterprise: 'promoted_products', store: false, behaviour: 'Sponsored product row' },
  contextualProductDiscovery: { enterprise: 'contextual_product_discovery', store: false, behaviour: 'Context discovery feed' },
  inventoryBadges: { enterprise: 'inventory_badges', store: false, behaviour: 'New/popular badges on cards' },
  personalizedSearch: { enterprise: 'personalized_search', store: false, behaviour: 'Personalised search label' },
  twoFactorAuthentication: { enterprise: 'two_factor_authentication', store: false, behaviour: '2FA prompt at checkout' },
  trustedDevices: { enterprise: 'trusted_devices', store: false, behaviour: 'Trust this device checkbox' },
  highValueOrderVerification: { enterprise: 'high_value_order_verification', store: false, behaviour: 'High-value order confirmation step' },
  secureCheckout: { enterprise: 'secure_checkout', store: false, behaviour: 'Secure checkout trust row' },
  // Bucket-two foundations (subtle UI + server gates; store profile: always off)
  cartEngineV2: { enterprise: 'cart_engine_v2', store: false, behaviour: 'Cart calculation foundation' },
  searchV2: { enterprise: 'search_v2', store: false, behaviour: 'Search foundation (gates smart_search)' },
  recommendationEngine: { enterprise: 'recommendation_engine', store: false, behaviour: 'Recommendations foundation' },
  inventoryV2: { enterprise: 'inventory_v2', store: false, behaviour: 'Inventory foundation' },
  warehouseManagement: { enterprise: 'warehouse_management', store: false, behaviour: 'Warehouse foundation' },
  inventoryReservation: { enterprise: 'inventory_reservation', store: false, behaviour: 'Reserve stock while checking out' },
  stockAwareCheckout: { enterprise: 'stock_aware_checkout', store: false, behaviour: 'Block checkout when qty > stock' },
  logisticsIntegration: { enterprise: 'logistics_integration', store: false, behaviour: 'Carrier integration foundation' },
  shippingV2: { enterprise: 'shipping_v2', store: false, behaviour: 'Shipping foundation' },
  paymentV2: { enterprise: 'payment_v2', store: false, behaviour: 'Payments foundation' },
  refundInfrastructure: { enterprise: 'refund_infrastructure', store: false, behaviour: 'Refund processing foundation' },
  fraudDetection: { enterprise: 'fraud_detection', store: false, behaviour: 'Simulated fraud screening copy on decline' },
  securityEngine: { enterprise: 'security_engine', store: false, behaviour: 'Risk engine foundation' },
  accountRiskScoring: { enterprise: 'account_risk_scoring', store: false, behaviour: 'Account risk foundation' },
  authenticationV2: { enterprise: 'authentication_v2', store: false, behaviour: 'Auth foundation (demo)' },
  customerAccounts: { enterprise: 'customer_accounts', store: false, behaviour: 'Customer profile foundation' },
  customerEngagementPlatform: { enterprise: 'customer_engagement_platform', store: false, behaviour: 'Engagement/loyalty foundation' },
  stockAwareRecommendations: { enterprise: 'stock_aware_recommendations', store: false, behaviour: 'Hide OOS from recommendation sections' },
  stockDisplayRedesign: { enterprise: 'stock_display_redesign', store: false, behaviour: 'Alternate stock line styling' },
  testFlag: { enterprise: 'test', store: false, behaviour: 'Internal test flag indicator' },
  // Bucket-three overlap flags (co-drive or override primary capabilities on enterprise)
  discountPercentage: { enterprise: 'discount_percentage', store: false, behaviour: 'Alternate % discount path when discount_engine is off' },
  legacyCheckoutPath: { enterprise: 'legacy_checkout', store: false, behaviour: 'Force legacy checkout when on (overrides new_checkout UI)' },
  shippingThresholdFlag: { enterprise: 'shipping_threshold', store: false, behaviour: 'Free-shipping threshold (overlaps shipping_free_threshold name in code)' },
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
