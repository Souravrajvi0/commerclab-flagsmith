import { cookies } from 'next/headers'
import Link from 'next/link'
import { db } from '@/lib/db/client'
import { cartItems, products } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export default async function CartPage() {
  const cookieStore = await cookies()
  const cartId = cookieStore.get('cl_cart')?.value
  if (!cartId) {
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
  const items = db.select().from(cartItems).where(eq(cartItems.cartId, cartId)).all()
  let total = 0
  const lines = items.map((item) => {
    const p = db.select().from(products).where(eq(products.id, item.productId)).get()
    const line = (p?.priceCents || 0) * item.quantity
    total += line
    return { item, p, line }
  })

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <h1 className="text-3xl font-bold text-stone-900">Your cart</h1>
      <ul className="divide-y divide-stone-100 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
        {lines.map(({ item, p, line }) => (
          <li key={item.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
            <div>
              <p className="font-medium text-stone-900">{p?.name ?? item.productId}</p>
              <p className="text-sm text-stone-500">Qty {item.quantity}</p>
            </div>
            <p className="text-lg font-semibold text-sky-700">${(line / 100).toFixed(2)}</p>
          </li>
        ))}
      </ul>
      <div className="glass-panel flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <p className="text-sm text-stone-500">Subtotal</p>
          <p className="text-2xl font-bold text-stone-900">${(total / 100).toFixed(2)}</p>
        </div>
        <Link href="/checkout" className="btn-primary">
          Checkout
        </Link>
      </div>
    </div>
  )
}