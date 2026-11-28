import { ProductCard, cardDisplayFrom } from '@/components/product-card'
import { ProductsToolbarSuspense } from '@/components/products-toolbar-suspense'
import { allProducts, categoryCounts } from '@/lib/commerce/catalog'
import { basicSearch, smartSearch } from '@/lib/commerce/search'
import { getServerCapabilities } from '@/lib/flagsmith/server-capabilities'
import { PersonalizedSearchNote, PromotedProductsRow } from '@/components/enterprise/product-surfaces'

export const dynamic = 'force-dynamic'

const CATEGORIES = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports', 'Books']

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>
}) {
  const { category, q } = await searchParams
  const { caps } = await getServerCapabilities()
  let rows = allProducts()
  if (category) rows = rows.filter((r) => r.category === category)
  let searchNote: string | null = null
  if (q) {
    if (caps.smartSearch) {
      const hits = smartSearch(rows, q)
      rows = hits.map((h) => h.product)
      const fields = new Set(hits.flatMap((h) => h.matchedFields))
      searchNote = `Smart search · ranked by relevance${fields.size ? ` · matched ${[...fields].join(', ')}` : ''}`
    } else {
      rows = basicSearch(rows, q)
    }
  }
  const display = cardDisplayFrom(caps)

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold text-stone-900">Shop</h1>
        <p className="mt-2 text-stone-500">{rows.length} products available</p>
        {searchNote && (
          <p data-testid="smart-search-note" className="mt-1 text-xs font-medium text-sky-700">
            {searchNote}
          </p>
        )}
        <PersonalizedSearchNote caps={caps} />
        {caps.searchV2 && (
          <p data-testid="search-v2-foundation" className="text-[10px] text-stone-400">
            search_v2 foundation on (gates smart_search when off in Flagsmith)
          </p>
        )}
      </header>
      <PromotedProductsRow caps={caps} names={rows.slice(0, 5).map((p) => p.name)} />
      <ProductsToolbarSuspense
        categories={CATEGORIES}
        activeCategory={category}
        query={q}
        variant={caps.categoryNavigationV2 ? 'tiles' : 'chips'}
        counts={caps.categoryNavigationV2 ? categoryCounts() : undefined}
        smartSearch={caps.smartSearch}
      />
      {rows.length === 0 ? (
        <div className="glass-panel p-10 text-center text-stone-500">Nothing here — try another filter.</div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {rows.map((p) => (
            <ProductCard key={p.id} product={p} display={display} />
          ))}
        </div>
      )}
    </div>
  )
}
