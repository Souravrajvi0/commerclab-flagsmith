'use client'

import { LegacyCheckout } from '@/components/checkout/legacy-checkout'
import { EnterpriseCheckout } from '@/components/checkout/enterprise-checkout'
import { OverlapHints } from '@/components/enterprise/overlap-hints'
import { useCapability, useFlagProfile } from '@/hooks/useCapability'
import { useEnterpriseCapability } from '@/hooks/useEnterpriseCapability'

export default function CheckoutPage() {
  const profile = useFlagProfile()
  const newCheckout = useCapability('newCheckout')
  const legacyPath = useEnterpriseCapability('legacyCheckoutPath')
  const modern = profile === 'enterprise' && newCheckout && !legacyPath

  return (
  <div className="space-y-4">
      <OverlapHints surface="checkout" />
      {modern ? <EnterpriseCheckout /> : <LegacyCheckout />}
    </div>
  )
}
