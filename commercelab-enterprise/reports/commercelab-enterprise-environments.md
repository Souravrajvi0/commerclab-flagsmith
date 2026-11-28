# CommerceLab Enterprise — environments (expected)

## Development

Primary Flag Atlas demonstration environment. All 120 baseline relationships. Logistics and warehouse foundations are OFF to produce realistic dependency-blocked inventory and shipping features; four dependents are manually OFF to contrast manual disablement with dependency blocking.

- total features: **80**
- connected features: **64**
- relationships: **120**
- configured enabled: **68**
- configured disabled: **12**
- effectively enabled: **59**
- blocked: **9**
- prerequisite distribution: {1: 12, 2: 12, 3: 12, 4: 12}
- top 5 depended-on: customer_accounts (17), payment_v2 (13), inventory_v2 (10), new_checkout (9), customer_engagement_platform (8)

| Feature | Configured | Effective | Status | Unsatisfied prerequisites |
|---|---|---|---|---|
| `payment_v2` | on | on | enabled |  |
| `refund_infrastructure` | on | on | enabled |  |
| `wallet_payments` | on | on | enabled |  |
| `saved_payment_methods` | on | on | enabled |  |
| `installment_payments` | off | off | disabled |  |
| `instant_refunds` | on | on | enabled |  |
| `payment_retry` | on | on | enabled |  |
| `one_click_payment` | on | on | enabled |  |
| `payment_receipt_redesign` | on | on | enabled |  |
| `payment_help_center` | off | off | disabled |  |
| `new_checkout` | on | on | enabled |  |
| `cart_engine_v2` | on | on | enabled |  |
| `express_checkout` | on | on | enabled |  |
| `guest_checkout` | on | on | enabled |  |
| `one_click_purchase` | on | on | enabled |  |
| `checkout_address_validation` | on | on | enabled |  |
| `checkout_order_summary` | on | on | enabled |  |
| `checkout_recovery` | off | off | disabled |  |
| `checkout_button_redesign` | off | off | disabled |  |
| `checkout_progress_indicator` | on | on | enabled |  |
| `inventory_v2` | on | on | enabled |  |
| `warehouse_management` | off | off | disabled |  |
| `real_time_stock` | on | on | enabled |  |
| `inventory_reservation` | on | off | blocked | warehouse_management |
| `low_stock_alerts` | on | on | enabled |  |
| `multi_warehouse_stock` | on | off | blocked | logistics_integration, warehouse_management |
| `backorder_management` | on | off | blocked | warehouse_management |
| `stock_aware_checkout` | on | off | blocked | warehouse_management |
| `inventory_badges` | on | on | enabled |  |
| `stock_display_redesign` | off | off | disabled |  |
| `shipping_v2` | on | on | enabled |  |
| `logistics_integration` | off | off | disabled |  |
| `order_tracking` | on | off | blocked | logistics_integration |
| `same_day_delivery` | on | off | blocked | logistics_integration, warehouse_management |
| `delivery_estimates` | on | on | enabled |  |
| `express_shipping` | on | off | blocked | logistics_integration |
| `scheduled_delivery` | on | off | blocked | logistics_integration, warehouse_management |
| `smart_shipping_quotes` | on | off | blocked | logistics_integration |
| `shipping_banner` | on | on | enabled |  |
| `delivery_help_center` | on | on | enabled |  |
| `authentication_v2` | on | on | enabled |  |
| `security_engine` | on | on | enabled |  |
| `fraud_detection` | on | on | enabled |  |
| `two_factor_authentication` | on | on | enabled |  |
| `secure_checkout` | on | on | enabled |  |
| `trusted_devices` | on | on | enabled |  |
| `account_risk_scoring` | on | on | enabled |  |
| `high_value_order_verification` | on | on | enabled |  |
| `security_notice` | on | on | enabled |  |
| `privacy_center_redesign` | off | off | disabled |  |
| `promotion_engine` | on | on | enabled |  |
| `campaign_management` | on | on | enabled |  |
| `discount_engine` | on | on | enabled |  |
| `coupon_codes` | on | on | enabled |  |
| `flash_sales` | on | on | enabled |  |
| `personalized_offers` | off | off | disabled |  |
| `cart_abandonment_campaigns` | on | on | enabled |  |
| `dynamic_checkout_discounts` | on | on | enabled |  |
| `homepage_headline` | on | on | enabled |  |
| `seasonal_theme` | off | off | disabled |  |
| `customer_accounts` | on | on | enabled |  |
| `customer_engagement_platform` | on | on | enabled |  |
| `loyalty_rewards` | on | on | enabled |  |
| `premium_support` | off | off | disabled |  |
| `customer_wallet` | on | on | enabled |  |
| `personalized_dashboard` | on | on | enabled |  |
| `vip_checkout` | on | on | enabled |  |
| `reward_redemption` | on | on | enabled |  |
| `customer_help_widget` | on | on | enabled |  |
| `customer_dashboard_redesign` | off | off | disabled |  |
| `search_v2` | on | on | enabled |  |
| `recommendation_engine` | on | on | enabled |  |
| `smart_search` | on | on | enabled |  |
| `recommendations_v2` | on | on | enabled |  |
| `personalized_search` | on | on | enabled |  |
| `stock_aware_recommendations` | on | on | enabled |  |
| `promoted_products` | on | on | enabled |  |
| `contextual_product_discovery` | on | on | enabled |  |
| `product_card_redesign` | on | on | enabled |  |
| `category_navigation_v2` | on | on | enabled |  |

