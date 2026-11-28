import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core'

export const products = sqliteTable('products', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  brand: text('brand').notNull(),
  priceCents: integer('price_cents').notNull(),
  discountPct: integer('discount_pct').default(0),
  rating: real('rating').notNull(),
  reviewCount: integer('review_count').notNull(),
  stock: integer('stock').notNull(),
  imageUrl: text('image_url').notNull(),
  tags: text('tags').notNull(),
})

export const cartItems = sqliteTable('cart_items', {
  id: text('id').primaryKey(),
  cartId: text('cart_id').notNull(),
  productId: text('product_id').notNull(),
  quantity: integer('quantity').notNull(),
})

export const orders = sqliteTable('orders', {
  id: text('id').primaryKey(),
  cartId: text('cart_id').notNull(),
  identityId: text('identity_id').notNull(),
  totalCents: integer('total_cents').notNull(),
  status: text('status').notNull(),
  pipeline: text('pipeline').notNull(),
  createdAt: text('created_at').notNull(),
})
export const orderDetails = sqliteTable('order_details', {
  orderId: text('order_id').primaryKey(),
  details: text('details').notNull(),
  createdAt: text('created_at').notNull(),
})
