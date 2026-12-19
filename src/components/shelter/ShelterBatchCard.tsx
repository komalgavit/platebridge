import { useState, type FormEvent } from 'react'
import {
  AllergenBadge,
  QuantityBadge,
  RestaurantPill,
  StatusBadge,
  UrgencyBadge,
} from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { BatchMutationResult } from '@/hooks/useBatches'
import type { FoodBatch } from '@/types/donation'
import {
  formatCountdown,
  getEffectiveStatus,
  getRemainingMs,
  isExpiringSoon,
} from '@/utils/batchHelpers'

interface ShelterBatchCardProps {
  batch: FoodBatch
  now: number
  onClaimBatch: (batchId: string) => Promise<BatchMutationResult>
  onConfirmPickup: (batchId: string, pin: string) => Promise<BatchMutationResult>
}

const CRITICAL_MS = 30 * 60 * 1000

export function ShelterBatchCard({
  batch,
  now,
  onClaimBatch,
  onConfirmPickup,
}: ShelterBatchCardProps) {
  const [pinInput, setPinInput] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  const status = getEffectiveStatus(batch, now)
  const remainingMs = getRemainingMs(batch.expiresAt, now)
  const urgent = isExpiringSoon(batch, now)
  const critical = urgent && remainingMs <= CRITICAL_MS

  async function handleClaim() {
    setIsBusy(true)
    setActionError(null)
    try {
      const result = await onClaimBatch(batch.id)
      if (!result.ok) {
        setActionError(result.error ?? 'Unable to claim batch.')
      }
    } finally {
      setIsBusy(false)
    }
  }

  async function handlePinSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!/^\d{4}$/.test(pinInput.trim())) {
      setActionError('Enter the 4-digit PIN provided by the restaurant.')
      return
    }
    setIsBusy(true)
    setActionError(null)
    try {
      const result = await onConfirmPickup(batch.id, pinInput)
      if (!result.ok) {
        setActionError(result.error ?? 'Could not confirm pickup.')
        return
      }
      setPinInput('')
    } finally {
      setIsBusy(false)
    }
  }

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
    <article
      className={`flex flex-col justify-between gap-4 rounded-xl border bg-white p-5 shadow-sm transition-all duration-150 hover:shadow-md ${
        status === 'CLAIMED'
          ? 'border-sky-200 ring-1 ring-sky-100 hover:border-sky-300'
          : critical
            ? 'border-red-200 hover:border-red-300'
            : urgent
              ? 'border-amber-200 hover:border-amber-300'
              : 'border-slate-200 hover:border-slate-300'
      }`}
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
            {status === 'COMPLETED' ? 'Handover Status' : 'Expires In'}
          </span>
          <span
            className={`font-mono text-lg font-bold tracking-tight tabular-nums ${timerColorClass}`}
          >
            {status === 'COMPLETED'
              ? 'Handover verified'
              : formatCountdown(remainingMs)}
          </span>
        </div>

        <dl className="rounded-lg border border-slate-100 bg-slate-50/80 p-3 text-xs">
          <dt className="font-medium text-slate-500">Pickup Address</dt>
          {status === 'AVAILABLE' ? (
            <dd className="mt-0.5 text-slate-500 italic">
              Locked — claim this batch to reveal exact pickup address
            </dd>
          ) : (
            <dd className="mt-0.5 font-semibold text-slate-900">
              {batch.address}
            </dd>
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

      {status === 'AVAILABLE' && (
        <div className="space-y-2 border-t border-slate-100 pt-3">
          <Button
            onClick={() => void handleClaim()}
            disabled={isBusy}
            className="w-full"
          >
            {isBusy
              ? 'Claiming...'
              : `Claim Batch (${batch.servingsCount} servings)`}
          </Button>
          {actionError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {actionError}
            </p>
          )}
        </div>
      )}

      {status === 'CLAIMED' && (
        <form
          onSubmit={handlePinSubmit}
          className="space-y-2.5 rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 p-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <label
              htmlFor={`pin-${batch.id}`}
              className="font-bold tracking-wide text-emerald-800 uppercase"
            >
              Pickup Verification PIN
            </label>
            <span className="text-slate-600">
              Locked to {batch.claimedByShelterId}
            </span>
          </div>

          <div className="flex gap-2">
            <input
              id={`pin-${batch.id}`}
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4))
                if (actionError) setActionError(null)
              }}
              placeholder="4-digit PIN"
              className="w-32 flex-1 rounded-lg border border-emerald-200 bg-white px-3 py-2 font-mono text-sm font-bold tracking-[0.25em] text-slate-900 placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <Button type="submit" variant="success" disabled={isBusy}>
              {isBusy ? 'Confirming...' : 'Confirm Pickup'}
            </Button>
          </div>

          {actionError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {actionError}
            </p>
          )}
        </form>
      )}
    </article>
  )
}
