# CommerceLab Enterprise — feature catalog

80 features.

## payments

| Feature | Role | Implementation | Tags | Description |
|---|---|---|---|---|
| `payment_v2` | foundation | simulated-demo | payments, foundation, simulated-demo, critical-infrastructure, internal-capability | Foundational payment capability used by checkout, wallet, refund and customer payment features in CommerceLab Enterprise. Demonstration infrastructure, not a real payment processing system. |
| `refund_infrastructure` | foundation | simulated-demo | payments, foundation, simulated-demo, internal-capability | Foundational refund request and refund processing capability. Required by instant refunds. Demonstration infrastructure only. |
| `wallet_payments` | dependent | storefront-live | payments, dependent, storefront-live, customer-facing | Offers a simulated digital wallet payment option at checkout when the core payment foundation is available. No real wallet provider is contacted. |
| `saved_payment_methods` | dependent | simulated-demo | payments, dependent, simulated-demo, customer-facing | Lets customers reuse previously saved (synthetic) payment methods. Requires payment processing and customer profiles. |
| `installment_payments` | independent | simulated-demo | payments, independent, simulated-demo, customer-facing, experimental | Split a purchase into installments. Requires payment processing, customer profiles and risk evaluation. Intentionally switched off in Development to contrast manual disablement with dependency blocking. |
| `instant_refunds` | dependent | simulated-demo | payments, dependent, simulated-demo, customer-facing | Issues refunds immediately instead of after review. Requires refund processing, transaction access, account verification and risk checks. |
| `payment_retry` | dependent | storefront-live | payments, dependent, storefront-live, customer-facing | When a simulated payment is declined, keeps the order open and offers a retry instead of failing the checkout. Requires the core payment foundation. |
| `one_click_payment` | independent | simulated-demo | payments, independent, simulated-demo, customer-facing, experimental | Single-tap payment using stored customer details. Requires payments, customer profiles, modern authentication and transaction security. |
| `payment_receipt_redesign` | independent | simulated-demo | payments, independent, simulated-demo, customer-facing | Refreshed visual layout for payment receipts. Purely presentational, no prerequisites. |
| `payment_help_center` | independent | simulated-demo | payments, independent, simulated-demo, customer-facing | Payment FAQ and help articles. Independent today; used in the dependency-editing demo where a payment_v2 prerequisite is added and then removed. |

## checkout

| Feature | Role | Implementation | Tags | Description |
|---|---|---|---|---|
| `new_checkout` | foundation | storefront-live | checkout, foundation, storefront-live, critical-infrastructure, customer-facing | Foundational modern checkout. In the storefront it switches from the legacy one-button checkout to the multi-step checkout (contact, address, shipping, payment). |
| `cart_engine_v2` | foundation | simulated-demo | checkout, foundation, simulated-demo, critical-infrastructure, internal-capability | Foundational cart and cart-calculation capability used by checkout, coupons, inventory and marketing features. |
| `express_checkout` | dependent | storefront-live | checkout, dependent, storefront-live, customer-facing | Enables the simplified checkout experience when the required checkout and payment foundations are available. In the storefront it offers a reduced-step express path. |
| `guest_checkout` | independent | simulated-demo | checkout, independent, simulated-demo, customer-facing | Checkout without creating an account. Requires the modern checkout. |
| `one_click_purchase` | independent | simulated-demo | checkout, independent, simulated-demo, customer-facing, experimental | Buy a product in one click from the product page. Requires checkout, payments, customer profiles and the cart engine. |
| `checkout_address_validation` | dependent | simulated-demo | checkout, dependent, simulated-demo, customer-facing | Validates shipping addresses during checkout. Requires the modern checkout and shipping foundation. |
| `checkout_order_summary` | dependent | simulated-demo | checkout, dependent, simulated-demo, customer-facing | Itemised order summary with shipping breakdown in checkout. Requires checkout, cart calculation and shipping. |
| `checkout_recovery` | independent | simulated-demo | checkout, independent, simulated-demo, customer-facing, experimental | Recovers interrupted checkouts via reminders. Intentionally switched off in Development. |
| `checkout_button_redesign` | independent | simulated-demo | checkout, independent, simulated-demo, customer-facing, experimental | Visual redesign of checkout buttons. Presentational only. |
| `checkout_progress_indicator` | independent | storefront-live | checkout, independent, storefront-live, customer-facing | Shows a step progress indicator at the top of the multi-step checkout. Independent presentational feature. |

