'use client'

import Link from 'next/link'
import { useEnterpriseCapability } from '@/hooks/useEnterpriseCapability'

export function HomeGroupOneSurfaces() {
  const offers = useEnterpriseCapability('personalizedOffers')
  const discovery = useEnterpriseCapability('contextualProductDiscovery')

  if (!offers && !discovery) return null

  return (
    <div className="mt-12 space-y-8">
      {offers && (
        <section data-testid="personalized-offers" className="rounded-2xl border border-pink-200 bg-pink-50/80 p-6">
          <h2 className="text-lg font-bold text-pink-900">Offers for you</h2>
          <p className="mt-1 text-sm text-pink-800">Extra 10% on Fashion this week — personalized_offers</p>
          <Link href="/products?category=Fashion" className="btn-secondary mt-3 inline-flex text-sm">
            View offers
          </Link>
        </section>
      )}
      {discovery && (
        <section data-testid="contextual-product-discovery" className="rounded-2xl border border-cyan-200 bg-cyan-50/50 p-6">
          <h2 className="text-lg font-bold text-cyan-900">Because you viewed electronics</h2>
          <p className="mt-1 text-sm text-cyan-800">Context feed (demo) — contextual_product_discovery</p>
          <Link href="/products?category=Electronics" className="text-sm font-semibold text-cyan-700 underline">
            Explore feed
          </Link>
        </section>
      )}
    </div>
  )
}