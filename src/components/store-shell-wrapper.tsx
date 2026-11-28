'use client'

import { Suspense } from 'react'
import { StoreShell } from './store-shell'

export function StoreShellWrapper({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="p-8 text-stone-500">Loading…</div>}>
      <StoreShell>{children}</StoreShell>
    </Suspense>
  )
}