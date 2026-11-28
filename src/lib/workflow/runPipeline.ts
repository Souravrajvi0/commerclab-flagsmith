import { STAGE_ORDER, STAGE_REGISTRY } from './registry'
import type { StageResult, WorkflowContext } from './types'

export async function runAdvancedCheckoutPipeline(ctx: WorkflowContext): Promise<{
  success: boolean
  stages: StageResult[]
  orderId?: string
}> {
  const stages: StageResult[] = []
  const inputs: Record<string, unknown> = {}

  for (const stageId of STAGE_ORDER) {
    const def = STAGE_REGISTRY[stageId]
    for (const req of def.requires) {
      const prior = stages.find((s) => s.stageId === req)
      if (!prior || prior.status !== 'completed') {
        stages.push({
          stageId,
          status: 'skipped',
          flag: def.flag,
          message: `Blocked: upstream ${req} not completed`,
        })
        return { success: false, stages }
      }
    }
    const result = await def.run(ctx, inputs as never)
    stages.push(result)
    if (result.status === 'disabled' || result.status === 'blocked' || result.status === 'failed') {
      return { success: false, stages }
    }
    if (result.data !== undefined) inputs[stageId] = result.data
  }

  const placed = stages.find((s) => s.stageId === 'order_placement')
  const orderId = (placed?.data as { orderId?: string })?.orderId
  return { success: true, stages, orderId }
}