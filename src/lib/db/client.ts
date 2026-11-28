import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import * as schema from './schema'
import path from 'path'
import fs from 'fs'

const dataDir = path.join(process.cwd(), 'data')
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true })

const dbPath = process.env.SQLITE_PATH || path.join(dataDir, 'commercelab.db')
const sqlite = new Database(dbPath)
sqlite.exec(`
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
  description TEXT NOT NULL, category TEXT NOT NULL, brand TEXT NOT NULL,
  price_cents INTEGER NOT NULL, discount_pct INTEGER DEFAULT 0,
  rating REAL NOT NULL, review_count INTEGER NOT NULL, stock INTEGER NOT NULL,
  image_url TEXT NOT NULL, tags TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS cart_items (
  id TEXT PRIMARY KEY, cart_id TEXT NOT NULL, product_id TEXT NOT NULL, quantity INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, cart_id TEXT NOT NULL, identity_id TEXT NOT NULL,
  total_cents INTEGER NOT NULL, status TEXT NOT NULL, pipeline TEXT NOT NULL, created_at TEXT NOT NULL
);
-- additive: per-order details for the Enterprise checkout (shipping, payment, discounts, flags used)
CREATE TABLE IF NOT EXISTS order_details (
  order_id TEXT PRIMARY KEY, details TEXT NOT NULL, created_at TEXT NOT NULL
);
`)

export const db = drizzle(sqlite, { schema })
export { sqlite }