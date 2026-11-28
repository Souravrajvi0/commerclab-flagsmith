import { createFlagsmithInstance } from 'flagsmith/isomorphic'
import { FLAGS } from '@/lib/flags/names'

export type IdentityTraits = Record<string, string | number | boolean>

export type FlagEvaluation = {
  enabled: Record<string, boolean>
  values: Record<string, string | number | boolean | null>
  /** 'flagsmith' when flags were served by Flagsmith, 'fallback' when conservative defaults were used. */
  source: 'flagsmith' | 'fallback'
}

const EVAL_TIMEOUT_MS = Number(process.env.FLAGSMITH_EVAL_TIMEOUT_MS || 2500)

const emptyState = (): FlagEvaluation => ({ enabled: {}, values: {}, source: 'fallback' })

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`Flagsmith evaluation timed out after ${ms}ms`)), ms)
    p.then(
      (v) => {
        clearTimeout(t)
        resolve(v)
      },
      (e) => {
        clearTimeout(t)
        reject(e)
      },
    )
  })
}

/**
 * Effective flag evaluation through the Flagsmith SDK (server side).
 *
 * The SDK returns what the Flagsmith flags/identities API serves, i.e. the *effective* state
 * after native prerequisite evaluation. We never read raw admin configuration here.
 *
 * Without traits the environment flags endpoint is used (same as the browser SDK, so server and
 * client agree); with traits the identity endpoint is used.
 *
 * On any failure or timeout every flag resolves to disabled (conservative fallback): the basic
 * store keeps working and no restricted capability is switched on by accident.
 */
export async function evaluateFlagsForIdentity(
  environmentKey: string,
  identityId: string,
  traits: IdentityTraits,
): Promise<FlagEvaluation> {
  if (!environmentKey) return emptyState()
  const apiUrl = process.env.FLAGSMITH_API_URL || 'http://127.0.0.1:8000/api/v1/'
  try {
    const client = createFlagsmithInstance()
    const useIdentity = Object.keys(traits).length > 0
    await withTimeout(
      client.init({
        environmentID: environmentKey,
        api: apiUrl.replace(/\/?$/, '/'),
        ...(useIdentity ? { identity: identityId, traits } : {}),
        enableAnalytics: false,
      }),
      EVAL_TIMEOUT_MS,
    )
    const enabled: Record<string, boolean> = {}
    const values: Record<string, string | number | boolean | null> = {}
    const all = (client.getAllFlags?.() || {}) as Record<string, { enabled?: boolean; value?: unknown }>
    for (const [name, row] of Object.entries(all)) {
      enabled[name] = Boolean(row?.enabled)
      values[name] = normaliseValue(row?.value)
    }
    // Legacy names are always present in the map (false when the project lacks them).
    for (const name of Object.values(FLAGS)) {
      if (!(name in enabled)) {
        enabled[name] = client.hasFeature(name)
        values[name] = normaliseValue(client.getValue(name))
      }
    }
    return { enabled, values, source: 'flagsmith' }
  } catch (e) {
    console.error('Flagsmith evaluation failed — using conservative defaults (all optional capabilities off)', e)
    return emptyState()
  }
}

function normaliseValue(v: unknown): string | number | boolean | null {
  if (v === undefined || v === null) return null
  if (typeof v === 'object') return JSON.stringify(v)
  return v as string | number | boolean
}
