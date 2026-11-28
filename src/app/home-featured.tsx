import Link from 'next/link'
import { db } from '@/lib/db/client'
import { products } from '@/lib/db/schema'
import { ProductCard } from '@/components/product-card'

export function HomeFeatured() {
  const featured = db.select().from(products).limit(6).all()

  return (
    <section className="mt-14">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-stone-900">Staff picks</h2>
          <p className="mt-1 text-stone-500">Fresh from the catalog</p>
        </div>
        <Link href="/products" className="text-sm font-semibold text-sky-600 hover:text-sky-500">
          See everything →
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  )
}