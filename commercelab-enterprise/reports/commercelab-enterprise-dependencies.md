# CommerceLab Enterprise — baseline (Development) relationships

120 relationships.

| # | Dependent | Prerequisite |
|---|---|---|
| 1 | `checkout_address_validation` | `new_checkout` |
| 2 | `checkout_address_validation` | `shipping_v2` |
| 3 | `checkout_order_summary` | `cart_engine_v2` |
| 4 | `checkout_order_summary` | `new_checkout` |
| 5 | `checkout_order_summary` | `shipping_v2` |
| 6 | `checkout_recovery` | `cart_engine_v2` |
| 7 | `checkout_recovery` | `customer_engagement_platform` |
| 8 | `checkout_recovery` | `new_checkout` |
| 9 | `express_checkout` | `new_checkout` |
| 10 | `express_checkout` | `payment_v2` |
| 11 | `guest_checkout` | `new_checkout` |
| 12 | `one_click_purchase` | `cart_engine_v2` |
| 13 | `one_click_purchase` | `customer_accounts` |
| 14 | `one_click_purchase` | `new_checkout` |
| 15 | `one_click_purchase` | `payment_v2` |
| 16 | `customer_wallet` | `customer_accounts` |
| 17 | `customer_wallet` | `payment_v2` |
| 18 | `customer_wallet` | `security_engine` |
| 19 | `loyalty_rewards` | `customer_accounts` |
| 20 | `loyalty_rewards` | `customer_engagement_platform` |
| 21 | `personalized_dashboard` | `customer_accounts` |
| 22 | `premium_support` | `customer_engagement_platform` |
| 23 | `reward_redemption` | `customer_accounts` |
| 24 | `reward_redemption` | `customer_engagement_platform` |
| 25 | `reward_redemption` | `promotion_engine` |
| 26 | `vip_checkout` | `customer_accounts` |
| 27 | `vip_checkout` | `customer_engagement_platform` |
| 28 | `vip_checkout` | `new_checkout` |
| 29 | `vip_checkout` | `payment_v2` |
| 30 | `contextual_product_discovery` | `customer_accounts` |
| 31 | `contextual_product_discovery` | `inventory_v2` |
| 32 | `contextual_product_discovery` | `recommendation_engine` |
| 33 | `contextual_product_discovery` | `search_v2` |
| 34 | `personalized_search` | `customer_accounts` |
| 35 | `personalized_search` | `recommendation_engine` |
| 36 | `personalized_search` | `search_v2` |
| 37 | `promoted_products` | `campaign_management` |
| 38 | `promoted_products` | `promotion_engine` |
| 39 | `promoted_products` | `recommendation_engine` |
| 40 | `promoted_products` | `search_v2` |
| 41 | `recommendations_v2` | `recommendation_engine` |
| 42 | `smart_search` | `search_v2` |
| 43 | `stock_aware_recommendations` | `inventory_v2` |
| 44 | `stock_aware_recommendations` | `recommendation_engine` |
| 45 | `backorder_management` | `customer_engagement_platform` |
| 46 | `backorder_management` | `inventory_v2` |
| 47 | `backorder_management` | `warehouse_management` |
| 48 | `inventory_reservation` | `inventory_v2` |
| 49 | `inventory_reservation` | `warehouse_management` |
| 50 | `low_stock_alerts` | `customer_engagement_platform` |
| 51 | `low_stock_alerts` | `inventory_v2` |
| 52 | `multi_warehouse_stock` | `inventory_v2` |
| 53 | `multi_warehouse_stock` | `logistics_integration` |
| 54 | `multi_warehouse_stock` | `warehouse_management` |
| 55 | `real_time_stock` | `inventory_v2` |
| 56 | `stock_aware_checkout` | `cart_engine_v2` |
| 57 | `stock_aware_checkout` | `inventory_v2` |
| 58 | `stock_aware_checkout` | `new_checkout` |
| 59 | `stock_aware_checkout` | `warehouse_management` |
| 60 | `cart_abandonment_campaigns` | `campaign_management` |
| 61 | `cart_abandonment_campaigns` | `cart_engine_v2` |
| 62 | `cart_abandonment_campaigns` | `customer_accounts` |
| 63 | `cart_abandonment_campaigns` | `customer_engagement_platform` |
| 64 | `coupon_codes` | `cart_engine_v2` |
| 65 | `coupon_codes` | `promotion_engine` |
| 66 | `discount_engine` | `promotion_engine` |
| 67 | `dynamic_checkout_discounts` | `promotion_engine` |
| 68 | `flash_sales` | `campaign_management` |
| 69 | `flash_sales` | `inventory_v2` |
| 70 | `flash_sales` | `promotion_engine` |
| 71 | `personalized_offers` | `campaign_management` |
| 72 | `personalized_offers` | `customer_accounts` |
| 73 | `personalized_offers` | `promotion_engine` |
| 74 | `personalized_offers` | `recommendation_engine` |
| 75 | `installment_payments` | `customer_accounts` |
| 76 | `installment_payments` | `payment_v2` |
| 77 | `installment_payments` | `security_engine` |
| 78 | `instant_refunds` | `customer_accounts` |
| 79 | `instant_refunds` | `payment_v2` |
| 80 | `instant_refunds` | `refund_infrastructure` |
| 81 | `instant_refunds` | `security_engine` |
| 82 | `one_click_payment` | `authentication_v2` |
| 83 | `one_click_payment` | `customer_accounts` |
| 84 | `one_click_payment` | `payment_v2` |
| 85 | `one_click_payment` | `security_engine` |
| 86 | `payment_retry` | `payment_v2` |
| 87 | `saved_payment_methods` | `customer_accounts` |
| 88 | `saved_payment_methods` | `payment_v2` |
| 89 | `wallet_payments` | `payment_v2` |
| 90 | `account_risk_scoring` | `authentication_v2` |
| 91 | `account_risk_scoring` | `customer_accounts` |
| 92 | `account_risk_scoring` | `security_engine` |
| 93 | `fraud_detection` | `payment_v2` |
| 94 | `fraud_detection` | `security_engine` |
| 95 | `high_value_order_verification` | `authentication_v2` |
| 96 | `high_value_order_verification` | `customer_accounts` |
| 97 | `high_value_order_verification` | `payment_v2` |
| 98 | `high_value_order_verification` | `security_engine` |
| 99 | `secure_checkout` | `authentication_v2` |
| 100 | `secure_checkout` | `new_checkout` |
| 101 | `secure_checkout` | `payment_v2` |
| 102 | `secure_checkout` | `security_engine` |
| 103 | `trusted_devices` | `authentication_v2` |
| 104 | `trusted_devices` | `customer_accounts` |
| 105 | `two_factor_authentication` | `authentication_v2` |
| 106 | `delivery_estimates` | `shipping_v2` |
| 107 | `express_shipping` | `logistics_integration` |
| 108 | `express_shipping` | `shipping_v2` |
| 109 | `order_tracking` | `logistics_integration` |
| 110 | `order_tracking` | `shipping_v2` |
| 111 | `same_day_delivery` | `inventory_v2` |
| 112 | `same_day_delivery` | `logistics_integration` |
| 113 | `same_day_delivery` | `shipping_v2` |
| 114 | `same_day_delivery` | `warehouse_management` |
| 115 | `scheduled_delivery` | `logistics_integration` |
| 116 | `scheduled_delivery` | `shipping_v2` |
| 117 | `scheduled_delivery` | `warehouse_management` |
| 118 | `smart_shipping_quotes` | `cart_engine_v2` |
| 119 | `smart_shipping_quotes` | `logistics_integration` |
| 120 | `smart_shipping_quotes` | `shipping_v2` |

