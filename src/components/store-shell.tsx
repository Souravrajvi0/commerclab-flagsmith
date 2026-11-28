'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PremiumSupport } from './premium-support'
import { EnterpriseGlobalChrome } from './enterprise/global-chrome'
import { EnterpriseFoundationStrip } from './enterprise/foundation-strip'
import { useCapability, useFlagProfile } from '@/hooks/useCapability'

const NAV = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Shop' },
  { href: '/cart', label: 'Cart' },
  { href: '/checkout', label: 'Checkout' },
]

export function StoreShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const profile = useFlagProfile()
  const premium = useCapability('premiumSupport')

  return (
    <div className="min-h-screen text-stone-800">
      <EnterpriseGlobalChrome />
      <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 to-amber-400 text-sm font-black text-white shadow-md">
              CL
            </span>
            <div>
              <p className="text-base font-semibold tracking-tight text-stone-900">
                CommerceLab
                {profile === 'enterprise' ? (
                  <span className="ms-2 rounded-md bg-violet-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-violet-800">
                    Enterprise
                  </span>
                ) : (
                  <span className="ms-2 rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-800">
                    Store
                  </span>
                )}
              </p>
              <p className="text-[11px] text-stone-500">
                {profile === 'enterprise' ? '80-flag demo · port 3001' : 'Legacy Store project · port 3000'}
              </p>
            </div>
          </Link>
          <nav className="flex flex-wrap items-center gap-1 text-sm">
            {NAV.map((item) => {
              const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-2 transition ${
                    active
                      ? 'bg-sky-100 font-medium text-sky-900'
                      : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>
      </header>
      <main className="mx-auto min-h-[70vh] max-w-6xl px-6 py-10">{children}</main>
      <EnterpriseFoundationStrip />
      <footer className="border-t border-stone-200 bg-white/60 px-6 py-8 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} CommerceLab · Demo checkout ·{' '}
        {premium ? 'Premium support available' : 'Customer support 24/7'}
      </footer>
      <PremiumSupport />
    </div>
  )
}