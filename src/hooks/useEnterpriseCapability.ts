'use client'

import { useFlagProfile, useCapability } from '@/hooks/useCapability'
import type { CapabilityId } from '@/lib/flags/capabilities'

/** Enterprise profile only — store port never shows group-one surfaces even if a flag were on. */
export function useEnterpriseCapability(cap: CapabilityId): boolean {
  const profile = useFlagProfile()
  const enabled = useCapability(cap)
  return profile === 'enterprise' && enabled
}