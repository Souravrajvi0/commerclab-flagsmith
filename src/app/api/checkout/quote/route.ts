import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { QuoteRequest, checkoutCapabilities, quoteForCart } from '@/lib/checkout/enterprise'
import { getServerCapabilities } from '@/lib/flagsmith/server-capabilities'

/** Server-computed checkout quote + the effective capabilities the checkout UI should offer. */
export async function POST(req: Request) {
  const cookieStore = await cookies()
  const cartId = cookieStore.get('cl_cart')?.value
  const raw = await req.json().catch(() => ({}))
  const parsed = QuoteRequest.safeParse(raw ?? {})
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid request' }, { status: 400 })
  }
  const { caps, source, profile, values } = await getServerCapabilities()
  const { quote, delivery } = cartId
    ? quoteForCart(cartId, caps, parsed.data.shippingMethod, parsed.data.coupon, values)
    : quoteForCart('', caps, 'standard', null, values)
  return NextResponse.json({
    profile,
    flagSource: source,
    capabilities: checkoutCapabilities(caps),
    quote,
    delivery,
  })
}
