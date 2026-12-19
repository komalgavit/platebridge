import {
  AllergenBadge,
  QuantityBadge,
  RestaurantPill,
  StatusBadge,
  UrgencyBadge,
} from '@/components/ui/Badge'
import { PickupPinTicket } from '@/components/ui/PickupPinTicket'
import type { FoodBatch } from '@/types/donation'
import {
  formatCountdown,
  getEffectiveStatus,
  getRemainingMs,
  isExpiringSoon,
} from '@/utils/batchHelpers'

interface DonorBatchCardProps {
  batch: FoodBatch
  now: number
}

const CRITICAL_MS = 30 * 60 * 1000

export function DonorBatchCard({ batch, now }: DonorBatchCardProps) {
  const status = getEffectiveStatus(batch, now)
  const remainingMs = getRemainingMs(batch.expiresAt, now)
  const urgent = isExpiringSoon(batch, now)
  const critical = urgent && remainingMs <= CRITICAL_MS

  const timerColorClass =
    status === 'COMPLETED'
      ? 'text-slate-600'
      : status === 'EXPIRED'
        ? 'text-red-600'
        : critical
          ? 'text-red-600'
          : urgent
            ? 'text-amber-600'
            : 'text-emerald-700'

  const timerPanelClass =
    status === 'COMPLETED'
      ? 'border-slate-200 bg-slate-50'
      : status === 'EXPIRED' || critical
        ? 'border-red-200 bg-red-50/60'
        : urgent
          ? 'border-amber-200 bg-amber-50/60'
          : 'border-emerald-200 bg-emerald-50/50'

  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-150 hover:border-slate-300 hover:shadow-md">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <RestaurantPill name={batch.donorName} />
            <QuantityBadge servings={batch.servingsCount} />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {urgent && <UrgencyBadge critical={critical} />}
            <StatusBadge status={status} />
          </div>
        </div>

        <h3 className="text-base font-semibold leading-snug text-slate-900">
          {batch.items}
        </h3>

        <div
          className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 ${timerPanelClass}`}
        >
          <span className="text-xs font-medium tracking-wide text-slate-600 uppercase">
            {status === 'COMPLETED' ? 'Handover Status' : 'Pickup Countdown'}
          </span>
          <span
            className={`font-mono text-lg font-bold tracking-tight tabular-nums ${timerColorClass}`}
          >
            {status === 'COMPLETED'
              ? 'Picked up'
              : formatCountdown(remainingMs)}
          </span>
        </div>

        <dl className="space-y-2 rounded-lg border border-slate-100 bg-slate-50/80 p-3 text-xs">
          <div>
            <dt className="font-medium text-slate-500">Pickup Address</dt>
            <dd className="mt-0.5 font-medium text-slate-800">
              {batch.address}
            </dd>
          </div>
          {batch.claimedByShelterId && (
            <div>
              <dt className="font-medium text-slate-500">Claimed By Shelter</dt>
              <dd className="mt-0.5 font-semibold text-sky-700">
                {batch.claimedByShelterId}
              </dd>
            </div>
          )}
        </dl>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-slate-500">Allergens:</span>
          {batch.allergens.length > 0 ? (
            batch.allergens.map((allergen) => (
              <AllergenBadge key={allergen} allergen={allergen} />
            ))
          ) : (
            <span className="text-xs text-slate-400">None listed</span>
          )}
        </div>
      </div>

      <PickupPinTicket pin={batch.pickupPin} />
    </article>
  )
}
