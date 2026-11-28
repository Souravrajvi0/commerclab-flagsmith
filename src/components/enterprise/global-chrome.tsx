'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useEnterpriseCapability } from '@/hooks/useEnterpriseCapability'

export function EnterpriseGlobalChrome() {
  const seasonal = useEnterpriseCapability('seasonalTheme')
  const shippingBanner = useEnterpriseCapability('shippingBanner')
  const securityNotice = useEnterpriseCapability('securityNotice')
  const promotionEngine = useEnterpriseCapability('promotionEngine')
  const campaignManagement = useEnterpriseCapability('campaignManagement')
  const customerHelp = useEnterpriseCapability('customerHelpWidget')
  const paymentHelp = useEnterpriseCapability('paymentHelpCenter')
  const deliveryHelp = useEnterpriseCapability('deliveryHelpCenter')
  const checkoutRecovery = useEnterpriseCapability('checkoutRecovery')
  const cartAbandonment = useEnterpriseCapability('cartAbandonmentCampaigns')
  const dashboardRedesign = useEnterpriseCapability('customerDashboardRedesign')
  const privacyRedesign = useEnterpriseCapability('privacyCenterRedesign')

  const [helpOpen, setHelpOpen] = useState(false)
  const [helpTab, setHelpTab] = useState<'customer' | 'payment' | 'delivery'>('customer')
  const [showRecovery, setShowRecovery] = useState(false)

  useEffect(() => {
    document.documentElement.classList.toggle('theme-seasonal', seasonal)
    return () => document.documentElement.classList.remove('theme-seasonal')
  }, [seasonal])

  useEffect(() => {
    if (!checkoutRecovery && !cartAbandonment) return
    try {
      const raw = localStorage.getItem('cl-abandoned-checkout')
      if (raw === '1') setShowRecovery(true)
    } catch {
      /* ignore */
    }
  }, [checkoutRecovery, cartAbandonment])

  useEffect(() => {
    if (!cartAbandonment) return
    const onLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && localStorage.getItem('cl_cart_nonempty') === '1') {
        setShowRecovery(true)
        localStorage.setItem('cl-abandoned-checkout', '1')
      }
    }
    document.addEventListener('mouseout', onLeave)
    return () => document.removeEventListener('mouseout', onLeave)
  }, [cartAbandonment])

  const anyHelp = customerHelp || paymentHelp || deliveryHelp

  return (
    <>
      {shippingBanner && (
        <div data-testid="shipping-banner" className="bg-amber-500 px-4 py-2 text-center text-xs font-semibold text-amber-950">
          Free shipping on orders over $75 this week — flag: shipping_banner
        </div>
      )}
      {securityNotice && (
        <div data-testid="security-notice" className="border-b border-sky-200 bg-sky-50 px-4 py-2 text-center text-xs text-sky-900">
          Your connection is protected with demo TLS &amp; fraud screening — flag: security_notice
        </div>
      )}
      {(promotionEngine || campaignManagement) && (
        <div data-testid="marketing-flags" className="flex flex-wrap justify-center gap-2 border-b border-stone-100 bg-white px-4 py-2 text-[10px] font-bold uppercase tracking-wide text-stone-600">
          {promotionEngine && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-800">promotion_engine</span>}
          {campaignManagement && <span className="rounded-full bg-fuchsia-100 px-2 py-0.5 text-fuchsia-800">campaign_management</span>}
        </div>
      )}
      {showRecovery && (checkoutRecovery || cartAbandonment) && (
        <div data-testid="checkout-recovery" className="bg-violet-600 px-4 py-2 text-center text-sm text-white">
          You have items waiting —{' '}
          <Link href="/checkout" className="font-semibold underline">
            resume checkout
          </Link>
          <button type="button" className="ms-3 text-violet-200" onClick={() => setShowRecovery(false)}>
            dismiss
          </button>
        </div>
      )}
      {(dashboardRedesign || privacyRedesign) && (
        <div className="border-b border-stone-100 bg-stone-50 px-6 py-1.5 text-center text-xs text-stone-600">
          {dashboardRedesign && (
            <Link href="/account" className="me-3 font-medium text-sky-700 hover:underline" data-testid="nav-account">
              Account (customer_dashboard_redesign)
            </Link>
          )}
          {privacyRedesign && (
            <Link href="/privacy" className="font-medium text-sky-700 hover:underline" data-testid="nav-privacy">
              Privacy (privacy_center_redesign)
            </Link>
          )}
        </div>
      )}
      {anyHelp && (
        <>
          <button
            type="button"
            data-testid="customer-help-widget"
            onClick={() => setHelpOpen((o) => !o)}
            className="fixed bottom-24 right-6 z-50 rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white shadow-lg"
          >
            Help
          </button>
          {helpOpen && (
            <div className="fixed bottom-40 right-6 z-50 w-72 rounded-2xl border border-stone-200 bg-white p-4 shadow-xl">
              <div className="mb-2 flex gap-1 text-[10px]">
                {customerHelp && (
                  <button type="button" className={`rounded px-2 py-1 ${helpTab === 'customer' ? 'bg-sky-100' : ''}`} onClick={() => setHelpTab('customer')}>
                    Customer
                  </button>
                )}
                {paymentHelp && (
                  <button type="button" data-testid="payment-help-center" className={`rounded px-2 py-1 ${helpTab === 'payment' ? 'bg-sky-100' : ''}`} onClick={() => setHelpTab('payment')}>
                    Payment
                  </button>
                )}
                {deliveryHelp && (
                  <button type="button" data-testid="delivery-help-center" className={`rounded px-2 py-1 ${helpTab === 'delivery' ? 'bg-sky-100' : ''}`} onClick={() => setHelpTab('delivery')}>
                    Delivery
                  </button>
                )}
              </div>
              <p className="text-sm text-stone-700">
                {helpTab === 'payment' && paymentHelp && 'Demo payment FAQ: use Demo card 4242, wallet is simulated only.'}
                {helpTab === 'delivery' && deliveryHelp && 'Standard 3–5 days; express 1–2 when logistics allows.'}
                {helpTab === 'customer' && customerHelp && 'Contact premium support or browse the demo catalog.'}
              </p>
            </div>
          )}
        </>
      )}
    </>
  )
}