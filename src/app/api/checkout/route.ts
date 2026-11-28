import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { placeStandardOrder } from '@/lib/checkout/placeOrder'
import { clearCart, getCartLines } from '@/lib/checkout/cart'
import { evaluateFlagsForIdentity } from '@/lib/flagsmith/evaluate'
import { runAdvancedCheckoutPipeline } from '@/lib/workflow/runPipeline'
import { FLAGS } from '@/lib/flags/names'
import { db } from '@/lib/db/client'
import { orders } from '@/lib/db/schema'
export async function POST() {
  const cookieStore = await cookies()
  const cartId = cookieStore.get('cl_cart')?.value
  if (!cartId) {
    return NextResponse.json({ success: false, error: 'Your cart is empty.' }, { status: 400 })
  }
  const { totalCents } = getCartLines(cartId)
  if (totalCents <= 0) {
    return NextResponse.json({ success: false, error: 'Your cart is empty.' }, { status: 400 })
  }

  const envKey = process.env.FLAGSMITH_ENVIRONMENT_KEY || ''
  const identityId = 'storefront-guest'
  const { enabled } = await evaluateFlagsForIdentity(envKey, identityId, {})

  if (enabled[FLAGS.newCheckout]) {
    const result = await runAdvancedCheckoutPipeline({
      cartId,
      identityId,
      flagsEnabled: enabled,
    })
    if (result.success && result.orderId) {
      db.insert(orders)
        .values({
          id: result.orderId,
          cartId,
          identityId,
          totalCents,
          status: 'placed',
          pipeline: 'advanced',
          createdAt: new Date().toISOString(),
        })
        .run()
      clearCart(cartId)
      return NextResponse.json({
        success: true,
        orderId: result.orderId,
        pipeline: 'advanced',
        totalCents,
      })
    }
    const message =
      result.stages.find((s) => s.message && (s.status === 'blocked' || s.status === 'disabled' || s.status === 'failed'))
        ?.message || 'Checkout could not be completed.'
    return NextResponse.json({ success: false, error: message, pipeline: 'advanced' }, { status: 422 })
  }

  const placed = placeStandardOrder(cartId, identityId)
  if (!placed.ok) {
    return NextResponse.json({ success: false, error: placed.error }, { status: 400 })
  }
  return NextResponse.json({
    success: true,
    orderId: placed.orderId,
    pipeline: 'standard',
    totalCents: placed.totalCents,
  })
}