'use client'

import { CommerceFlagsmithProvider } from '@/lib/flagsmith/provider'
import { Suspense } from 'react'

export function FlagsmithRoot({
  children,
  environmentId,
  apiUrl,
}: {
  children: React.ReactNode
  environmentId: string
  apiUrl: string
}) {
  return (
    <Suspense fallback={<div className="p-8 text-stone-500">Loading…</div>}>
      <CommerceFlagsmithProvider environmentId={environmentId} apiUrl={apiUrl} identityId="storefront-guest" traits={{}}>
        {children}
      </CommerceFlagsmithProvider>
    </Suspense>
  )
}