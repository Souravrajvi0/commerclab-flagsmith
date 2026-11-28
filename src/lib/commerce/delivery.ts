import type { ShippingMethod } from './pricing'

const WINDOWS: Record<ShippingMethod, [number, number]> = {
  standard: [3, 5],
  express: [1, 2],
}

function addBusinessDays(from: Date, days: number): Date {
  const d = new Date(from)
  let added = 0
  while (added < days) {
    d.setUTCDate(d.getUTCDate() + 1)
    const wd = d.getUTCDay()
    if (wd !== 0 && wd !== 6) added++
  }
  return d
}

const fmt = (d: Date) =>
  d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })

export type DeliveryEstimate = { method: ShippingMethod; earliest: string; latest: string; label: string }

/** Simulated delivery window in business days from `from`. */
export function estimateDelivery(method: ShippingMethod, from: Date = new Date()): DeliveryEstimate {
  const [a, b] = WINDOWS[method]
  const base = new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth(), from.getUTCDate()))
  const earliest = addBusinessDays(base, a)
  const latest = addBusinessDays(base, b)
  return {
    method,
    earliest: earliest.toISOString().slice(0, 10),
    latest: latest.toISOString().slice(0, 10),
    label: `${fmt(earliest)} – ${fmt(latest)}`,
  }
}
