import type { Capabilities } from '@/lib/flags/capabilities'

export function CartFoundationNotes({ caps }: { caps: Capabilities }) {
  if (!caps.cartEngineV2 && !caps.inventoryReservation) return null
  return (
    <div data-testid="cart-foundation-notes" className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-stone-600">
      {caps.cartEngineV2 && <p>cart_engine_v2 — cart totals use the v2 calculation path.</p>}
      {caps.inventoryReservation && (
        <p className="mt-1 font-medium text-violet-800">inventory_reservation — items held for 15 minutes while you checkout (demo).</p>
      )}
    </div>
  )
}