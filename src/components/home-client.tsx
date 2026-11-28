'use client'

import Link from 'next/link'
import { useFlagValue, FLAGS } from '@/hooks/useFlag'
import { useCapability, useCapabilityValue, useFlagProfile } from '@/hooks/useCapability'
import { OverlapHints } from '@/components/enterprise/overlap-hints'

const CATEGORIES = ['Electronics', 'Fashion', 'Home', 'Beauty', 'Sports', 'Books']
const DEFAULT_HEADLINE = 'Good days start with great finds ✦'

export function HomeClient() {
  const profile = useFlagProfile()
  const flash = useCapability('flashSales')
  const recs = useCapability('recommendationsV2')
  const headline = useCapabilityValue('homepageHeadline', DEFAULT_HEADLINE)
  const enterpriseThreshold = useCapabilityValue('shippingThresholdFlag', '')
  const storeThreshold = useFlagValue(FLAGS.shippingFreeThreshold, '75')
  const threshold = profile === 'enterprise' && enterpriseThreshold ? enterpriseThreshold : storeThreshold
  const freeShip = Number(threshold) || 75
  const cta = useFlagValue(FLAGS.checkoutCtaCopy, 'Shop the catalog')

  return (
    <div className="space-y-12">
      <section className="relative overflow-hidden rounded-3xl border border-sky-100 bg-gradient-to-br from-sky-50 via-white to-amber-50 p-10 shadow-lg shadow-sky-100/80 md:p-14">
        <div className="pointer-events-none absolute -right-10 top-10 h-40 w-40 rounded-full bg-amber-200/40 blur-2xl" />
        <div className="pointer-events-none absolute bottom-0 left-10 h-32 w-32 rounded-full bg-sky-200/50 blur-2xl" />
        <p className="chip mb-4 w-fit border-sky-200 bg-sky-50 text-sky-800">New this season</p>
        <h1 data-testid="homepage-headline" className="max-w-3xl text-4xl font-bold tracking-tight text-stone-900 md:text-5xl md:leading-tight">
          {headline}
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-stone-600">
          Thoughtfully curated electronics, fashion, home goods, and more — with deals and perks that update as you shop.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/products" className="btn-primary">
            {cta}
          </Link>
          <Link href="/checkout" className="btn-secondary">
            View cart & checkout
          </Link>
        </div>
        <p className="mt-6 text-sm font-medium text-emerald-700">Free shipping over ${freeShip}</p>
        <div className="mt-4">
          <OverlapHints surface="home" />
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-widest text-stone-500">Browse by category</h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/products?category=${encodeURIComponent(cat)}`}
              className="chip hover:border-sky-300 hover:bg-sky-50 hover:text-sky-800"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        {flash && (
          <div data-testid="flash-sale-banner" className="rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50 p-6 shadow-sm">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Live — flash sale</p>
            <h3 className="mt-1 text-lg font-semibold text-amber-900">Extra deals this week</h3>
            <p className="mt-2 text-sm text-amber-800/80">Limited-time pricing across select categories.</p>
          </div>
        )}
        {recs && (
          <div className="glass-panel border-emerald-100 bg-gradient-to-r from-emerald-50/50 to-white p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Live — recommendations</p>
            <h3 className="mt-1 text-lg font-semibold text-stone-900">Picks picked for you</h3>
            <p className="mt-2 text-sm text-stone-600">Based on what shoppers like you loved recently.</p>
          </div>
        )}
      </div>
    </div>
  )
}
