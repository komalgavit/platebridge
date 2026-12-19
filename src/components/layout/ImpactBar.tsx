import type { ImpactStats } from '@/types/donation'

interface ImpactBarProps {
  stats: ImpactStats
}

export function ImpactBar({ stats }: ImpactBarProps) {
  return (
    <section
      aria-label="Live KPI summary"
      className="border-b border-slate-200/80"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6">
        <div className="flex items-center justify-between rounded-xl border border-sky-200 bg-sky-50/90 p-4 shadow-sm transition-all duration-150 hover:border-sky-300 hover:shadow-md">
          <div>
            <p className="text-xs font-semibold tracking-wide text-sky-800 uppercase">
              Active Batches
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
              {stats.activeBatchesCount}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">
              {stats.availableCount} available · {stats.claimedCount} claimed
            </p>
          </div>
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-sky-200 bg-sky-100 text-sky-700"
            aria-hidden="true"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
              <path d="m3.3 7 8.7 5 8.7-5" />
              <path d="M12 22V12" />
            </svg>
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/90 p-4 shadow-sm transition-all duration-150 hover:border-amber-300 hover:shadow-md">
          <div>
            <p className="text-xs font-semibold tracking-wide text-amber-800 uppercase">
              Expiring Soon (&lt; 1 hr)
            </p>
            <p
              className={`mt-1 text-2xl font-bold tracking-tight tabular-nums ${
                stats.expiringSoonCount > 0
                  ? 'text-amber-900'
                  : 'text-slate-900'
              }`}
            >
              {stats.expiringSoonCount}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">
              {stats.expiringSoonCount > 0
                ? 'Priority dispatch recommended'
                : 'No batches under 1 hour'}
            </p>
          </div>
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-amber-200 bg-amber-100 text-amber-700"
            aria-hidden="true"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="9" />
              <polyline points="12 7 12 12 15 14" />
            </svg>
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/90 p-4 shadow-sm transition-all duration-150 hover:border-emerald-300 hover:shadow-md">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-800 uppercase">
              Meals Rescued
            </p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-emerald-800 tabular-nums">
              {stats.totalMealsSaved.toLocaleString()}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-600">
              ~{stats.estCo2PreventedKg.toLocaleString()} kg CO₂e prevented
            </p>
          </div>
          <span
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-200 bg-emerald-100 text-emerald-700"
            aria-hidden="true"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
        </div>
      </div>
    </section>
  )
}
