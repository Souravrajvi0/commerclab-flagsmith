import { getServerCapabilities, getFlagProfile } from '@/lib/flagsmith/server-capabilities'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ order?: string }>
}) {
  const { order } = await searchParams
  const profile = getFlagProfile()
  const { caps } = await getServerCapabilities()
  if (profile !== 'enterprise' || !caps.orderTracking) {
    return <div className="glass-panel p-10 text-center text-stone-500">Enable order_tracking on Enterprise.</div>
  }

  return (
    <div data-testid="order-tracking-page" className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Track order</h1>
      <p className="text-sm text-stone-600">Order {order ?? 'demo'} — order_tracking</p>
      <ol className="space-y-3 border-s border-stone-200 ps-4 text-sm">
        <li className="text-emerald-700">✓ Packed — Sydney DC</li>
        <li className="text-stone-600">→ In transit (demo carrier)</li>
        <li className="text-stone-400">○ Out for delivery</li>
      </ol>
      <Link href="/">Home</Link>
    </div>
  )
}