import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { placeStandardOrder } from '@/lib/checkout/placeOrder'
import { clearCart, getCartLines } from '@/lib/checkout/cart'
import { CheckoutRequest, runEnterpriseCheckout } from '@/lib/checkout/enterprise'
import { evaluateFlagsForIdentity } from '@/lib/flagsmith/evaluate'
import { getFlagProfile, getServerCapabilities } from '@/lib/flagsmith/server-capabilities'
import { runAdvancedCheckoutPipeline } from '@/lib/workflow/runPipeline'
import { FLAGS } from '@/lib/flags/names'
import { db } from '@/lib/db/client'
import { orders } from '@/lib/db/schema'

export async function POST(req: Request) {
  const cookieStore = await cookies()
  const cartId = cookieStore.get('cl_cart')?.value
  if (!cartId) {
    return NextResponse.json({ success: false, error: 'Your cart is empty.' }, { status: 400 })
  }

  if (getFlagProfile() === 'enterprise') {
    const { caps, source, values } = await getServerCapabilities()
    const modernCheckout = caps.newCheckout && !caps.legacyCheckoutPath
    if (!modernCheckout) {
      return legacyCheckout(cartId, { skipAdvanced: true })
    }
    const raw = await req.json().catch(() => ({}))
    const parsed = CheckoutRequest.safeParse(raw ?? {})
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid checkout request.' },
        { status: 400 },
      )
    }
    const result = runEnterpriseCheckout(cartId, parsed.data, caps, values)
    return NextResponse.json({ ...result.body, flagSource: source }, { status: result.status })
  }

  return legacyCheckout(cartId)
}

/** Original CommerceLab Store behaviour (store profile) — unchanged. */
async function legacyCheckout(cartId: string, opts?: { skipAdvanced?: boolean }) {
  const { totalCents } = getCartLines(cartId)
  if (totalCents <= 0) {
    return NextResponse.json({ success: false, error: 'Your cart is empty.' }, { status: 400 })
  }

  const envKey = process.env.FLAGSMITH_ENVIRONMENT_KEY || ''
  const identityId = 'storefront-guest'
  const { enabled } = await evaluateFlagsForIdentity(envKey, identityId, {})

  if (!opts?.skipAdvanced && enabled[FLAGS.newCheckout]) {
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
