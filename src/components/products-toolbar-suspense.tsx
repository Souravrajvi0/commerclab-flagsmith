import { Suspense } from 'react'
import { ProductsToolbar, type ToolbarProps } from './products-toolbar'

export function ProductsToolbarSuspense(props: ToolbarProps) {
  return (
    <Suspense fallback={<div className="h-12 animate-pulse rounded-xl bg-white/5" />}>
      <ProductsToolbar {...props} />
    </Suspense>
  )
}
