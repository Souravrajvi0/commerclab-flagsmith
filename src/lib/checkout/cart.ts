import { db } from '@/lib/db/client'
import { cartItems, products } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export function getCartLines(cartId: string) {
  const items = db.select().from(cartItems).where(eq(cartItems.cartId, cartId)).all()
  let totalCents = 0
  const lines = items.map((item) => {
    const p = db.select().from(products).where(eq(products.id, item.productId)).get()
    const unit = p?.priceCents ?? 0
    const line = unit * item.quantity
    totalCents += line
    return { item, product: p, lineCents: line }
  })
  return { items, lines, totalCents }
}

export function clearCart(cartId: string) {
  db.delete(cartItems).where(eq(cartItems.cartId, cartId)).run()
}