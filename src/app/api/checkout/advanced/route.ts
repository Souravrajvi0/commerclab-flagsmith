import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import { runAdvancedCheckoutPipeline } from '@/lib/workflow/runPipeline'
import { evaluateFlagsForIdentity } from '@/lib/flagsmith/evaluate'
import { clearCart, getCartLines } from '@/lib/checkout/cart'
import { db } from '@/lib/db/client'
import { orders } from '@/lib/db/schema'

/** Legacy endpoint — prefer POST /api/checkout */
export async function POST(req: NextRequest) {
  const cookieStore = await cookies()
  const cartId = cookieStore.get('cl_cart')?.value
  if (!cartId) {
    return NextResponse.json({ error: 'Cart empty' }, { status: 400 })
  }
  const { totalCents } = getCartLines(cartId)
  const body = await req.json().catch(() => ({}))
  const identityId = String(body.identityId || 'storefront-guest')
  const traits = (body.traits || {}) as Record<string, string | number | boolean>
  const envKey = process.env.FLAGSMITH_ENVIRONMENT_KEY || ''
  const { enabled } = await evaluateFlagsForIdentity(envKey, identityId, traits)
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
  }
  return NextResponse.json(result)
}