## inventory

| Feature | Role | Implementation | Tags | Description |
|---|---|---|---|---|
| `inventory_v2` | foundation | simulated-demo | inventory, foundation, simulated-demo, critical-infrastructure, internal-capability | Foundational inventory tracking capability used by stock display, reservations, flash sales, delivery and recommendations. |
| `warehouse_management` | foundation | simulated-demo | inventory, foundation, simulated-demo, internal-capability | Foundational warehouse availability and fulfilment capability. Disabled in Development to produce realistic blocked inventory and shipping features. |
| `real_time_stock` | dependent | storefront-live | inventory, dependent, storefront-live, customer-facing | Shows live stock counts from the demo inventory on product pages and cards. Requires the inventory foundation. |
| `inventory_reservation` | dependent | simulated-demo | inventory, dependent, simulated-demo, internal-capability | Reserves stock while a customer checks out. Requires inventory tracking and warehouse management. |
| `low_stock_alerts` | dependent | storefront-live | inventory, dependent, storefront-live, customer-facing | Shows 'only N left' alerts for products with limited demo inventory. Requires inventory tracking and the engagement platform. |
| `multi_warehouse_stock` | dependent | simulated-demo | inventory, dependent, simulated-demo, internal-capability | Aggregates stock across multiple warehouses. Requires inventory, warehouse management and logistics integration. |
| `backorder_management` | dependent | simulated-demo | inventory, dependent, simulated-demo, customer-facing | Accepts orders for out-of-stock items and notifies customers on restock. |
| `stock_aware_checkout` | dependent | simulated-demo | inventory, dependent, simulated-demo, customer-facing | Prevents checkout of items that are no longer available. Requires inventory, warehouses, cart engine and checkout. |
| `inventory_badges` | independent | simulated-demo | inventory, independent, simulated-demo, customer-facing | Decorative 'new' and 'popular' badges. Presentational only. |
| `stock_display_redesign` | independent | simulated-demo | inventory, independent, simulated-demo, customer-facing, experimental | Alternative visual style for stock information. Presentational only. |

## shipping

| Feature | Role | Implementation | Tags | Description |
|---|---|---|---|---|
| `shipping_v2` | foundation | simulated-demo | shipping, foundation, simulated-demo, critical-infrastructure, internal-capability | Foundational shipping and delivery capability used by checkout, delivery estimates and all shipping options. |
| `logistics_integration` | foundation | simulated-demo | shipping, foundation, simulated-demo, internal-capability | Foundational integration with (simulated) carriers and logistics providers. Disabled in Development to demonstrate a shipping infrastructure outage. |
| `order_tracking` | dependent | simulated-demo | shipping, dependent, simulated-demo, customer-facing | Live order tracking. Requires shipping and carrier integration. |
| `same_day_delivery` | dependent | simulated-demo | shipping, dependent, simulated-demo, customer-facing, experimental | Same-day delivery option. Requires shipping, logistics, inventory and warehouse management - all four must be satisfied. |
| `delivery_estimates` | dependent | storefront-live | shipping, dependent, storefront-live, customer-facing | Shows estimated delivery date ranges on product pages and at checkout. Requires only the shipping foundation, so it stays available during a logistics outage. |
| `express_shipping` | dependent | storefront-live | shipping, dependent, storefront-live, customer-facing | Offers a simulated express (1-2 business day) shipping option at checkout. Requires shipping and carrier integration. |
| `scheduled_delivery` | dependent | simulated-demo | shipping, dependent, simulated-demo, customer-facing, experimental | Lets customers choose a delivery slot. Requires shipping, logistics and warehouse management. |
| `smart_shipping_quotes` | dependent | simulated-demo | shipping, dependent, simulated-demo, customer-facing, experimental | Carrier-quoted shipping prices based on cart contents. |
| `shipping_banner` | independent | simulated-demo | shipping, independent, simulated-demo, customer-facing | Promotional shipping banner. Presentational only. |
| `delivery_help_center` | independent | simulated-demo | shipping, independent, simulated-demo, customer-facing | Delivery FAQ and help articles. |

