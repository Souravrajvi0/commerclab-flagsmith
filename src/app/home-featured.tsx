import Link from 'next/link'
import { db } from '@/lib/db/client'
import { products } from '@/lib/db/schema'
import { ProductCard, cardDisplayFrom } from '@/components/product-card'
import { flashSaleProducts, recommendationsFor } from '@/lib/commerce/catalog'
import { getServerCapabilities } from '@/lib/flagsmith/server-capabilities'

export async function HomeFeatured() {
  const { caps } = await getServerCapabilities()
  const display = cardDisplayFrom(caps)
  const featured = db.select().from(products).limit(6).all()
  const flash = caps.flashSales ? flashSaleProducts(3) : []
  const recs = caps.recommendationsV2
    ? recommendationsFor(null, 3, { hideOutOfStock: caps.stockAwareRecommendations })
    : []

  return (
    <>
      {flash.length > 0 && (
        <section data-testid="flash-sale-strip" className="mt-14">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Flash sale</p>
            <h2 className="text-2xl font-bold text-stone-900">Deepest discounts right now</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {flash.map((p) => (
              <ProductCard key={p.id} product={p} display={display} />
            ))}
          </div>
          {!caps.salePriceDisplay && (
            <p className="mt-3 text-xs text-stone-500">Sale prices are applied at checkout when the discount engine is enabled.</p>
          )}
        </section>
      )}

      {recs.length > 0 && (
        <section data-testid="home-recommendations" className="mt-14">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Recommended for you</p>
            <h2 className="text-2xl font-bold text-stone-900">Top-rated across the store</h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recs.map((p) => (
              <ProductCard key={p.id} product={p} display={display} />
            ))}
          </div>
        </section>
      )}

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
            <ProductCard key={p.id} product={p} display={display} />
          ))}
        </div>
      </section>
    </>
  )
}
