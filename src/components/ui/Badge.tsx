import type { Allergen, BatchStatus } from '@/types/donation'

const STATUS_STYLES: Record<BatchStatus, string> = {
  AVAILABLE: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  CLAIMED: 'border-sky-200 bg-sky-50 text-sky-800',
  COMPLETED: 'border-stone-200 bg-stone-100 text-stone-700',
  EXPIRED: 'border-rose-200 bg-rose-50/70 text-rose-700',
}

const STATUS_DOTS: Record<BatchStatus, string> = {
  AVAILABLE: 'bg-emerald-500',
  CLAIMED: 'bg-sky-500',
  COMPLETED: 'bg-stone-500',
  EXPIRED: 'bg-rose-400',
}

export function StatusBadge({ status }: { status: BatchStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${STATUS_STYLES[status]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${STATUS_DOTS[status]}`}
        aria-hidden="true"
      />
      {status}
    </span>
  )
}

export function UrgencyBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-orange-300 bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-800">
      <span
        className="h-1.5 w-1.5 animate-pulse rounded-full bg-orange-500"
        aria-hidden="true"
      />
      Expiring Soon
    </span>
  )
}

export function AllergenBadge({ allergen }: { allergen: Allergen }) {
  return (
    <span className="inline-flex items-center rounded-md border border-amber-200/80 bg-amber-50/80 px-2 py-0.5 text-xs font-medium text-amber-900">
      {allergen}
    </span>
  )
}
