import { useState } from 'react'
import { DEFAULT_SHELTER_NAME } from '@/data/seedBatches'
import type { BatchMutationResult } from '@/hooks/useBatches'
import type { FoodBatch } from '@/types/donation'
import { getEffectiveStatus, getExpiresAtMs } from '@/utils/batchHelpers'
import { ShelterBatchCard } from './ShelterBatchCard'

interface ShelterViewProps {
  batches: FoodBatch[]
  now: number
  onClaimBatch: (
    batchId: string,
    shelterName: string,
  ) => Promise<BatchMutationResult>
  onConfirmPickup: (
    batchId: string,
    pin: string,
  ) => Promise<BatchMutationResult>
}

export function ShelterView({
  batches,
  now,
  onClaimBatch,
  onConfirmPickup,
}: ShelterViewProps) {
  const [shelterName, setShelterName] = useState(DEFAULT_SHELTER_NAME)

  const availableBatches = batches
    .filter((batch) => getEffectiveStatus(batch, now) === 'AVAILABLE')
    .sort((a, b) => getExpiresAtMs(a.expiresAt) - getExpiresAtMs(b.expiresAt))

  const claimedBatches = batches
    .filter((batch) => getEffectiveStatus(batch, now) === 'CLAIMED')
    .sort((a, b) => getExpiresAtMs(a.expiresAt) - getExpiresAtMs(b.expiresAt))

  const completedBatches = batches
    .filter((batch) => getEffectiveStatus(batch, now) === 'COMPLETED')
    .sort((a, b) => {
      const aTime = a.updatedAt ? Date.parse(a.updatedAt) : 0
      const bTime = b.updatedAt ? Date.parse(b.updatedAt) : 0
      return bTime - aTime
    })

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:px-6">
        <div>
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
            Shelter Dispatch Board
          </span>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900">
            Rescue Available Winter Meals
          </h1>
          <p className="mt-0.5 text-sm text-stone-600">
            Available batches are ordered by shortest remaining safe-to-eat
            window first.
          </p>
        </div>

        <div className="w-full sm:w-72">
          <label
            htmlFor="shelterName"
            className="mb-1 block text-xs font-semibold tracking-wide text-stone-600 uppercase"
          >
            Receiving Shelter
          </label>
          <input
            id="shelterName"
            type="text"
            value={shelterName}
            onChange={(e) => setShelterName(e.target.value)}
            placeholder="Your shelter name"
            className="w-full rounded-xl border border-stone-300 bg-stone-50/70 px-3.5 py-2 text-sm font-medium text-stone-900 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
          />
        </div>
      </section>

      {claimedBatches.length > 0 && (
        <section
          aria-label="Claimed batches awaiting pickup"
          className="space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-stone-900">
              Your Claimed Pickups ({claimedBatches.length})
            </h2>
            <span className="text-xs font-medium text-sky-800">
              Enter the donor&apos;s 4-digit PIN upon arrival
            </span>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {claimedBatches.map((batch) => (
              <ShelterBatchCard
                key={batch.id}
                batch={batch}
                now={now}
                onClaimBatch={(id) => onClaimBatch(id, shelterName)}
                onConfirmPickup={onConfirmPickup}
              />
            ))}
          </div>
        </section>
      )}

      <section
        aria-label="Available surplus food batches"
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-stone-900">
            Available Surplus ({availableBatches.length})
          </h2>
          <span className="text-xs font-medium text-stone-500">
            Sorted by soonest expiry
          </span>
        </div>

        {availableBatches.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 p-8 text-center text-sm text-stone-500">
            No unclaimed batches available right now. Switch to{' '}
            <strong>Restaurant Donor</strong> to post a new batch.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {availableBatches.map((batch) => (
              <ShelterBatchCard
                key={batch.id}
                batch={batch}
                now={now}
                onClaimBatch={(id) => onClaimBatch(id, shelterName)}
                onConfirmPickup={onConfirmPickup}
              />
            ))}
          </div>
        )}
      </section>

      {completedBatches.length > 0 && (
        <section aria-label="Completed pickups" className="space-y-3">
          <h2 className="text-base font-bold text-stone-700">
            Completed Handovers ({completedBatches.length})
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {completedBatches.map((batch) => (
              <ShelterBatchCard
                key={batch.id}
                batch={batch}
                now={now}
                onClaimBatch={(id) => onClaimBatch(id, shelterName)}
                onConfirmPickup={onConfirmPickup}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
