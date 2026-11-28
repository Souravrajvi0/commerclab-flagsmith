import { Suspense } from 'react'
import { ProductsToolbar } from './products-toolbar'

export function ProductsToolbarSuspense(props: {
  categories: string[]
  activeCategory?: string
  query?: string
}) {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded-xl bg-white/5" />}>
      <ProductsToolbar {...props} />
    </Suspense>
  )
}