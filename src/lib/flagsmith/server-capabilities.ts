import { evaluateFlagsForIdentity } from '@/lib/flagsmith/evaluate'
import { type Capabilities, resolveCapabilities } from '@/lib/flags/capabilities'

export const STOREFRONT_IDENTITY = 'storefront-guest'

export type ServerCapabilities = {
  caps: Capabilities
  values: Record<string, string | number | boolean | null>
  source: 'flagsmith' | 'fallback'
}

/** Effective capabilities for the current request (server components and route handlers). */
export async function getServerCapabilities(): Promise<ServerCapabilities> {
  const envKey = process.env.FLAGSMITH_ENVIRONMENT_KEY || ''
  const { enabled, values, source } = await evaluateFlagsForIdentity(envKey, STOREFRONT_IDENTITY, {})
  return { caps: resolveCapabilities(enabled), values, source }
}
