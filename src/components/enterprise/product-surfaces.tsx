import Link from 'next/link'
import type { Capabilities } from '@/lib/flags/capabilities'
import type { Product } from '@/lib/commerce/catalog'

export function ProductDetailGroupOne({
  caps,
  row,
}: {
  caps: Capabilities
  row: Product
}) {
  return (
    <div className="space-y-3">
      {caps.multiWarehouseStock && (
        <p data-testid="multi-warehouse-stock" className="text-sm text-stone-600">
          Ships from <span className="font-medium">Sydney DC</span> (demo) — multi_warehouse_stock
        </p>
      )}
      {caps.backorderManagement && row.stock === 0 && (
        <div data-testid="backorder-management" className="rounded-xl border border-stone-300 bg-stone-50 p-4 text-sm">
          Out of stock —{' '}
          <button type="button" className="font-semibold text-sky-700 underline">
            Notify when back (backorder_management)
          </button>
        </div>
      )}
      {caps.oneClickPurchase && row.stock > 0 && (
        <Link href="/checkout" data-testid="one-click-purchase" className="btn-secondary inline-flex w-full justify-center sm:w-auto">
          Buy now — one_click_purchase
        </Link>
      )}
    </div>
  )
}

export function PromotedProductsRow({ caps, names }: { caps: Capabilities; names: string[] }) {
  if (!caps.promotedProducts) return null
  return (
    <section data-testid="promoted-products" className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
      <h2 className="text-sm font-bold uppercase tracking-wide text-amber-800">Sponsored</h2>
      <p className="mt-1 text-sm text-amber-900">{names.slice(0, 3).join(', ')} — promoted_products</p>
    </section>
  )
}

export function PersonalizedSearchNote({ caps }: { caps: Capabilities }) {
  if (!caps.personalizedSearch) return null
  return (
    <p data-testid="personalized-search" className="mt-1 text-xs font-medium text-violet-700">
      Personalised ranking for you — personalized_search
    </p>
  )
}