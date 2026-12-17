import { useState, type FormEvent } from 'react'
import {
  AllergenBadge,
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

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border p-5 shadow-xs transition-shadow hover:shadow-sm ${
        status === 'CLAIMED'
          ? 'border-sky-200 bg-white ring-1 ring-sky-100'
          : urgent
            ? 'border-orange-200 bg-white ring-1 ring-orange-100'
            : 'border-stone-200 bg-white'
      }`}
    >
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
              {status === 'COMPLETED' ? 'Completed' : 'Expires In'}
            </dt>
            <dd
              className={`mt-0.5 text-sm font-bold ${
                urgent ? 'text-orange-700' : 'text-stone-900'
              }`}
            >
              {status === 'COMPLETED'
                ? 'Handover verified'
                : formatCountdown(remainingMs)}
            </dd>
          </div>

          <div className="col-span-2">
            <dt className="text-stone-500">Pickup Address</dt>
            {status === 'AVAILABLE' ? (
              <dd className="mt-0.5 text-stone-500 italic">
                Locked — claim this batch to reveal exact pickup address
              </dd>
            ) : (
              <dd className="mt-0.5 font-semibold text-stone-900">
                {batch.address}
              </dd>
            )}
          </div>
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

      {status === 'AVAILABLE' && (
        <div className="mt-4 space-y-2 border-t border-stone-100 pt-3">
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
            <p role="alert" className="text-xs font-medium text-rose-700">
              {actionError}
            </p>
          )}
        </div>
      )}

      {status === 'CLAIMED' && (
        <form
          onSubmit={handlePinSubmit}
          className="mt-4 space-y-2 border-t border-sky-100 pt-3"
        >
          <div className="flex items-center justify-between text-xs">
            <label
              htmlFor={`pin-${batch.id}`}
              className="font-semibold text-sky-950"
            >
              Confirm Pickup with 4-Digit PIN
            </label>
            <span className="text-stone-500">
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
              className="w-32 flex-1 rounded-xl border border-stone-300 bg-stone-50/70 px-3 py-2 font-mono text-sm tracking-widest text-stone-900 placeholder:font-sans placeholder:tracking-normal placeholder:text-stone-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
            <Button type="submit" variant="success" disabled={isBusy}>
              {isBusy ? 'Confirming...' : 'Confirm Pickup'}
            </Button>
          </div>

          {actionError && (
            <p role="alert" className="text-xs font-medium text-rose-700">
              {actionError}
            </p>
          )}
        </form>
      )}
    </article>
  )
}
