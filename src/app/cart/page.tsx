import { cookies } from 'next/headers'
import Link from 'next/link'
import { cartPricingLines } from '@/lib/commerce/catalog'
import { buildQuote, formatCents, toPricingCaps } from '@/lib/commerce/pricing'
import { OverlapHints } from '@/components/enterprise/overlap-hints'
import { getServerCapabilities, getFlagProfile } from '@/lib/flagsmith/server-capabilities'
import { CartFoundationNotes } from '@/components/enterprise/cart-foundation'

export const dynamic = 'force-dynamic'

export default async function CartPage() {
  const cookieStore = await cookies()
  const cartId = cookieStore.get('cl_cart')?.value
  const lines = cartId ? cartPricingLines(cartId) : []
  if (!cartId || lines.length === 0) {
    return (
      <div className="glass-panel mx-auto max-w-lg p-12 text-center">
        <p className="text-4xl">🛒</p>
        <h1 className="mt-4 text-2xl font-bold text-stone-900">Your cart is empty</h1>
        <p className="mt-2 text-stone-500">Pick something that makes you smile.</p>
        <Link href="/products" className="btn-primary mt-6 inline-flex">
          Go shopping
        </Link>
      </div>
    )
  }
  const { caps, values } = await getServerCapabilities()
  const profile = getFlagProfile()
  const quote = buildQuote({ lines, caps: toPricingCaps(caps, values) })

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-3xl font-bold text-stone-900">Your cart</h1>
      {profile === 'enterprise' && <CartFoundationNotes caps={caps} />}
      {profile === 'enterprise' && <OverlapHints surface="cart" />}
      <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        {quote.lines.map((l) => (
          <li key={l.productId} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-medium text-stone-900">{l.name}</p>
              <p className="text-sm text-stone-500">Qty {l.quantity}</p>
            </div>
            <div className="text-right">
              <p className="text-lg font-semibold text-sky-700">{formatCents(l.lineCents)}</p>
              {l.lineDiscountCents > 0 && (
                <p className="text-xs text-stone-400 line-through">{formatCents(l.lineListCents)}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="text-sm text-stone-500">Subtotal</p>
          <p className="text-2xl font-bold text-stone-900">{formatCents(quote.subtotalCents)}</p>
          {quote.productDiscountCents > 0 && (
            <p data-testid="cart-discount" className="text-sm font-medium text-emerald-700">
              You save {formatCents(quote.productDiscountCents)} with current promotions
            </p>
          )}
        </div>
        <Link href="/checkout" className="btn-primary">
          Checkout
        </Link>
      </div>
    </div>
  )
}
