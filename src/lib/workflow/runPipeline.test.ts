import { describe, expect, it } from 'vitest'
import { runAdvancedCheckoutPipeline } from './runPipeline'
import { FLAGS } from '@/lib/flags/names'
import { detectCycles } from './registry'

describe('workflow registry', () => {
  it('has no cycle detection errors', () => {
    expect(detectCycles()).toEqual([])
  })
})

describe('six-stage pipeline', () => {
  const allOn = Object.fromEntries(Object.values(FLAGS).map((f) => [f, true]))

  it('completes when all stage flags enabled', async () => {
    const r = await runAdvancedCheckoutPipeline({
      cartId: 'c1',
      identityId: 'i1',
      flagsEnabled: allOn,
    })
    expect(r.success).toBe(true)
    expect(r.stages).toHaveLength(6)
    expect(r.orderId).toBeTruthy()
  })

  it('blocks when address_validation_v2 disabled', async () => {
    const flags = { ...allOn, [FLAGS.addressValidationV2]: false }
    const r = await runAdvancedCheckoutPipeline({
      cartId: 'c1',
      identityId: 'i1',
      flagsEnabled: flags,
    })
    expect(r.success).toBe(false)
    expect(r.stages.some((s) => s.stageId === 'address_validation' && s.status === 'disabled')).toBe(true)
  })
})