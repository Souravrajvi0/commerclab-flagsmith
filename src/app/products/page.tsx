import { db } from '@/lib/db/client'
import { products } from '@/lib/db/schema'
import { ProductCard } from '@/components/product-card'
import { ProductsToolbarSuspense } from '@/components/products-toolbar-suspense'

export const dynamic = 'force-dynamic'

const CATEGORIES = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports', 'Books']

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>
}) {
  const { category, q } = await searchParams
  let rows = db.select().from(products).all()
  if (category) rows = rows.filter((r) => r.category === category)
  if (q) {
    const needle = q.toLowerCase()
    rows = rows.filter(
      (r) => r.name.toLowerCase().includes(needle) || r.brand.toLowerCase().includes(needle),
    )
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-stone-900">Shop</h1>
        <p className="mt-2 text-stone-500">{rows.length} products available</p>
      </header>
      <ProductsToolbarSuspense categories={CATEGORIES} activeCategory={category} query={q} />
      {rows.length === 0 ? (
        <div className="glass-panel p-10 text-center text-stone-500">Nothing here — try another filter.</div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}