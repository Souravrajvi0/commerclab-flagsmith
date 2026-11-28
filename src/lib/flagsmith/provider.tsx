'use client'

import flagsmith from 'flagsmith'
import { FlagsmithProvider } from 'flagsmith/react'
import { ReactNode, useEffect, useMemo } from 'react'

type Props = {
  environmentId: string
  apiUrl: string
  identityId: string
  traits: Record<string, string | number | boolean>
  children: ReactNode
}

export function CommerceFlagsmithProvider({ environmentId, apiUrl, identityId, traits, children }: Props) {
  const api = apiUrl.replace(/\/?$/, '/')

  const initOpts = useMemo(() => {
    if (!environmentId) return null
    const base = { environmentID: environmentId, api, enableAnalytics: false as const }
    if (Object.keys(traits).length === 0) return base
    return { ...base, identity: identityId, traits }
  }, [environmentId, api, identityId, traits])

  useEffect(() => {
    if (!initOpts) return
    flagsmith.init(initOpts).catch((e) => {
      console.error('Flagsmith init failed', e)
    })
  }, [initOpts])

  return <FlagsmithProvider flagsmith={flagsmith}>{children}</FlagsmithProvider>
}