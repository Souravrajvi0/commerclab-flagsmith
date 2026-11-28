'use client'

import { CAPABILITIES, type CapabilityId } from '@/lib/flags/capabilities'
import { useEnterpriseCapability } from '@/hooks/useEnterpriseCapability'
import { useFlagProfile } from '@/hooks/useCapability'

/** Foundation flags shown as subtle pills (enterprise demo / Atlas). */
const FOUNDATION_CAPS: CapabilityId[] = [
  'cartEngineV2',
  'searchV2',
  'recommendationEngine',
  'promotionEngine',
  'campaignManagement',
  'inventoryV2',
  'warehouseManagement',
  'logisticsIntegration',
  'shippingV2',
  'paymentV2',
  'refundInfrastructure',
  'securityEngine',
  'fraudDetection',
  'accountRiskScoring',
  'authenticationV2',
  'customerAccounts',
  'customerEngagementPlatform',
  'inventoryReservation',
  'stockAwareCheckout',
  'stockAwareRecommendations',
  'testFlag',
]

function FoundationPill({ cap }: { cap: CapabilityId }) {
  const on = useEnterpriseCapability(cap)
  if (!on) return null
  const flag = CAPABILITIES[cap].enterprise
  const name = typeof flag === 'string' ? flag : cap
  return (
    <span className="rounded bg-stone-200/80 px-1.5 py-0.5 font-mono text-[9px] text-stone-700" title={CAPABILITIES[cap].behaviour}>
      {name}
    </span>
  )
}

export function EnterpriseFoundationStrip() {
  const profile = useFlagProfile()
  const logisticsOn = useEnterpriseCapability('logisticsIntegration')
  const warehouse = useEnterpriseCapability('warehouseManagement')

  if (profile !== 'enterprise') return null

  return (
    <div
      data-testid="foundation-strip"
      className="border-t border-stone-200/80 bg-stone-100/90 px-4 py-2 text-center"
    >
      <p className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-500">Active foundations (enterprise)</p>
      <div className="flex flex-wrap justify-center gap-1">
        {FOUNDATION_CAPS.map((cap) => (
          <FoundationPill key={cap} cap={cap} />
        ))}
      </div>
      {!logisticsOn && (
        <p data-testid="logistics-off-hint" className="mt-1 text-[10px] text-amber-800">
          logistics_integration off — express_shipping may be blocked by Flagsmith prerequisites
        </p>
      )}
      {warehouse && (
        <p data-testid="warehouse-on-hint" className="mt-0.5 text-[10px] text-stone-600">
          warehouse_management on — fulfilment simulation active
        </p>
      )}
    </div>
  )
}