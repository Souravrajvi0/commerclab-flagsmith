'use client'

import { useFlags } from 'flagsmith/react'
import { FLAGS, type FlagName } from '@/lib/flags/names'
import { FLAG_BOOLEAN_DEFAULTS, FLAG_VALUE_DEFAULTS } from '@/lib/flags/defaults'

export function useFlag(name: FlagName): boolean {
  const flags = useFlags([name])
  const row = flags?.[name]
  if (!row) return FLAG_BOOLEAN_DEFAULTS[name] ?? false
  return Boolean(row.enabled)
}

export function useFlagValue(name: FlagName, fallback: string): string {
  const flags = useFlags([name])
  const row = flags?.[name]
  const defaultVal = FLAG_VALUE_DEFAULTS[name] ?? fallback
  if (!row?.enabled) return defaultVal
  const v = row.value
  if (v === null || v === undefined || v === '') return defaultVal
  return String(v)
}

export { FLAGS }