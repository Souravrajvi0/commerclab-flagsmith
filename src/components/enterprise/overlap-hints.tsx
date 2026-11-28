'use client'

import { useCapability, useCapabilityValue, useFlagProfile } from '@/hooks/useCapability'
import { useEnterpriseCapability } from '@/hooks/useEnterpriseCapability'

type OverlapRow = {
  surface: 'cart' | 'home' | 'checkout'
  testId: string
  primaryLabel: string
  alternateLabel: string
  primaryOn: boolean
  alternateOn: boolean
  detail: string
}

function visibleHint(row: OverlapRow) {
  if (!row.alternateOn) return null
  const both = row.primaryOn && row.alternateOn
  return (
    <p
      data-testid={row.testId}
      className="rounded-lg border border-violet-200 bg-violet-50/80 px-3 py-2 text-xs leading-relaxed text-violet-900"
    >
      <span className="font-semibold text-violet-800">Overlap flag — </span>
      {both
        ? `${row.alternateLabel} is on with ${row.primaryLabel}. ${row.detail}`
        : `${row.alternateLabel} is driving behaviour (primary ${row.primaryLabel} is off). ${row.detail}`}
    </p>
  )
}

/** Bucket-three overlap callouts (enterprise profile only). */
export function OverlapHints({ surface }: { surface: 'cart' | 'home' | 'checkout' }) {
  const profile = useFlagProfile()
  const discountEngine = useCapability('discountEngine')
  const discountPct = useEnterpriseCapability('discountPercentage')
  const newCheckout = useCapability('newCheckout')
  const legacyPath = useEnterpriseCapability('legacyCheckoutPath')
  const shippingFlag = useEnterpriseCapability('shippingThresholdFlag')
  const shippingVal = useCapabilityValue('shippingThresholdFlag', '')
  const guestCheckout = useEnterpriseCapability('guestCheckout')
  const orderSummary = useEnterpriseCapability('checkoutOrderSummary')
  const smartQuotes = useEnterpriseCapability('smartShippingQuotes')
  const expressShipping = useCapability('expressShipping')
  const dynamicDiscounts = useEnterpriseCapability('dynamicCheckoutDiscounts')
  const promoted = useEnterpriseCapability('promotedProducts')
  const recs = useCapability('recommendationsV2')

  if (profile !== 'enterprise') return null

  const rows: OverlapRow[] = [
    {
      surface: 'cart',
      testId: 'overlap-discount',
      primaryLabel: 'discount_engine',
      alternateLabel: 'discount_percentage',
      primaryOn: discountEngine,
      alternateOn: discountPct,
      detail: 'Cart totals prefer discount_engine; discount_percentage applies a flat fallback % on sale SKUs.',
    },
    {
      surface: 'home',
      testId: 'overlap-shipping-threshold',
      primaryLabel: 'shipping_free_threshold (store legacy name)',
      alternateLabel: 'shipping_threshold',
      primaryOn: true,
      alternateOn: shippingFlag,
      detail: shippingVal ? `Free shipping over $${shippingVal} from flag value.` : 'Toggle shipping_threshold to set the hero threshold.',
    },
    {
      surface: 'checkout',
      testId: 'overlap-checkout-path',
      primaryLabel: 'new_checkout',
      alternateLabel: 'legacy_checkout',
      primaryOn: newCheckout,
      alternateOn: legacyPath,
      detail: 'When legacy_checkout is on it wins and shows the one-button flow even if new_checkout is on.',
    },
    {
      surface: 'checkout',
      testId: 'overlap-guest',
      primaryLabel: 'new_checkout contact step',
      alternateLabel: 'guest_checkout',
      primaryOn: newCheckout,
      alternateOn: guestCheckout,
      detail: 'Guest checkout choice is an extra surface on top of the modern checkout steps.',
    },
    {
      surface: 'checkout',
      testId: 'overlap-order-summary',
      primaryLabel: 'checkout totals',
      alternateLabel: 'checkout_order_summary',
      primaryOn: newCheckout,
      alternateOn: orderSummary,
      detail: 'Order summary block duplicates line items already shown in the main checkout panel.',
    },
    {
      surface: 'checkout',
      testId: 'overlap-smart-quotes',
      primaryLabel: 'express_shipping',
      alternateLabel: 'smart_shipping_quotes',
      primaryOn: expressShipping,
      alternateOn: smartQuotes,
      detail: 'Carrier quotes decorate shipping options; express still requires express_shipping.',
    },
    {
      surface: 'checkout',
      testId: 'overlap-dynamic-discounts',
      primaryLabel: 'discount_engine',
      alternateLabel: 'dynamic_checkout_discounts',
      primaryOn: discountEngine,
      alternateOn: dynamicDiscounts,
      detail: 'Surprise checkout discount line is cosmetic unless discount_engine is off and discount_percentage fills in.',
    },
    {
      surface: 'home',
      testId: 'overlap-promoted-recs',
      primaryLabel: 'recommendations_v2',
      alternateLabel: 'promoted_products',
      primaryOn: recs,
      alternateOn: promoted,
      detail: 'Sponsored row and recommendations can both appear on the homepage.',
    },
  ]

  const hits = rows.filter((r) => r.surface === surface).map(visibleHint).filter(Boolean)
  if (hits.length === 0) return null
  return <div className="space-y-2">{hits}</div>
}