## Staging

Upcoming release. Warehouse and logistics foundations are ON (outage fixed), refund_infrastructure is OFF (refund rework under test), several unreleased experiments are OFF, and selected payment/checkout features gain an extra security or authentication prerequisite.

- total features: **80**
- connected features: **64**
- relationships: **123**
- configured enabled: **69**
- configured disabled: **11**
- effectively enabled: **68**
- blocked: **1**
- prerequisite distribution: {1: 11, 2: 11, 3: 14, 4: 12}
- top 5 depended-on: customer_accounts (17), payment_v2 (13), inventory_v2 (10), security_engine (10), new_checkout (9)

Prerequisite differences from the baseline:

- **add** `express_checkout` → `authentication_v2` — Staging release requires signed-in customers for express checkout.
- **add** `wallet_payments` → `security_engine` — Wallet payments are risk-screened before the next release.
- **add** `saved_payment_methods` → `security_engine` — Stored payment methods must pass risk evaluation in the upcoming release.

| Feature | Configured | Effective | Status | Unsatisfied prerequisites |
|---|---|---|---|---|
| `payment_v2` | on | on | enabled |  |
| `refund_infrastructure` | off | off | disabled |  |
| `wallet_payments` | on | on | enabled |  |
| `saved_payment_methods` | on | on | enabled |  |
| `installment_payments` | off | off | disabled |  |
| `instant_refunds` | on | off | blocked | refund_infrastructure |
| `payment_retry` | on | on | enabled |  |
| `one_click_payment` | off | off | disabled |  |
| `payment_receipt_redesign` | on | on | enabled |  |
| `payment_help_center` | on | on | enabled |  |
| `new_checkout` | on | on | enabled |  |
| `cart_engine_v2` | on | on | enabled |  |
| `express_checkout` | on | on | enabled |  |
| `guest_checkout` | on | on | enabled |  |
| `one_click_purchase` | on | on | enabled |  |
| `checkout_address_validation` | on | on | enabled |  |
| `checkout_order_summary` | on | on | enabled |  |
| `checkout_recovery` | on | on | enabled |  |
| `checkout_button_redesign` | on | on | enabled |  |
| `checkout_progress_indicator` | on | on | enabled |  |
| `inventory_v2` | on | on | enabled |  |
| `warehouse_management` | on | on | enabled |  |
| `real_time_stock` | on | on | enabled |  |
| `inventory_reservation` | on | on | enabled |  |
| `low_stock_alerts` | on | on | enabled |  |
| `multi_warehouse_stock` | on | on | enabled |  |
| `backorder_management` | on | on | enabled |  |
| `stock_aware_checkout` | on | on | enabled |  |
| `inventory_badges` | on | on | enabled |  |
| `stock_display_redesign` | on | on | enabled |  |
| `shipping_v2` | on | on | enabled |  |
| `logistics_integration` | on | on | enabled |  |
| `order_tracking` | on | on | enabled |  |
| `same_day_delivery` | off | off | disabled |  |
| `delivery_estimates` | on | on | enabled |  |
| `express_shipping` | on | on | enabled |  |
| `scheduled_delivery` | on | on | enabled |  |
| `smart_shipping_quotes` | on | on | enabled |  |
| `shipping_banner` | on | on | enabled |  |
| `delivery_help_center` | on | on | enabled |  |
| `authentication_v2` | on | on | enabled |  |
| `security_engine` | on | on | enabled |  |
| `fraud_detection` | on | on | enabled |  |
| `two_factor_authentication` | on | on | enabled |  |
| `secure_checkout` | on | on | enabled |  |
| `trusted_devices` | on | on | enabled |  |
| `account_risk_scoring` | on | on | enabled |  |
| `high_value_order_verification` | on | on | enabled |  |
| `security_notice` | on | on | enabled |  |
| `privacy_center_redesign` | on | on | enabled |  |
| `promotion_engine` | on | on | enabled |  |
| `campaign_management` | on | on | enabled |  |
| `discount_engine` | on | on | enabled |  |
| `coupon_codes` | on | on | enabled |  |
| `flash_sales` | on | on | enabled |  |
| `personalized_offers` | on | on | enabled |  |
| `cart_abandonment_campaigns` | on | on | enabled |  |
| `dynamic_checkout_discounts` | off | off | disabled |  |
| `homepage_headline` | on | on | enabled |  |
| `seasonal_theme` | off | off | disabled |  |
| `customer_accounts` | on | on | enabled |  |
| `customer_engagement_platform` | on | on | enabled |  |
| `loyalty_rewards` | on | on | enabled |  |
| `premium_support` | on | on | enabled |  |
| `customer_wallet` | on | on | enabled |  |
| `personalized_dashboard` | on | on | enabled |  |
| `vip_checkout` | off | off | disabled |  |
| `reward_redemption` | on | on | enabled |  |
| `customer_help_widget` | on | on | enabled |  |
| `customer_dashboard_redesign` | off | off | disabled |  |
| `search_v2` | on | on | enabled |  |
| `recommendation_engine` | on | on | enabled |  |
| `smart_search` | on | on | enabled |  |
| `recommendations_v2` | on | on | enabled |  |
| `personalized_search` | off | off | disabled |  |
| `stock_aware_recommendations` | off | off | disabled |  |
| `promoted_products` | on | on | enabled |  |
| `contextual_product_discovery` | off | off | disabled |  |
| `product_card_redesign` | on | on | enabled |  |
| `category_navigation_v2` | on | on | enabled |  |