## security

| Feature | Role | Implementation | Tags | Description |
|---|---|---|---|---|
| `authentication_v2` | foundation | simulated-demo | security, foundation, simulated-demo, critical-infrastructure, internal-capability | Foundational modern authentication capability (demonstration only - CommerceLab has no real customer login). |
| `security_engine` | foundation | simulated-demo | security, foundation, simulated-demo, critical-infrastructure, internal-capability | Foundational security and risk-evaluation capability (demonstration only - not a real fraud or risk system). |
| `fraud_detection` | independent | simulated-demo | security, independent, simulated-demo, internal-capability | Simulated fraud screening of payments. Demonstration capability, not real fraud prevention. |
| `two_factor_authentication` | dependent | simulated-demo | security, dependent, simulated-demo, customer-facing | Two-factor sign-in. Demonstration capability. |
| `secure_checkout` | dependent | simulated-demo | security, dependent, simulated-demo, customer-facing | Hardened checkout with risk checks. Requires security, authentication, payments and checkout. Demonstration capability. |
| `trusted_devices` | independent | simulated-demo | security, independent, simulated-demo, customer-facing, experimental | Remember trusted devices to skip repeat verification. |
| `account_risk_scoring` | independent | simulated-demo | security, independent, simulated-demo, internal-capability | Scores accounts for risk. Demonstration capability. |
| `high_value_order_verification` | independent | simulated-demo | security, independent, simulated-demo, customer-facing | Step-up verification for high-value orders. Requires security, payments, customer profiles and authentication (authentication_v2 added as a documented manifest adjustment). |
| `security_notice` | independent | simulated-demo | security, independent, simulated-demo, customer-facing | Informational security notice banner. |
| `privacy_center_redesign` | independent | simulated-demo | security, independent, simulated-demo, customer-facing, experimental | Redesigned privacy settings page. Presentational only. |

## marketing

| Feature | Role | Implementation | Tags | Description |
|---|---|---|---|---|
| `promotion_engine` | foundation | simulated-demo | marketing, foundation, simulated-demo, internal-capability | Foundational promotional-rules capability used by discounts, coupons, flash sales and rewards. |
| `campaign_management` | foundation | simulated-demo | marketing, foundation, simulated-demo, internal-capability | Foundational campaign scheduling and configuration capability. |
| `discount_engine` | dependent | storefront-live | marketing, dependent, storefront-live, customer-facing | Applies product sale discounts to cart and checkout totals (server-side). When off, items are charged at list price. |
| `coupon_codes` | dependent | storefront-live | marketing, dependent, storefront-live, customer-facing | Shows a coupon field at checkout and validates mock codes (DEMO10, SHIPFREE) server-side. Requires promotions and the cart engine. |
| `flash_sales` | dependent | storefront-live | marketing, dependent, storefront-live, customer-facing | Shows the flash-sale banner and a strip of discounted products on the homepage. Requires promotions, campaigns and inventory. |
| `personalized_offers` | independent | simulated-demo | marketing, independent, simulated-demo, customer-facing, experimental | Personalised offers per customer. Intentionally switched off in Development. |
| `cart_abandonment_campaigns` | independent | simulated-demo | marketing, independent, simulated-demo, internal-capability | Campaigns targeting abandoned carts. |
| `dynamic_checkout_discounts` | independent | simulated-demo | marketing, independent, simulated-demo, customer-facing, experimental | Context-aware discounts at checkout. promotion_engine is the capability prerequisite; the checkout itself may impose additional application-level requirements that are not native Flagsmith relationships. |
| `homepage_headline` | independent | storefront-live | marketing, independent, storefront-live, customer-facing | Remote-configurable homepage hero headline. When enabled, the flag value replaces the default headline. |
| `seasonal_theme` | independent | simulated-demo | marketing, independent, simulated-demo, customer-facing, experimental | Seasonal colour theme. Presentational only. |

