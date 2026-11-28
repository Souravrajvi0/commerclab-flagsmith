import { getServerCapabilities, getFlagProfile } from '@/lib/flagsmith/server-capabilities'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function PrivacyPage() {
  const profile = getFlagProfile()
  const { caps } = await getServerCapabilities()
  if (profile !== 'enterprise' || !caps.privacyCenterRedesign) {
    return <div className="glass-panel p-10 text-center text-stone-500">Enable privacy_center_redesign on Enterprise.</div>
  }

  return (
    <div data-testid="privacy-center-redesign" className="prose prose-stone max-w-2xl">
      <h1>Privacy center</h1>
      <p>Redesigned privacy layout (demo) — privacy_center_redesign</p>
      <ul>
        <li>Cookie preferences (mock)</li>
        <li>Marketing opt-out</li>
        <li>Data export request</li>
      </ul>
      <Link href="/">Back to shop</Link>
    </div>
  )
}