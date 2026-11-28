'use client'

import Link from 'next/link'
import type { Capabilities } from '@/lib/flags/capabilities'

type Props = {
  caps: Capabilities
  quoteTotalCents: number
  btnClass: string
  onTrustDevice?: (v: boolean) => void
  trustDevice?: boolean
  installment?: 'full' | '3'
  setInstallment?: (v: 'full' | '3') => void
  redeemPoints?: boolean
  setRedeemPoints?: (v: boolean) => void
}

export function CheckoutGroupOneChrome({ caps, quoteTotalCents }: { caps: Capabilities; quoteTotalCents: number }) {
  return (
    <>
      {caps.secureCheckout && (
        <p data-testid="secure-checkout" className="flex flex-wrap gap-2 text-xs text-emerald-800">
          <span className="rounded bg-emerald-50 px-2 py-0.5">🔒 secure_checkout</span>
          <span>PCI demo · TLS · fraud screening</span>
        </p>
      )}
      {caps.vipCheckout && (
        <p data-testid="vip-checkout" className="rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 to-white px-4 py-2 text-sm font-medium text-amber-900">
          VIP lane active — priority fulfilment (vip_checkout)
        </p>
      )}
      {caps.guestCheckout && (
        <div data-testid="guest-checkout" className="flex gap-2 text-sm">
          <span className="rounded-lg border border-sky-300 bg-sky-50 px-3 py-1.5 font-medium">Continue as guest</span>
          <span className="rounded-lg border border-stone-200 px-3 py-1.5 text-stone-500">Sign in (demo)</span>
        </div>
      )}
      {caps.customerWallet && (
        <p data-testid="customer-wallet" className="text-sm text-violet-800">
          Demo wallet balance: $12.00 · customer_wallet
        </p>
      )}
      {caps.dynamicCheckoutDiscounts && (
        <p data-testid="dynamic-checkout-discounts" className="rounded-lg bg-fuchsia-50 px-3 py-2 text-sm text-fuchsia-900">
          Surprise: extra 2% off applied — dynamic_checkout_discounts
        </p>
      )}
      {caps.highValueOrderVerification && quoteTotalCents > 15000 && (
        <p data-testid="high-value-order-verification" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          High-value order: confirm in email (demo) — high_value_order_verification
        </p>
      )}
      {caps.twoFactorAuthentication && (
        <p data-testid="two-factor-authentication" className="text-sm text-stone-600">
          2FA code sent to email (demo) — two_factor_authentication
        </p>
      )}
    </>
  )
}

export function checkoutPrimaryButtonClass(caps: Capabilities, base: string) {
  return checkoutPlaceOrderClass(caps, base)
}

export function CheckoutAddressValidationHint({ caps, field }: { caps: Capabilities; field: string }) {
  if (!caps.checkoutAddressValidation) return null
  return (
    <p data-testid="checkout-address-validation" className="text-xs text-emerald-600">
      {field} looks valid (demo) — checkout_address_validation
    </p>
  )
}

export function CheckoutShippingExtras({
  caps,
  shippingMethod,
  setShippingMethod,
}: {
  caps: Capabilities
  shippingMethod: string
  setShippingMethod: (m: 'standard' | 'express' | 'same_day') => void
}) {
  return (
  <>
      {caps.sameDayDelivery && (
        <label data-testid="same-day-delivery" className="flex cursor-pointer gap-3 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm">
          <input type="radio" checked={shippingMethod === 'same_day'} onChange={() => setShippingMethod('same_day')} />
          Same-day delivery — $24.90
        </label>
      )}
      {caps.scheduledDelivery && (
        <div data-testid="scheduled-delivery" className="text-sm">
          <span className="text-stone-600">Delivery slot: </span>
          <select className="rounded border border-stone-200 px-2 py-1 text-sm">
            <option>Tomorrow 2–6pm</option>
            <option>Saturday 9–12</option>
          </select>
        </div>
      )}
      {caps.smartShippingQuotes && (
        <p data-testid="smart-shipping-quotes" className="text-xs text-sky-700">
          Carrier quote (demo): AusPost calculated rate — smart_shipping_quotes
        </p>
      )}
    </>
  )
}

export function CheckoutPaymentExtras({
  caps,
  installment,
  setInstallment,
  redeemPoints,
  setRedeemPoints,
  trustDevice,
  onTrustDevice,
}: Props) {
  return (
    <>
      {caps.savedPaymentMethods && (
        <select data-testid="saved-payment-methods" className="w-full rounded-lg border border-stone-200 px-3 py-2 text-sm">
          <option>Demo Visa ••4242 (saved)</option>
          <option>New demo card</option>
        </select>
      )}
      {caps.installmentPayments && setInstallment && (
        <div data-testid="installment-payments" className="flex gap-2 text-sm">
          {(['full', '3'] as const).map((k) => (
            <button key={k} type="button" className={`rounded-lg border px-3 py-1 ${installment === k ? 'border-sky-400 bg-sky-50' : 'border-stone-200'}`} onClick={() => setInstallment(k)}>
              {k === 'full' ? 'Pay in full' : '3 × installments'}
            </button>
          ))}
        </div>
      )}
      {caps.oneClickPayment && (
        <button type="button" data-testid="one-click-payment" className="btn-secondary w-full text-sm">
          ⚡ One-click pay (one_click_payment)
        </button>
      )}
      {caps.rewardRedemption && setRedeemPoints && (
        <label data-testid="reward-redemption" className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={redeemPoints} onChange={(e) => setRedeemPoints(e.target.checked)} />
          Redeem 500 points for $5 off
        </label>
      )}
      {caps.trustedDevices && onTrustDevice && (
        <label data-testid="trusted-devices" className="flex items-center gap-2 text-xs text-stone-600">
          <input type="checkbox" checked={trustDevice} onChange={(e) => onTrustDevice(e.target.checked)} />
          Trust this device (demo)
        </label>
      )}
    </>
  )
}

export function CheckoutOrderSummaryExtra() {
  return (
    <div data-testid="checkout-order-summary-extra" className="border-t border-stone-100 pt-2 text-xs text-stone-500">
      Itemised taxes &amp; fees breakdown (demo) — checkout_order_summary
    </div>
  )
}

export function OrderConfirmationExtras({ caps, orderId }: { caps: Capabilities; orderId: string }) {
  return (
    <>
      {caps.paymentReceiptRedesign && (
        <div data-testid="payment-receipt-redesign" className="rounded-xl border-2 border-dashed border-violet-300 bg-violet-50/50 p-4 font-mono text-xs">
          RECEIPT v2 · {orderId} · payment_receipt_redesign
        </div>
      )}
      {caps.instantRefunds && (
        <Link href={`/track?order=${orderId}`} data-testid="instant-refunds" className="text-sm font-medium text-sky-700 underline">
          Request instant refund (demo) — instant_refunds
          {caps.refundInfrastructure ? ' · refund_infrastructure ready' : ' · refund_infrastructure off'}
        </Link>
      )}
      {caps.orderTracking && (
        <Link href={`/track?order=${orderId}`} data-testid="order-tracking" className="btn-secondary mt-2 inline-flex text-sm">
          Track order — order_tracking
        </Link>
      )}
    </>
  )
}

function checkoutPlaceOrderClass(caps: Capabilities, base: string) {
  return caps.checkoutButtonRedesign ? `${base} rounded-full bg-gradient-to-r from-violet-600 to-sky-600 shadow-lg` : base
}