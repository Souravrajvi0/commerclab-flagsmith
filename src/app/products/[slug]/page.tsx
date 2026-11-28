import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db/client'
import { products } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { ProductCard, cardDisplayFrom } from '@/components/product-card'
import { LOW_STOCK_THRESHOLD, recommendationsFor } from '@/lib/commerce/catalog'
import { estimateDelivery } from '@/lib/commerce/delivery'
import { isLocalSvg, productImageSrc } from '@/lib/commerce/images'
import { getServerCapabilities } from '@/lib/flagsmith/server-capabilities'
import { ProductDetailGroupOne } from '@/components/enterprise/product-surfaces'

export const dynamic = 'force-dynamic'

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const row = db.select().from(products).where(eq(products.slug, slug)).get()
  if (!row) notFound()
  const { caps, profile } = await getServerCapabilities()
  const price = row.priceCents / 100
  const sale = caps.salePriceDisplay && row.discountPct ? price * (1 - row.discountPct / 100) : null
  const low = caps.lowStockAlerts && row.stock > 0 && row.stock <= LOW_STOCK_THRESHOLD
  const recs = caps.recommendationsV2 ? recommendationsFor(row, 4, { hideOutOfStock: caps.stockAwareRecommendations }) : []
  const standard = caps.deliveryEstimates ? estimateDelivery('standard') : null
  const express = caps.deliveryEstimates && caps.expressShipping ? estimateDelivery('express') : null

  return (
    <article className="space-y-6">
      <Link href="/products" className="text-sm font-medium text-sky-600 hover:text-sky-500">
        ← Back to shop
      </Link>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lg">
          <Image src={productImageSrc(row.imageUrl)} alt={row.name} fill unoptimized={isLocalSvg(row.imageUrl)} className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority />
        </div>
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">{row.category}</p>
          <h1 className="text-3xl font-bold text-stone-900 md:text-4xl">{row.name}</h1>
          <p className="text-stone-500">{row.brand}</p>
          <p className="text-base leading-relaxed text-stone-600">{row.description}</p>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-stone-900">${(sale ?? price).toFixed(2)}</span>
            {sale !== null && <span className="text-lg text-stone-400 line-through">${price.toFixed(2)}</span>}
            {row.discountPct && caps.salePriceDisplay ? (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                {row.discountPct}% off
              </span>
            ) : null}
          </div>
          <p
            data-testid="stock-line"
            className={`text-sm ${caps.stockDisplayRedesign ? 'rounded-lg border border-indigo-100 bg-indigo-50/80 px-3 py-2 font-mono text-indigo-900' : 'text-stone-500'}`}
          >
            {caps.realTimeStock ? `${row.stock} in stock` : row.stock > 0 ? 'Available' : 'Currently unavailable'} · ★{' '}
            {row.rating.toFixed(1)} ({row.reviewCount} reviews)
          </p>
          {low && (
            <p data-testid="low-stock-alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900">
              Only {row.stock} left — order soon.
            </p>
          )}
          {standard && (
            <div data-testid="delivery-estimate" className="rounded-xl border border-sky-100 bg-sky-50/60 px-4 py-3 text-sm text-sky-900">
              <p>
                <span className="font-semibold">Standard delivery:</span> {standard.label}
              </p>
              {express && (
                <p>
                  <span className="font-semibold">Express delivery:</span> {express.label}
                </p>
              )}
            </div>
          )}
          <ProductDetailGroupOne caps={caps} row={row} />
          <form action="/api/cart" method="post" className="pt-2">
            <input type="hidden" name="productId" value={row.id} />
            <button type="submit" className="btn-primary w-full sm:w-auto">
              Add to cart
            </button>
          </form>
          {profile === 'enterprise' && !caps.discountEngine && row.discountPct ? (
            <p className="text-xs text-stone-400">Promotional pricing is currently not applied.</p>
          ) : null}
        </div>
      </div>

      {recs.length > 0 && (
        <section data-testid="product-recommendations" className="pt-10">
          <h2 className="mb-4 text-xl font-bold text-stone-900">You may also like</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recs.map((p) => (
              <ProductCard key={p.id} product={p} display={cardDisplayFrom(caps)} />
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
