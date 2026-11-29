# CommerceLab Enterprise — baseline (Development) relationships

60 relationships.

| # | Dependent | Prerequisite |
|---|---|---|
| 1 | `checkout_address_validation` | `new_checkout` |
| 2 | `checkout_order_summary` | `new_checkout` |
| 3 | `checkout_recovery` | `new_checkout` |
| 4 | `express_checkout` | `new_checkout` |
| 5 | `express_checkout` | `payment_v2` |
| 6 | `guest_checkout` | `new_checkout` |
| 7 | `one_click_purchase` | `new_checkout` |
| 8 | `customer_wallet` | `payment_v2` |
| 9 | `loyalty_rewards` | `customer_engagement_platform` |
| 10 | `personalized_dashboard` | `customer_accounts` |
| 11 | `premium_support` | `customer_engagement_platform` |
| 12 | `reward_redemption` | `customer_engagement_platform` |
| 13 | `vip_checkout` | `new_checkout` |
| 14 | `contextual_product_discovery` | `search_v2` |
| 15 | `personalized_search` | `search_v2` |
| 16 | `promoted_products` | `promotion_engine` |
| 17 | `recommendations_v2` | `recommendation_engine` |
| 18 | `smart_search` | `search_v2` |
| 19 | `stock_aware_recommendations` | `recommendation_engine` |
| 20 | `backorder_management` | `inventory_v2` |
| 21 | `backorder_management` | `warehouse_management` |
| 22 | `inventory_reservation` | `inventory_v2` |
| 23 | `inventory_reservation` | `warehouse_management` |
| 24 | `low_stock_alerts` | `customer_engagement_platform` |
| 25 | `low_stock_alerts` | `inventory_v2` |
| 26 | `multi_warehouse_stock` | `inventory_v2` |
| 27 | `multi_warehouse_stock` | `logistics_integration` |
| 28 | `real_time_stock` | `inventory_v2` |
| 29 | `stock_aware_checkout` | `inventory_v2` |
| 30 | `stock_aware_checkout` | `new_checkout` |
| 31 | `cart_abandonment_campaigns` | `campaign_management` |
| 32 | `coupon_codes` | `cart_engine_v2` |
| 33 | `coupon_codes` | `promotion_engine` |
| 34 | `discount_engine` | `promotion_engine` |
| 35 | `dynamic_checkout_discounts` | `promotion_engine` |
| 36 | `flash_sales` | `campaign_management` |
| 37 | `flash_sales` | `promotion_engine` |
| 38 | `personalized_offers` | `promotion_engine` |
| 39 | `installment_payments` | `payment_v2` |
| 40 | `instant_refunds` | `refund_infrastructure` |
| 41 | `one_click_payment` | `payment_v2` |
| 42 | `payment_retry` | `payment_v2` |
| 43 | `saved_payment_methods` | `payment_v2` |
| 44 | `wallet_payments` | `payment_v2` |
| 45 | `account_risk_scoring` | `security_engine` |
| 46 | `fraud_detection` | `security_engine` |
| 47 | `high_value_order_verification` | `security_engine` |
| 48 | `secure_checkout` | `security_engine` |
| 49 | `trusted_devices` | `authentication_v2` |
| 50 | `two_factor_authentication` | `authentication_v2` |
| 51 | `delivery_estimates` | `shipping_v2` |
| 52 | `express_shipping` | `logistics_integration` |
| 53 | `express_shipping` | `shipping_v2` |
| 54 | `order_tracking` | `logistics_integration` |
| 55 | `order_tracking` | `shipping_v2` |
| 56 | `same_day_delivery` | `logistics_integration` |
| 57 | `same_day_delivery` | `shipping_v2` |
| 58 | `scheduled_delivery` | `logistics_integration` |
| 59 | `scheduled_delivery` | `shipping_v2` |
| 60 | `smart_shipping_quotes` | `shipping_v2` |

## Foundations by dependent count

| Foundation | Dependents |
|---|---|
| `new_checkout` | 8 — checkout_address_validation, checkout_order_summary, checkout_recovery, express_checkout, guest_checkout, one_click_purchase, stock_aware_checkout, vip_checkout |
| `payment_v2` | 7 — customer_wallet, express_checkout, installment_payments, one_click_payment, payment_retry, saved_payment_methods, wallet_payments |
| `inventory_v2` | 6 — backorder_management, inventory_reservation, low_stock_alerts, multi_warehouse_stock, real_time_stock, stock_aware_checkout |
| `promotion_engine` | 6 — coupon_codes, discount_engine, dynamic_checkout_discounts, flash_sales, personalized_offers, promoted_products |
| `shipping_v2` | 6 — delivery_estimates, express_shipping, order_tracking, same_day_delivery, scheduled_delivery, smart_shipping_quotes |
| `logistics_integration` | 5 — express_shipping, multi_warehouse_stock, order_tracking, same_day_delivery, scheduled_delivery |
| `customer_engagement_platform` | 4 — low_stock_alerts, loyalty_rewards, premium_support, reward_redemption |
| `security_engine` | 4 — account_risk_scoring, fraud_detection, high_value_order_verification, secure_checkout |
| `search_v2` | 3 — contextual_product_discovery, personalized_search, smart_search |
| `authentication_v2` | 2 — trusted_devices, two_factor_authentication |
| `campaign_management` | 2 — cart_abandonment_campaigns, flash_sales |
| `recommendation_engine` | 2 — recommendations_v2, stock_aware_recommendations |
| `warehouse_management` | 2 — backorder_management, inventory_reservation |
| `cart_engine_v2` | 1 — coupon_codes |
| `customer_accounts` | 1 — personalized_dashboard |
| `refund_infrastructure` | 1 — instant_refunds |

## Manifest adjustments vs. the supplied catalog

- **personalized_dashboard**: removed prerequisite recommendation_engine (2 -> 1 prerequisites). The supplied catalog produced an 11/13/13/11 distribution. The dashboard's core need is customer profiles; recommendation widgets on the dashboard degrade gracefully, so recommendation_engine is an application-level enhancement rather than a hard capability prerequisite. recommendation_engine still has 7 other dependents.
- **high_value_order_verification**: added prerequisite authentication_v2 (3 -> 4 prerequisites). High-value order verification is a step-up verification flow, which requires the modern authentication foundation in addition to risk evaluation, payments and customer profiles. Restores the required 12/12/12/12 distribution with total relationships unchanged at 120.
- **enterprise-baseline-slim-2026-11-29**: reduced Development baseline relationships to 60 for Flag Atlas readability. Several dependents carried three or four native prerequisites only to hit an artificial 12/12/12/12 distribution. Each feature now keeps one or two capability foundations that match storefront integrations and the warehouse/logistics outage demo.
- **high_value_order_verification**: removed prerequisites customer_accounts and authentication_v2 (4 -> 2). Step-up verification is modelled on the security and payment foundations; customer context is application-level in the demo storefront.
