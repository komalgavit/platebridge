import type { ImpactStats } from '@/types/donation'

interface ImpactBarProps {
  stats: ImpactStats
}

export function ImpactBar({ stats }: ImpactBarProps) {
  return (
    <section
      aria-label="Live KPI summary"
      className="border-b border-slate-200 bg-slate-50/70"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Active Batches
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {stats.activeBatchesCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats.availableCount} available · {stats.claimedCount} claimed
            </p>
          </div>
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-700">
            LIVE
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Expiring Soon (&lt; 1 hr)
            </p>
            <p
              className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${
                stats.expiringSoonCount > 0 ? 'text-amber-600' : 'text-slate-900'
              }`}
            >
              {stats.expiringSoonCount}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {stats.expiringSoonCount > 0
                ? 'Priority dispatch recommended'
                : 'No batches under 1 hour'}
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
              stats.expiringSoonCount > 0
                ? 'border-amber-200 bg-amber-50 text-amber-700'
                : 'border-slate-200 bg-slate-100 text-slate-600'
            }`}
          >
            {stats.expiringSoonCount > 0 && (
              <span
                className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500"
                aria-hidden="true"
              />
            )}
            &lt; 60m
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div>
            <p className="text-xs font-medium tracking-wide text-slate-500 uppercase">
              Meals Rescued
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-600 tabular-nums">
              {stats.totalMealsSaved.toLocaleString()}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              ~{stats.estCo2PreventedKg.toLocaleString()} kg CO₂e prevented
            </p>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            Verified
          </span>
        </div>
      </div>
    </section>
  )
}
