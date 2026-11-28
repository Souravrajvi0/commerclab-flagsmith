'use client'

import { useFlags } from 'flagsmith/react'
import { CAPABILITIES, type CapabilityId } from '@/lib/flags/capabilities'

/** Effective (prerequisite-aware) capability state from the browser SDK. Defaults to off until loaded. */
export function useCapability(cap: CapabilityId): boolean {
  const target = CAPABILITIES[cap].flag
  const flags = useFlags(typeof target === 'string' ? [target] : [])
  if (typeof target === 'boolean') return target
  return Boolean(flags?.[target]?.enabled)
}

/** Remote-config value of an enabled capability, else the fallback. */
export function useCapabilityValue(cap: CapabilityId, fallback: string): string {
  const target = CAPABILITIES[cap].flag
  const flags = useFlags(typeof target === 'string' ? [target] : [])
  if (typeof target !== 'string') return fallback
  const row = flags?.[target]
  if (!row?.enabled || row.value === null || row.value === undefined || row.value === '') return fallback
  return String(row.value)
}
