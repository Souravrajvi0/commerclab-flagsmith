import { randomUUID } from 'crypto'
import { db } from '@/lib/db/client'
import { orders } from '@/lib/db/schema'
import { clearCart, getCartLines } from './cart'

export function placeStandardOrder(cartId: string, identityId: string) {
  const { lines, totalCents } = getCartLines(cartId)
  if (lines.length === 0) {
    return { ok: false as const, error: 'Your cart is empty.' }
  }
  const orderId = `ord-${randomUUID().slice(0, 8)}`
  db.insert(orders)
    .values({
      id: orderId,
      cartId,
      identityId,
      totalCents,
      status: 'placed',
      pipeline: 'standard',
      createdAt: new Date().toISOString(),
    })
    .run()
  clearCart(cartId)
  return { ok: true as const, orderId, totalCents }
}