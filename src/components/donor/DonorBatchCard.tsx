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

  const cardSurfaceClass =
    status === 'COMPLETED'
      ? 'border-slate-200 bg-slate-100/80 hover:border-slate-300'
      : urgent || status === 'EXPIRED'
        ? 'border-rose-200 bg-rose-50/60 hover:border-rose-300'
        : 'border-emerald-200 bg-emerald-50/40 hover:border-emerald-300'

  const timerColorClass =
    status === 'COMPLETED'
      ? 'text-slate-700'
      : status === 'EXPIRED'
        ? 'text-rose-700'
        : critical
          ? 'text-rose-700'
          : urgent
            ? 'text-amber-700'
            : 'text-emerald-800'

  const timerPanelClass =
    status === 'COMPLETED'
      ? 'border-slate-200 bg-white/75'
      : status === 'EXPIRED' || urgent
        ? 'border-rose-200 bg-white/80'
        : 'border-emerald-200 bg-white/80'

  return (
    <article
      className={`flex flex-col justify-between gap-4 rounded-xl border p-5 shadow-sm transition-all duration-150 hover:shadow-md ${cardSurfaceClass}`}
    >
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

        <dl className="space-y-2 rounded-lg border border-slate-200/70 bg-white/75 p-3 text-xs">
          <div>
            <dt className="font-medium text-slate-500">Pickup Address</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {batch.address}
            </dd>
          </div>
          {batch.claimedByShelterId && (
            <div>
              <dt className="font-medium text-slate-500">Claimed By Shelter</dt>
              <dd className="mt-0.5 font-semibold text-sky-800">
                {batch.claimedByShelterId}
              </dd>
            </div>
          )}
        </dl>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-slate-600">Allergens:</span>
          {batch.allergens.length > 0 ? (
            batch.allergens.map((allergen) => (
              <AllergenBadge key={allergen} allergen={allergen} />
            ))
          ) : (
            <span className="text-xs text-slate-500">None listed</span>
          )}
        </div>
      </div>

      <PickupPinTicket pin={batch.pickupPin} />
    </article>
  )
}
