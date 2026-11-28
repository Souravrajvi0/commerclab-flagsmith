import { createFlagsmithInstance } from 'flagsmith/isomorphic'
import { FLAGS } from '@/lib/flags/names'

export type IdentityTraits = Record<string, string | number | boolean>

const emptyState = () => ({
  enabled: {} as Record<string, boolean>,
  values: {} as Record<string, string | number | boolean | null>,
})

export async function evaluateFlagsForIdentity(
  environmentKey: string,
  identityId: string,
  traits: IdentityTraits,
): Promise<{ enabled: Record<string, boolean>; values: Record<string, string | number | boolean | null> }> {
  if (!environmentKey) return emptyState()
  const apiUrl = process.env.FLAGSMITH_API_URL || 'http://127.0.0.1:8000/api/v1/'
  try {
    const client = createFlagsmithInstance()
    await client.init({
      environmentID: environmentKey,
      api: apiUrl,
      identity: identityId,
      traits,
      enableAnalytics: false,
    })
    const enabled: Record<string, boolean> = {}
    const values: Record<string, string | number | boolean | null> = {}
    for (const name of Object.values(FLAGS)) {
      enabled[name] = client.hasFeature(name)
      const v = client.getValue(name)
      values[name] =
        v === undefined || v === null
          ? null
          : typeof v === 'object'
            ? JSON.stringify(v)
            : (v as string | number | boolean)
    }
    return { enabled, values }
  } catch (e) {
    console.error('Flagsmith evaluate failed (fail-open)', e)
    return emptyState()
  }
}