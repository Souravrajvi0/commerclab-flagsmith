'use client'

import { CommerceFlagsmithProvider } from '@/lib/flagsmith/provider'
import { FlagProfileProvider } from '@/hooks/useCapability'
import type { FlagProfile } from '@/lib/flags/capabilities'
import { Suspense } from 'react'

export function FlagsmithRoot({
  children,
  environmentId,
  apiUrl,
  profile,
}: {
  children: React.ReactNode
  environmentId: string
  apiUrl: string
  profile: FlagProfile
}) {
  return (
    <Suspense fallback={<div className="p-8 text-stone-500">Loading…</div>}>
      <FlagProfileProvider profile={profile}>
        <CommerceFlagsmithProvider environmentId={environmentId} apiUrl={apiUrl} identityId="storefront-guest" traits={{}}>
          {children}
        </CommerceFlagsmithProvider>
      </FlagProfileProvider>
    </Suspense>
  )
}
