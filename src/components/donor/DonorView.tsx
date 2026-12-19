import { useState } from 'react'
import type { BatchMutationResult } from '@/hooks/useBatches'
import type { BatchStatus, CreateBatchInput, FoodBatch } from '@/types/donation'
import { getEffectiveStatus } from '@/utils/batchHelpers'
import { DonorBatchCard } from './DonorBatchCard'
import { PostBatchForm } from './PostBatchForm'

interface DonorViewProps {
  batches: FoodBatch[]
  now: number
  onCreateBatch: (input: CreateBatchInput) => Promise<BatchMutationResult>
}

type StatusFilter = 'ALL' | BatchStatus

const FILTERS: { id: StatusFilter; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'AVAILABLE', label: 'Available' },
  { id: 'CLAIMED', label: 'Claimed' },
  { id: 'COMPLETED', label: 'Completed' },
  { id: 'EXPIRED', label: 'Expired' },
]

export function DonorView({ batches, now, onCreateBatch }: DonorViewProps) {
  const [filter, setFilter] = useState<StatusFilter>('ALL')

  const sortedBatches = [...batches].sort((a, b) => {
    const aTime = a.createdAt ? Date.parse(a.createdAt) : 0
    const bTime = b.createdAt ? Date.parse(b.createdAt) : 0
    return bTime - aTime
  })

  const filteredBatches =
    filter === 'ALL'
      ? sortedBatches
      : sortedBatches.filter((batch) => getEffectiveStatus(batch, now) === filter)

  return (
    <div className="space-y-8">
      <PostBatchForm onCreateBatch={onCreateBatch} />

      <section aria-label="Posted donation batches" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Posted Batches
            </h2>
            <p className="text-sm text-slate-600">
              Share the 4-digit verification PIN with the shelter driver at
              pickup.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {FILTERS.map((item) => {
              const active = filter === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>
        </div>

        {filteredBatches.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
            No batches match the selected status filter.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredBatches.map((batch) => (
              <DonorBatchCard key={batch.id} batch={batch} now={now} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
