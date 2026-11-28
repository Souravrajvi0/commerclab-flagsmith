'use client'

import { LegacyCheckout } from '@/components/checkout/legacy-checkout'
import { EnterpriseCheckout } from '@/components/checkout/enterprise-checkout'
import { useFlagProfile } from '@/hooks/useCapability'

export default function CheckoutPage() {
  const profile = useFlagProfile()
  return profile === 'enterprise' ? <EnterpriseCheckout /> : <LegacyCheckout />
}
