'use client'

import { createContext, createElement, useContext, type ReactNode } from 'react'
import { useFlags } from 'flagsmith/react'
import { CAPABILITIES, type CapabilityId, type FlagProfile } from '@/lib/flags/capabilities'

const FlagProfileContext = createContext<FlagProfile>('store')

export function FlagProfileProvider({ profile, children }: { profile: FlagProfile; children: ReactNode }) {
  return createElement(FlagProfileContext.Provider, { value: profile }, children)
}

export function useFlagProfile(): FlagProfile {
  return useContext(FlagProfileContext)
}

/** Effective (prerequisite-aware) capability state from the browser SDK. Defaults to off until loaded. */
export function useCapability(cap: CapabilityId): boolean {
  const profile = useFlagProfile()
  const target = CAPABILITIES[cap][profile]
  const flags = useFlags(typeof target === 'string' ? [target] : [])
  if (typeof target === 'boolean') return target
  return Boolean(flags?.[target]?.enabled)
}

/** Remote-config value of an enabled capability, else the fallback. */
export function useCapabilityValue(cap: CapabilityId, fallback: string): string {
  const profile = useFlagProfile()
  const target = CAPABILITIES[cap][profile]
  const flags = useFlags(typeof target === 'string' ? [target] : [])
  if (typeof target !== 'string') return fallback
  const row = flags?.[target]
  if (!row?.enabled || row.value === null || row.value === undefined || row.value === '') return fallback
  return String(row.value)
}