## Production Demo

Conservative release configuration for demonstration only (not a real production system). Stable foundations ON; recommendation_engine, campaign_management and customer_engagement_platform are not yet released; most experiments OFF; stricter prerequisites on payment, checkout and promotion features.

- total features: **80**
- connected features: **64**
- relationships: **125**
- configured enabled: **42**
- configured disabled: **38**
- effectively enabled: **39**
- blocked: **3**
- prerequisite distribution: {1: 10, 2: 12, 3: 13, 4: 13}
- top 5 depended-on: customer_accounts (17), payment_v2 (13), security_engine (11), inventory_v2 (10), new_checkout (9)

Prerequisite differences from the baseline:

- **add** `express_checkout` → `authentication_v2` — Production requires authenticated customers for express checkout.
- **add** `express_checkout` → `security_engine` — Production express checkout is risk-screened.
- **add** `wallet_payments` → `security_engine` — Production wallet payments are risk-screened.
- **add** `coupon_codes` → `security_engine` — Coupon abuse protection required before coupons go live.
- **add** `discount_engine` → `cart_engine_v2` — Production discounts are only computed by the v2 cart engine.

| Feature | Configured | Effective | Status | Unsatisfied prerequisites |
|---|---|---|---|---|
| `payment_v2` | on | on | enabled |  |
| `refund_infrastructure` | on | on | enabled |  |
| `wallet_payments` | on | on | enabled |  |
| `saved_payment_methods` | on | on | enabled |  |
| `installment_payments` | off | off | disabled |  |
| `instant_refunds` | off | off | disabled |  |
| `payment_retry` | on | on | enabled |  |
| `one_click_payment` | off | off | disabled |  |
| `payment_receipt_redesign` | on | on | enabled |  |
| `payment_help_center` | on | on | enabled |  |
| `new_checkout` | on | on | enabled |  |
| `cart_engine_v2` | on | on | enabled |  |
| `express_checkout` | on | on | enabled |  |
| `guest_checkout` | on | on | enabled |  |
| `one_click_purchase` | off | off | disabled |  |
| `checkout_address_validation` | on | on | enabled |  |
| `checkout_order_summary` | on | on | enabled |  |
| `checkout_recovery` | off | off | disabled | customer_engagement_platform |
| `checkout_button_redesign` | off | off | disabled |  |
| `checkout_progress_indicator` | on | on | enabled |  |
| `inventory_v2` | on | on | enabled |  |
| `warehouse_management` | on | on | enabled |  |
| `real_time_stock` | on | on | enabled |  |
| `inventory_reservation` | on | on | enabled |  |
| `low_stock_alerts` | on | off | blocked | customer_engagement_platform |
| `multi_warehouse_stock` | off | off | disabled |  |
| `backorder_management` | off | off | disabled | customer_engagement_platform |
| `stock_aware_checkout` | off | off | disabled |  |
| `inventory_badges` | off | off | disabled |  |
| `stock_display_redesign` | off | off | disabled |  |
| `shipping_v2` | on | on | enabled |  |
| `logistics_integration` | on | on | enabled |  |
| `order_tracking` | on | on | enabled |  |
| `same_day_delivery` | off | off | disabled |  |
| `delivery_estimates` | on | on | enabled |  |
| `express_shipping` | on | on | enabled |  |
| `scheduled_delivery` | off | off | disabled |  |
| `smart_shipping_quotes` | off | off | disabled |  |
| `shipping_banner` | on | on | enabled |  |
| `delivery_help_center` | on | on | enabled |  |
| `authentication_v2` | on | on | enabled |  |
| `security_engine` | on | on | enabled |  |
| `fraud_detection` | on | on | enabled |  |
| `two_factor_authentication` | on | on | enabled |  |
| `secure_checkout` | on | on | enabled |  |
| `trusted_devices` | off | off | disabled |  |
| `account_risk_scoring` | off | off | disabled |  |
| `high_value_order_verification` | off | off | disabled |  |
| `security_notice` | on | on | enabled |  |
| `privacy_center_redesign` | off | off | disabled |  |
| `promotion_engine` | on | on | enabled |  |
| `campaign_management` | off | off | disabled |  |
| `discount_engine` | on | on | enabled |  |
| `coupon_codes` | on | on | enabled |  |
| `flash_sales` | off | off | disabled | campaign_management |
| `personalized_offers` | off | off | disabled | campaign_management, recommendation_engine |
| `cart_abandonment_campaigns` | off | off | disabled | campaign_management, customer_engagement_platform |
| `dynamic_checkout_discounts` | off | off | disabled |  |
| `homepage_headline` | on | on | enabled |  |
| `seasonal_theme` | off | off | disabled |  |
| `customer_accounts` | on | on | enabled |  |
| `customer_engagement_platform` | off | off | disabled |  |
| `loyalty_rewards` | on | off | blocked | customer_engagement_platform |
| `premium_support` | off | off | disabled | customer_engagement_platform |
| `customer_wallet` | off | off | disabled |  |
| `personalized_dashboard` | off | off | disabled |  |
| `vip_checkout` | off | off | disabled | customer_engagement_platform |
| `reward_redemption` | off | off | disabled | customer_engagement_platform |
| `customer_help_widget` | on | on | enabled |  |
| `customer_dashboard_redesign` | off | off | disabled |  |
| `search_v2` | on | on | enabled |  |
| `recommendation_engine` | off | off | disabled |  |
| `smart_search` | on | on | enabled |  |
| `recommendations_v2` | on | off | blocked | recommendation_engine |
| `personalized_search` | off | off | disabled | recommendation_engine |
| `stock_aware_recommendations` | off | off | disabled | recommendation_engine |
| `promoted_products` | off | off | disabled | campaign_management, recommendation_engine |
| `contextual_product_discovery` | off | off | disabled | recommendation_engine |
| `product_card_redesign` | off | off | disabled |  |
| `category_navigation_v2` | off | off | disabled |  |