## customer-experience

| Feature | Role | Implementation | Tags | Description |
|---|---|---|---|---|
| `customer_accounts` | foundation | simulated-demo | customer-experience, foundation, simulated-demo, critical-infrastructure, internal-capability | Foundational customer profile and account capability used across payments, security, marketing and discovery. |
| `customer_engagement_platform` | foundation | simulated-demo | customer-experience, foundation, simulated-demo, internal-capability | Foundational loyalty, notification and engagement capability. |
| `loyalty_rewards` | dependent | storefront-live | customer-experience, dependent, storefront-live, customer-facing | Shows mock reward points earned at checkout and records them with the order. Requires the engagement platform and customer profiles. |
| `premium_support` | dependent | storefront-live | customer-experience, dependent, storefront-live, customer-facing | Shows the premium support panel with a priority (mock) support form. Intentionally switched off in Development. |
| `customer_wallet` | independent | simulated-demo | customer-experience, independent, simulated-demo, customer-facing, experimental | Stored customer balance / store credit. |
| `personalized_dashboard` | dependent | simulated-demo | customer-experience, dependent, simulated-demo, customer-facing | Personalised customer dashboard. Requires customer profiles (recommendation widgets are an optional enhancement - see manifest adjustments). |
| `vip_checkout` | independent | simulated-demo | customer-experience, independent, simulated-demo, customer-facing, experimental | Dedicated checkout lane for VIP customers. |
| `reward_redemption` | independent | simulated-demo | customer-experience, independent, simulated-demo, customer-facing | Redeem reward points for discounts. |
| `customer_help_widget` | independent | simulated-demo | customer-experience, independent, simulated-demo, customer-facing | Floating help widget. Presentational only. |
| `customer_dashboard_redesign` | independent | simulated-demo | customer-experience, independent, simulated-demo, customer-facing, experimental | Visual redesign of the customer dashboard. |

## discovery

| Feature | Role | Implementation | Tags | Description |
|---|---|---|---|---|
| `search_v2` | foundation | simulated-demo | discovery, foundation, simulated-demo, internal-capability | Foundational product search capability. |
| `recommendation_engine` | foundation | simulated-demo | discovery, foundation, simulated-demo, internal-capability | Foundational product recommendation capability. |
| `smart_search` | dependent | storefront-live | discovery, dependent, storefront-live, customer-facing | Enhanced catalog search: matches category, description and tags, tolerates small typos and ranks results. When off, search matches name and brand substrings only. |
| `recommendations_v2` | dependent | storefront-live | discovery, dependent, storefront-live, customer-facing | Shows 'You may also like' and homepage recommended-product sections built from the demo catalog. |
| `personalized_search` | independent | simulated-demo | discovery, independent, simulated-demo, customer-facing, experimental | Search ranking personalised per customer. |
| `stock_aware_recommendations` | independent | simulated-demo | discovery, independent, simulated-demo, customer-facing, experimental | Recommendations that skip out-of-stock products. |
| `promoted_products` | independent | simulated-demo | discovery, independent, simulated-demo, customer-facing | Sponsored / promoted placements in search and recommendations. |
| `contextual_product_discovery` | independent | simulated-demo | discovery, independent, simulated-demo, customer-facing, experimental | Context-driven product discovery feeds. |
| `product_card_redesign` | independent | storefront-live | discovery, independent, storefront-live, customer-facing, experimental | Alternative product card layout with brand, rating and a quick add-to-cart button. |
| `category_navigation_v2` | independent | storefront-live | discovery, independent, storefront-live, customer-facing, experimental | Alternative category navigation on the Shop page: category tiles with product counts instead of chips. |
