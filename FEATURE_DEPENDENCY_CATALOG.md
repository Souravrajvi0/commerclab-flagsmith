# Feature dependency catalog (excerpt)

## Native Flagsmith prerequisites (examples)

| Dependent | Prerequisite | Notes |
|-----------|--------------|-------|
| express_checkout | new_checkout, payment_v2 | separate API edges |
| gift_checkout | gift_options, payment_v2 | |
| checkout_upsell | new_checkout, recommendations_v2 | |

## Application workflow (six stages)

| Stage flag | Requires prior stage output |
|------------|----------------------------|
| cart_validation_v2 | — |
| address_validation_v2 | cart validation |
| delivery_quote_stage_v2 | address |
| tax_calculation_v2 | delivery quote |
| payment_authorization_v2 | tax + payment_v2 enabled |
| order_placement_v2 | payment auth |

See `src/lib/workflow/registry.ts` for the single source of truth.