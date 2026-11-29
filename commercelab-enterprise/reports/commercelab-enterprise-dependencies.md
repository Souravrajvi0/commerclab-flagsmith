# CommerceLab Enterprise — baseline (Development) relationships

30 relationships.

| # | Dependent | Prerequisite |
|---|---|---|
| 1 | `checkout_address_validation` | `new_checkout` |
| 2 | `checkout_order_summary` | `new_checkout` |
| 3 | `express_checkout` | `payment_v2` |
| 4 | `loyalty_rewards` | `customer_engagement_platform` |
| 5 | `personalized_dashboard` | `customer_accounts` |
| 6 | `premium_support` | `customer_engagement_platform` |
| 7 | `recommendations_v2` | `recommendation_engine` |
| 8 | `smart_search` | `search_v2` |
| 9 | `backorder_management` | `warehouse_management` |
| 10 | `inventory_reservation` | `inventory_v2` |
| 11 | `low_stock_alerts` | `customer_engagement_platform` |
| 12 | `multi_warehouse_stock` | `logistics_integration` |
| 13 | `real_time_stock` | `inventory_v2` |
| 14 | `stock_aware_checkout` | `new_checkout` |
| 15 | `coupon_codes` | `cart_engine_v2` |
| 16 | `discount_engine` | `promotion_engine` |
| 17 | `flash_sales` | `campaign_management` |
| 18 | `flash_sales` | `promotion_engine` |
| 19 | `instant_refunds` | `refund_infrastructure` |
| 20 | `payment_retry` | `payment_v2` |
| 21 | `saved_payment_methods` | `payment_v2` |
| 22 | `wallet_payments` | `payment_v2` |
| 23 | `secure_checkout` | `security_engine` |
| 24 | `two_factor_authentication` | `authentication_v2` |
| 25 | `delivery_estimates` | `shipping_v2` |
| 26 | `express_shipping` | `logistics_integration` |
| 27 | `order_tracking` | `logistics_integration` |
| 28 | `same_day_delivery` | `logistics_integration` |
| 29 | `scheduled_delivery` | `logistics_integration` |
| 30 | `smart_shipping_quotes` | `shipping_v2` |

## Foundations by dependent count

| Foundation | Dependents |
|---|---|
| `logistics_integration` | 5 — express_shipping, multi_warehouse_stock, order_tracking, same_day_delivery, scheduled_delivery |
| `payment_v2` | 4 — express_checkout, payment_retry, saved_payment_methods, wallet_payments |
| `customer_engagement_platform` | 3 — low_stock_alerts, loyalty_rewards, premium_support |
| `new_checkout` | 3 — checkout_address_validation, checkout_order_summary, stock_aware_checkout |
| `inventory_v2` | 2 — inventory_reservation, real_time_stock |
| `promotion_engine` | 2 — discount_engine, flash_sales |
| `shipping_v2` | 2 — delivery_estimates, smart_shipping_quotes |
| `authentication_v2` | 1 — two_factor_authentication |
| `campaign_management` | 1 — flash_sales |
| `cart_engine_v2` | 1 — coupon_codes |
| `customer_accounts` | 1 — personalized_dashboard |
| `recommendation_engine` | 1 — recommendations_v2 |
| `refund_infrastructure` | 1 — instant_refunds |
| `search_v2` | 1 — smart_search |
| `security_engine` | 1 — secure_checkout |
| `warehouse_management` | 1 — backorder_management |

## Manifest adjustments vs. the supplied catalog

- **personalized_dashboard**: removed prerequisite recommendation_engine (2 -> 1 prerequisites). The supplied catalog produced an 11/13/13/11 distribution. The dashboard's core need is customer profiles; recommendation widgets on the dashboard degrade gracefully, so recommendation_engine is an application-level enhancement rather than a hard capability prerequisite. recommendation_engine still has 7 other dependents.
- **high_value_order_verification**: added prerequisite authentication_v2 (3 -> 4 prerequisites). High-value order verification is a step-up verification flow, which requires the modern authentication foundation in addition to risk evaluation, payments and customer profiles. Restores the required 12/12/12/12 distribution with total relationships unchanged at 120.
- **enterprise-baseline-slim-2026-11-29**: reduced Development baseline relationships to 60 for Flag Atlas readability. Several dependents carried three or four native prerequisites only to hit an artificial 12/12/12/12 distribution. Each feature now keeps one or two capability foundations that match storefront integrations and the warehouse/logistics outage demo.
- **high_value_order_verification**: removed prerequisites customer_accounts and authentication_v2 (4 -> 2). Step-up verification is modelled on the security and payment foundations; customer context is application-level in the demo storefront.
- **enterprise-baseline-30-2026-11-29**: 30 Development relationships: 30 dependents with native prerequisites, 18 simulated flags reclassified independent. Flag Atlas focus mode and readable graph; storefront-live dependency demos preserved.
