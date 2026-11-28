'use client'

import { LegacyCheckout } from '@/components/checkout/legacy-checkout'
import { EnterpriseCheckout } from '@/components/checkout/enterprise-checkout'
import { useCapability } from '@/hooks/useCapability'

export default function CheckoutPage() {
  const modern = useCapability('newCheckout')
  return modern ? <EnterpriseCheckout /> : <LegacyCheckout />
}
