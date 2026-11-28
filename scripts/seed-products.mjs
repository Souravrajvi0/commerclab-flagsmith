import Database from 'better-sqlite3'
import { randomUUID } from 'crypto'
import path from 'path'
import fs from 'fs'

const categories = [
  ['Electronics', ['Aurora Phone', 'Nimbus Tablet', 'Pulse Earbuds', 'Volt Charger', 'Pixel Watch', 'Core Keyboard', 'Beam Speaker', 'Link Hub', 'Nova Drone', 'Zen Monitor']],
  ['Fashion', ['Linen Jacket', 'Stride Sneakers', 'Cedar Tote', 'Mist Scarf', 'Harbor Denim', 'Summit Boots', 'Coral Dress', 'Azure Polo', 'Drift Cap', 'Frost Gloves']],
  ['Home', ['Haven Lamp', 'Canyon Mug', 'Breeze Fan', 'Cedar Shelf', 'Slate Planter', 'Meadow Throw', 'Olive Kettle', 'Grove Basket', 'Pine Chair', 'Dusk Clock']],
  ['Beauty', ['Glow Serum', 'Silk Shampoo', 'Pearl Mask', 'Bloom Perfume', 'Lush Cream', 'Aura Oil', 'Velvet Lip', 'Pure Toner', 'Radiant SPF', 'Calm Balm']],
  ['Sports', ['Trail Pack', 'Peak Mat', 'Flow Bottle', 'Swift Rope', 'Agile Bands', 'Storm Tent', 'Glide Skate', 'Pulse Ball', 'Ridge Helmet', 'Firm Grips']],
  ['Books', ['Atlas Journal', 'Logic Puzzle', 'Chef Cards', 'Sky Atlas', 'Code Craft', 'Myth Tales', 'Green Cook', 'Photo Guide', 'Mind Maps', 'Star Chart']],
]

const brands = ['Northline', 'Westfold', 'Brightlane', 'Openfield', 'Silver & Co']
const dbPath = process.env.SQLITE_PATH || path.join(process.cwd(), 'data', 'commercelab.db')
fs.mkdirSync(path.dirname(dbPath), { recursive: true })
const db = new Database(dbPath)
db.exec(`
CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
  description TEXT NOT NULL, category TEXT NOT NULL, brand TEXT NOT NULL,
  price_cents INTEGER NOT NULL, discount_pct INTEGER DEFAULT 0,
  rating REAL NOT NULL, review_count INTEGER NOT NULL, stock INTEGER NOT NULL,
  image_url TEXT NOT NULL, tags TEXT NOT NULL
);
`)

const insert = db.prepare(`INSERT OR REPLACE INTO products VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
let n = 0
for (const [cat, names] of categories) {
  for (const name of names) {
    n++
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    const id = `p-${n}`
    const price = 1999 + (n % 40) * 250
    insert.run(
      id,
      slug,
      name,
      `Demo ${name} for CommerceLab Ultimate — category ${cat}.`,
      cat,
      brands[n % brands.length],
      price,
      n % 5 === 0 ? 15 : 0,
      3.5 + (n % 15) / 10,
      10 + (n % 90),
      // every 7th product has low demo stock so low_stock_alerts has something to show
      n % 7 === 0 ? 2 + (n % 6) : 50 - (n % 20),
      // locally generated, category-matched artwork (src/app/product-images/[file]/route.ts)
      `/product-images/${slug}.svg`,
      `${cat},demo,flag-commerce`,
    )
  }
}
console.log(`Seeded ${n} products into ${dbPath}`)