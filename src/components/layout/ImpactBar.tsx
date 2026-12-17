import type { ImpactStats } from '@/types/donation'

interface ImpactBarProps {
  stats: ImpactStats
}

export function ImpactBar({ stats }: ImpactBarProps) {
  return (
    <section
      aria-label="Live community impact"
      className="border-b border-amber-200/70 bg-gradient-to-r from-amber-50 via-orange-50/70 to-emerald-50/60"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-3 sm:gap-4 sm:px-6">
        <div className="flex items-center justify-between rounded-2xl border border-amber-200/70 bg-white/85 px-4 py-3 shadow-xs">
          <div>
            <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">
              Total Meals Saved
            </p>
            <p className="mt-0.5 text-2xl font-bold tracking-tight text-stone-900">
              {stats.totalMealsSaved.toLocaleString()}
            </p>
          </div>
          <span className="rounded-xl bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
            Completed
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-sky-200/70 bg-white/85 px-4 py-3 shadow-xs">
          <div>
            <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">
              Active Batches
            </p>
            <p className="mt-0.5 text-2xl font-bold tracking-tight text-stone-900">
              {stats.activeBatchesCount}
            </p>
          </div>
          <span className="rounded-xl bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-900">
            {stats.availableCount} open · {stats.claimedCount} claimed
          </span>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-emerald-200/70 bg-white/85 px-4 py-3 shadow-xs">
          <div>
            <p className="text-xs font-medium tracking-wide text-stone-500 uppercase">
              Est. CO₂ Prevented
            </p>
            <p className="mt-0.5 text-2xl font-bold tracking-tight text-emerald-800">
              {stats.estCo2PreventedKg.toLocaleString()}{' '}
              <span className="text-sm font-semibold text-emerald-700">kg</span>
            </p>
          </div>
          <span className="rounded-xl bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900">
            1.5 kg / meal
          </span>
        </div>
      </div>
    </section>
  )
}
