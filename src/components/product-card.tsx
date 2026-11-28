import Image from 'next/image'
import Link from 'next/link'

export type ProductRow = {
  id: string
  slug: string
  name: string
  description: string
  category: string
  brand: string
  priceCents: number
  discountPct: number | null
  rating: number
  reviewCount: number
  stock: number
  imageUrl: string
}

export function ProductCard({ product }: { product: ProductRow }) {
  const price = product.priceCents / 100
  const sale =
    product.discountPct && product.discountPct > 0
      ? price * (1 - product.discountPct / 100)
      : null

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-md shadow-stone-200/40 transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg hover:shadow-sky-100/60"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        <Image
          src={product.imageUrl}
          alt={product.name}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {product.stock < 10 && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-950">
            Limited
          </span>
        )}
      </div>
      <div className="space-y-1.5 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-600">{product.category}</p>
        <h3 className="font-semibold text-stone-900 leading-snug group-hover:text-sky-700">{product.name}</h3>
        <p className="text-sm text-stone-500 line-clamp-2 leading-relaxed">{product.description}</p>
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-baseline gap-2">
            {sale ? (
              <>
                <span className="text-lg font-bold text-stone-900">${sale.toFixed(2)}</span>
                <span className="text-sm text-stone-400 line-through">${price.toFixed(2)}</span>
              </>
            ) : (
              <span className="text-lg font-bold text-stone-900">${price.toFixed(2)}</span>
            )}
          </div>
          <span className="text-xs font-medium text-amber-600">★ {product.rating.toFixed(1)}</span>
        </div>
      </div>
    </Link>
  )
}