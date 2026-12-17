import {
  AllergenBadge,
  StatusBadge,
  UrgencyBadge,
} from '@/components/ui/Badge'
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

export function DonorBatchCard({ batch, now }: DonorBatchCardProps) {
  const status = getEffectiveStatus(batch, now)
  const remainingMs = getRemainingMs(batch.expiresAt, now)
  const urgent = isExpiringSoon(batch, now)

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold tracking-wide text-amber-800 uppercase">
              {batch.donorName}
            </p>
            <h3 className="mt-0.5 text-base font-bold text-stone-900">
              {batch.items}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {urgent && <UrgencyBadge />}
            <StatusBadge status={status} />
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-3 rounded-xl bg-stone-50 p-3 text-xs">
          <div>
            <dt className="text-stone-500">Servings</dt>
            <dd className="mt-0.5 text-sm font-bold text-stone-900">
              {batch.servingsCount} meals
            </dd>
          </div>
          <div>
            <dt className="text-stone-500">
              {status === 'COMPLETED' ? 'Status' : 'Time Window'}
            </dt>
            <dd
              className={`mt-0.5 text-sm font-bold ${
                urgent ? 'text-orange-700' : 'text-stone-900'
              }`}
            >
              {status === 'COMPLETED'
                ? 'Picked up'
                : formatCountdown(remainingMs)}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-stone-500">Pickup Address</dt>
            <dd className="mt-0.5 font-medium text-stone-800">
              {batch.address}
            </dd>
          </div>
          {batch.claimedByShelterId && (
            <div className="col-span-2">
              <dt className="text-stone-500">Claimed By</dt>
              <dd className="mt-0.5 font-semibold text-sky-900">
                {batch.claimedByShelterId}
              </dd>
            </div>
          )}
        </dl>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-stone-500">Allergens:</span>
          {batch.allergens.length > 0 ? (
            batch.allergens.map((allergen) => (
              <AllergenBadge key={allergen} allergen={allergen} />
            ))
          ) : (
            <span className="text-xs text-stone-500">None listed</span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
        <span className="text-xs font-medium text-stone-500">
          4-Digit Pickup PIN
        </span>
        <span className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1 font-mono text-sm font-bold tracking-widest text-amber-950">
          {batch.pickupPin}
        </span>
      </div>
    </article>
  )
}
