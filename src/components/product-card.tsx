import Image from 'next/image'
import Link from 'next/link'
import { isLocalSvg, productImageSrc } from '@/lib/commerce/images'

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

/** What the card may show, resolved server-side from effective flags. */
export type CardDisplay = {
  redesign?: boolean // product_card_redesign
  salePrice?: boolean // discount_engine (enterprise) / always (store)
  stockCount?: boolean // real_time_stock
  lowStock?: boolean // low_stock_alerts
  lowStockThreshold?: number
  inventoryBadges?: boolean // inventory_badges
  stockDisplayRedesign?: boolean // stock_display_redesign
}

const LEGACY_DISPLAY: CardDisplay = { salePrice: true, lowStock: true, lowStockThreshold: 10 }

function prices(product: ProductRow, showSale: boolean) {
  const price = product.priceCents / 100
  const sale =
    showSale && product.discountPct && product.discountPct > 0 ? price * (1 - product.discountPct / 100) : null
  return { price, sale }
}

function StockCountLine({ product, display }: { product: ProductRow; display: CardDisplay }) {
  if (!display.stockCount) return null
  const redesign = display.stockDisplayRedesign
  return (
    <p className={redesign ? 'text-xs font-mono font-semibold uppercase tracking-wide text-indigo-700' : 'text-xs text-emerald-700'}>
      {product.stock} in stock{redesign ? ' · stock_display_redesign' : ''}
    </p>
  )
}

export function ProductCard({ product, display = LEGACY_DISPLAY }: { product: ProductRow; display?: CardDisplay }) {
  const { price, sale } = prices(product, Boolean(display.salePrice))
  const threshold = display.lowStockThreshold ?? 8
  const low = Boolean(display.lowStock) && product.stock > 0 && product.stock <= threshold
  const img = productImageSrc(product.imageUrl)

  const badge =
    display.inventoryBadges && (
      <span data-testid="inventory-badge" className="absolute left-2 top-2 z-10 rounded bg-indigo-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
        {product.reviewCount > 50 ? 'Popular' : 'New'}
      </span>
    )

  if (display.redesign) {
    return (
      <div
        data-testid="product-card-redesign"
        className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm transition hover:shadow-lg"
      >
        <Link href={`/products/${product.slug}`} className="relative block aspect-square w-full overflow-hidden bg-stone-100">
          {badge}
          <Image src={img} alt={product.name} fill unoptimized={isLocalSvg(product.imageUrl)} className="object-cover transition duration-500 group-hover:scale-105" sizes="(max-width: 640px) 100vw, 33vw" />
          {sale && (
            <span className="absolute right-3 top-3 rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-bold text-white">
              −{product.discountPct}%
            </span>
          )}
          {low && (
            <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-amber-950">
              Only {product.stock} left
            </span>
          )}
        </Link>
        <div className="flex flex-1 flex-col gap-2 p-5">
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            <span>{product.brand}</span>
            <span className="text-amber-600">★ {product.rating.toFixed(1)} · {product.reviewCount}</span>
          </div>
          <Link href={`/products/${product.slug}`} className="text-lg font-semibold leading-snug text-stone-900 hover:text-sky-700">
            {product.name}
          </Link>
          <StockCountLine product={product} display={display} />
          <div className="mt-auto flex items-center justify-between gap-3 pt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-stone-900">${(sale ?? price).toFixed(2)}</span>
              {sale && <span className="text-sm text-stone-400 line-through">${price.toFixed(2)}</span>}
            </div>
            <form action="/api/cart" method="post">
              <input type="hidden" name="productId" value={product.id} />
              <button type="submit" className="rounded-xl bg-stone-900 px-3 py-2 text-xs font-semibold text-white hover:bg-stone-700">
                Add to cart
              </button>
            </form>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-md shadow-stone-200/40 transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-lg hover:shadow-sky-100/60"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        {badge}
        <Image
          src={img}
          alt={product.name}
          fill
          unoptimized={isLocalSvg(product.imageUrl)}
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
        {low && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-950">
            {display === LEGACY_DISPLAY ? 'Limited' : `Only ${product.stock} left`}
          </span>
        )}
      </div>
      <div className="space-y-1.5 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-600">{product.category}</p>
        <h3 className="font-semibold text-stone-900 leading-snug group-hover:text-sky-700">{product.name}</h3>
        <p className="text-sm text-stone-500 line-clamp-2 leading-relaxed">{product.description}</p>
        <StockCountLine product={product} display={display} />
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

/** Build card display options from resolved capabilities. */
export function cardDisplayFrom(caps: {
  productCardRedesign: boolean
  salePriceDisplay: boolean
  realTimeStock: boolean
  lowStockAlerts: boolean
  inventoryBadges?: boolean
  stockDisplayRedesign?: boolean
}): CardDisplay {
  return {
    redesign: caps.productCardRedesign,
    salePrice: caps.salePriceDisplay,
    stockCount: caps.realTimeStock,
    lowStock: caps.lowStockAlerts,
    lowStockThreshold: 8,
    inventoryBadges: caps.inventoryBadges,
    stockDisplayRedesign: caps.stockDisplayRedesign,
  }
}
