import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { db } from '@/lib/db/client'
import { products } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export const dynamic = 'force-dynamic'

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const row = db.select().from(products).where(eq(products.slug, slug)).get()
  if (!row) notFound()
  const price = row.priceCents / 100

  return (
    <article className="space-y-6">
      <Link href="/products" className="text-sm font-medium text-sky-600 hover:text-sky-500">
        ← Back to shop
      </Link>
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-lg">
          <Image src={row.imageUrl} alt={row.name} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 50vw" priority />
        </div>
        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-600">{row.category}</p>
          <h1 className="text-3xl font-bold text-stone-900 md:text-4xl">{row.name}</h1>
          <p className="text-stone-500">{row.brand}</p>
          <p className="text-base leading-relaxed text-stone-600">{row.description}</p>
          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-bold text-stone-900">${price.toFixed(2)}</span>
            {row.discountPct ? (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                {row.discountPct}% off
              </span>
            ) : null}
          </div>
          <p className="text-sm text-stone-500">
            {row.stock} in stock · ★ {row.rating.toFixed(1)} ({row.reviewCount} reviews)
          </p>
          <form action="/api/cart" method="post" className="pt-2">
            <input type="hidden" name="productId" value={row.id} />
            <button type="submit" className="btn-primary w-full sm:w-auto">
              Add to cart
            </button>
          </form>
        </div>
      </div>
    </article>
  )
}