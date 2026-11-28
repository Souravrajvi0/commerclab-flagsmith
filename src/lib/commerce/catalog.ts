import { db } from '@/lib/db/client'
import { cartItems, products } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { groupCartLines, type PricingInputLine } from './pricing'

export const LOW_STOCK_THRESHOLD = 8

export type Product = typeof products.$inferSelect

export function allProducts(): Product[] {
  return db.select().from(products).all()
}

/** Deterministic "recommendations": same category first (excluding the product), then top rated. */
export function recommendationsFor(product: Product | null, limit = 4): Product[] {
  const rows = allProducts().filter((p) => !product || p.id !== product.id)
  return rows
    .sort((a, b) => {
      const ca = product && a.category === product.category ? 1 : 0
      const cb = product && b.category === product.category ? 1 : 0
      return cb - ca || b.rating - a.rating || b.reviewCount - a.reviewCount || a.id.localeCompare(b.id)
    })
    .slice(0, limit)
}

export function flashSaleProducts(limit = 4): Product[] {
  return allProducts()
    .filter((p) => (p.discountPct ?? 0) > 0)
    .sort((a, b) => (b.discountPct ?? 0) - (a.discountPct ?? 0) || b.rating - a.rating)
    .slice(0, limit)
}

export function categoryCounts(): Record<string, number> {
  const out: Record<string, number> = {}
  for (const p of allProducts()) out[p.category] = (out[p.category] || 0) + 1
  return out
}

/** Cart rows joined with products, grouped per product, ready for buildQuote. */
export function cartPricingLines(cartId: string): PricingInputLine[] {
  const items = db.select().from(cartItems).where(eq(cartItems.cartId, cartId)).all()
  const lines: PricingInputLine[] = []
  for (const item of items) {
    const p = db.select().from(products).where(eq(products.id, item.productId)).get()
    if (!p) continue
    lines.push({
      productId: p.id,
      name: p.name,
      quantity: item.quantity,
      priceCents: p.priceCents,
      discountPct: p.discountPct ?? 0,
    })
  }
  return groupCartLines(lines)
}
