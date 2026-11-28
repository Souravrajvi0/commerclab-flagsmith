import { FLAGS } from '@/lib/flags/names'
import type { StageDefinition, StageId } from './types'

const cartValidation: StageDefinition = {
  id: 'cart_validation',
  flag: FLAGS.cartValidationV2,
  requires: [],
  async run(ctx) {
    if (!ctx.flagsEnabled[FLAGS.cartValidationV2]) {
      return { stageId: 'cart_validation', status: 'disabled', flag: FLAGS.cartValidationV2, message: 'Cart validation is disabled' }
    }
    return {
      stageId: 'cart_validation',
      status: 'completed',
      flag: FLAGS.cartValidationV2,
      data: { valid: true, cartId: ctx.cartId, subtotalCents: 0 },
    }
  },
}

const addressValidation: StageDefinition = {
  id: 'address_validation',
  flag: FLAGS.addressValidationV2,
  requires: ['cart_validation'],
  async run(ctx, inputs) {
    if (!ctx.flagsEnabled[FLAGS.addressValidationV2]) {
      return { stageId: 'address_validation', status: 'disabled', flag: FLAGS.addressValidationV2, message: 'Advanced checkout unavailable: address validation disabled' }
    }
    const cart = inputs.cart_validation as { valid?: boolean }
    if (!cart?.valid) {
      return { stageId: 'address_validation', status: 'blocked', flag: FLAGS.addressValidationV2, message: 'Cart validation did not complete' }
    }
    return {
      stageId: 'address_validation',
      status: 'completed',
      flag: FLAGS.addressValidationV2,
      data: { addressId: 'demo-addr-1', region: 'AU' },
    }
  },
}

const deliveryQuote: StageDefinition = {
  id: 'delivery_quote',
  flag: FLAGS.deliveryQuoteStageV2,
  requires: ['address_validation'],
  async run(ctx, inputs) {
    if (!ctx.flagsEnabled[FLAGS.deliveryQuoteStageV2]) {
      return { stageId: 'delivery_quote', status: 'disabled', flag: FLAGS.deliveryQuoteStageV2, message: 'Delivery quote stage disabled' }
    }
    const addr = inputs.address_validation as { addressId?: string }
    if (!addr?.addressId) {
      return { stageId: 'delivery_quote', status: 'blocked', flag: FLAGS.deliveryQuoteStageV2, message: 'Address validation required' }
    }
    return {
      stageId: 'delivery_quote',
      status: 'completed',
      flag: FLAGS.deliveryQuoteStageV2,
      data: { shippingCents: 990, method: 'standard' },
    }
  },
}

const taxCalculation: StageDefinition = {
  id: 'tax_calculation',
  flag: FLAGS.taxCalculationV2,
  requires: ['delivery_quote'],
  async run(ctx, inputs) {
    if (!ctx.flagsEnabled[FLAGS.taxCalculationV2]) {
      return { stageId: 'tax_calculation', status: 'disabled', flag: FLAGS.taxCalculationV2, message: 'Tax calculation disabled' }
    }
    const ship = inputs.delivery_quote as { shippingCents?: number }
    if (ship?.shippingCents === undefined) {
      return { stageId: 'tax_calculation', status: 'blocked', flag: FLAGS.taxCalculationV2, message: 'Delivery quote required' }
    }
    return {
      stageId: 'tax_calculation',
      status: 'completed',
      flag: FLAGS.taxCalculationV2,
      data: { taxCents: Math.round((ship.shippingCents + 5000) * 0.1), totalCents: 5000 + ship.shippingCents + Math.round((ship.shippingCents + 5000) * 0.1) },
    }
  },
}

const paymentAuthorization: StageDefinition = {
  id: 'payment_authorization',
  flag: FLAGS.paymentAuthorizationV2,
  requires: ['tax_calculation'],
  async run(ctx, inputs) {
    if (!ctx.flagsEnabled[FLAGS.paymentAuthorizationV2]) {
      return { stageId: 'payment_authorization', status: 'disabled', flag: FLAGS.paymentAuthorizationV2, message: 'Payment authorization disabled' }
    }
    if (!ctx.flagsEnabled[FLAGS.paymentV2]) {
      return { stageId: 'payment_authorization', status: 'blocked', flag: FLAGS.paymentAuthorizationV2, message: 'payment_v2 prerequisite not enabled' }
    }
    const totals = inputs.tax_calculation as { totalCents?: number }
    if (!totals?.totalCents) {
      return { stageId: 'payment_authorization', status: 'blocked', flag: FLAGS.paymentAuthorizationV2, message: 'Totals required' }
    }
    return {
      stageId: 'payment_authorization',
      status: 'completed',
      flag: FLAGS.paymentAuthorizationV2,
      data: { authId: `mock-auth-${Date.now()}`, approved: true },
    }
  },
}

const orderPlacement: StageDefinition = {
  id: 'order_placement',
  flag: FLAGS.orderPlacementV2,
  requires: ['payment_authorization'],
  async run(ctx, inputs) {
    if (!ctx.flagsEnabled[FLAGS.orderPlacementV2]) {
      return { stageId: 'order_placement', status: 'disabled', flag: FLAGS.orderPlacementV2, message: 'Order placement disabled' }
    }
    const auth = inputs.payment_authorization as { approved?: boolean }
    if (!auth?.approved) {
      return { stageId: 'order_placement', status: 'blocked', flag: FLAGS.orderPlacementV2, message: 'Payment authorization required' }
    }
    return {
      stageId: 'order_placement',
      status: 'completed',
      flag: FLAGS.orderPlacementV2,
      data: { orderId: `ORD-${Date.now()}`, cartId: ctx.cartId },
    }
  },
}

export const STAGE_ORDER: StageId[] = [
  'cart_validation',
  'address_validation',
  'delivery_quote',
  'tax_calculation',
  'payment_authorization',
  'order_placement',
]

export const STAGE_REGISTRY: Record<StageId, StageDefinition> = {
  cart_validation: cartValidation,
  address_validation: addressValidation,
  delivery_quote: deliveryQuote,
  tax_calculation: taxCalculation,
  payment_authorization: paymentAuthorization,
  order_placement: orderPlacement,
}

export function detectCycles(): string[] {
  const errors: string[] = []
  for (const id of STAGE_ORDER) {
    const def = STAGE_REGISTRY[id]
    for (const req of def.requires) {
      if (!STAGE_REGISTRY[req]) errors.push(`Missing stage ${req} required by ${id}`)
    }
  }
  return errors
}