import { getServerCapabilities, getFlagProfile } from '@/lib/flagsmith/server-capabilities'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AccountPage() {
  const profile = getFlagProfile()
  const { caps } = await getServerCapabilities()
  if (profile !== 'enterprise' || (!caps.customerDashboardRedesign && !caps.personalizedDashboard)) {
    return (
      <div className="glass-panel p-10 text-center text-stone-500">
        Account demo requires Enterprise flags customer_dashboard_redesign or personalized_dashboard.
      </div>
    )
  }

  return (
    <div data-testid="customer-dashboard" className="space-y-8">
      <h1 className="text-3xl font-bold text-stone-900">Your account</h1>
      {caps.customerDashboardRedesign && (
        <p className="text-sm text-violet-700">Dashboard layout v2 — customer_dashboard_redesign</p>
      )}
      {(caps.authenticationV2 || caps.customerAccounts) && (
        <p data-testid="account-foundations" className="text-xs text-stone-500">
          {caps.authenticationV2 && 'authentication_v2 on · '}
          {caps.customerAccounts && 'customer_accounts on'}
        </p>
      )}
      {caps.customerEngagementPlatform && (
        <p data-testid="engagement-foundation" className="text-xs text-violet-700">
          customer_engagement_platform active — loyalty and engagement features can use this foundation.
        </p>
      )}
      {caps.personalizedDashboard && (
        <section data-testid="personalized-dashboard" className="grid gap-4 sm:grid-cols-2">
          <div className="glass-panel p-5">
            <h2 className="font-semibold text-stone-900">Picked for you</h2>
            <p className="mt-1 text-sm text-stone-600">Widget (demo) — personalized_dashboard</p>
          </div>
          <div className="glass-panel p-5">
            <h2 className="font-semibold text-stone-900">Recent orders</h2>
            <p className="mt-1 text-sm text-stone-600">No orders yet</p>
          </div>
        </section>
      )}
      <Link href="/" className="text-sm text-sky-700 underline">
        ← Home
      </Link>
    </div>
  )
}