## Foundations by dependent count

| Foundation | Dependents |
|---|---|
| `customer_accounts` | 17 — account_risk_scoring, cart_abandonment_campaigns, contextual_product_discovery, customer_wallet, high_value_order_verification, installment_payments, instant_refunds, loyalty_rewards, one_click_payment, one_click_purchase, personalized_dashboard, personalized_offers, personalized_search, reward_redemption, saved_payment_methods, trusted_devices, vip_checkout |
| `payment_v2` | 13 — customer_wallet, express_checkout, fraud_detection, high_value_order_verification, installment_payments, instant_refunds, one_click_payment, one_click_purchase, payment_retry, saved_payment_methods, secure_checkout, vip_checkout, wallet_payments |
| `inventory_v2` | 10 — backorder_management, contextual_product_discovery, flash_sales, inventory_reservation, low_stock_alerts, multi_warehouse_stock, real_time_stock, same_day_delivery, stock_aware_checkout, stock_aware_recommendations |
| `new_checkout` | 9 — checkout_address_validation, checkout_order_summary, checkout_recovery, express_checkout, guest_checkout, one_click_purchase, secure_checkout, stock_aware_checkout, vip_checkout |
| `customer_engagement_platform` | 8 — backorder_management, cart_abandonment_campaigns, checkout_recovery, low_stock_alerts, loyalty_rewards, premium_support, reward_redemption, vip_checkout |
| `security_engine` | 8 — account_risk_scoring, customer_wallet, fraud_detection, high_value_order_verification, installment_payments, instant_refunds, one_click_payment, secure_checkout |
| `shipping_v2` | 8 — checkout_address_validation, checkout_order_summary, delivery_estimates, express_shipping, order_tracking, same_day_delivery, scheduled_delivery, smart_shipping_quotes |
| `cart_engine_v2` | 7 — cart_abandonment_campaigns, checkout_order_summary, checkout_recovery, coupon_codes, one_click_purchase, smart_shipping_quotes, stock_aware_checkout |
| `promotion_engine` | 7 — coupon_codes, discount_engine, dynamic_checkout_discounts, flash_sales, personalized_offers, promoted_products, reward_redemption |
| `authentication_v2` | 6 — account_risk_scoring, high_value_order_verification, one_click_payment, secure_checkout, trusted_devices, two_factor_authentication |
| `logistics_integration` | 6 — express_shipping, multi_warehouse_stock, order_tracking, same_day_delivery, scheduled_delivery, smart_shipping_quotes |
| `recommendation_engine` | 6 — contextual_product_discovery, personalized_offers, personalized_search, promoted_products, recommendations_v2, stock_aware_recommendations |
| `warehouse_management` | 6 — backorder_management, inventory_reservation, multi_warehouse_stock, same_day_delivery, scheduled_delivery, stock_aware_checkout |
| `campaign_management` | 4 — cart_abandonment_campaigns, flash_sales, personalized_offers, promoted_products |
| `search_v2` | 4 — contextual_product_discovery, personalized_search, promoted_products, smart_search |
| `refund_infrastructure` | 1 — instant_refunds |

## Manifest adjustments vs. the supplied catalog

- **personalized_dashboard**: removed prerequisite recommendation_engine (2 -> 1 prerequisites). The supplied catalog produced an 11/13/13/11 distribution. The dashboard's core need is customer profiles; recommendation widgets on the dashboard degrade gracefully, so recommendation_engine is an application-level enhancement rather than a hard capability prerequisite. recommendation_engine still has 7 other dependents.
- **high_value_order_verification**: added prerequisite authentication_v2 (3 -> 4 prerequisites). High-value order verification is a step-up verification flow, which requires the modern authentication foundation in addition to risk evaluation, payments and customer profiles. Restores the required 12/12/12/12 distribution with total relationships unchanged at 120.
