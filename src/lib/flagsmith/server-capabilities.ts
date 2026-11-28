import { evaluateFlagsForIdentity } from '@/lib/flagsmith/evaluate'
import {
  type Capabilities,
  type FlagProfile,
  parseFlagProfile,
  resolveCapabilities,
} from '@/lib/flags/capabilities'

export const STOREFRONT_IDENTITY = 'storefront-guest'

export function getFlagProfile(): FlagProfile {
  return parseFlagProfile(process.env.COMMERCELAB_FLAG_PROFILE)
}

export type ServerCapabilities = {
  profile: FlagProfile
  caps: Capabilities
  values: Record<string, string | number | boolean | null>
  source: 'flagsmith' | 'fallback'
}

/** Effective capabilities for the current request (server components and route handlers). */
export async function getServerCapabilities(): Promise<ServerCapabilities> {
  const profile = getFlagProfile()
  const envKey = process.env.FLAGSMITH_ENVIRONMENT_KEY || ''
  const { enabled, values, source } = await evaluateFlagsForIdentity(envKey, STOREFRONT_IDENTITY, {})
  return { profile, caps: resolveCapabilities(profile, enabled), values, source }
}
