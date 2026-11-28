import type { FlagName } from '@/lib/flags/names'

export type StageId =
  | 'cart_validation'
  | 'address_validation'
  | 'delivery_quote'
  | 'tax_calculation'
  | 'payment_authorization'
  | 'order_placement'

export type StageStatus = 'completed' | 'blocked' | 'disabled' | 'failed' | 'skipped'

export interface WorkflowContext {
  cartId: string
  identityId: string
  flagsEnabled: Record<string, boolean>
}

export interface StageResult<T = unknown> {
  stageId: StageId
  status: StageStatus
  flag: FlagName
  message?: string
  data?: T
}

export interface StageDefinition {
  id: StageId
  flag: FlagName
  requires: StageId[]
  run: (ctx: WorkflowContext, inputs: Record<StageId, unknown>) => Promise<StageResult<unknown>>
}