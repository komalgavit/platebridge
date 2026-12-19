import type { Allergen, BatchStatus } from '@/types/donation'

const STATUS_STYLES: Record<BatchStatus, string> = {
  AVAILABLE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  CLAIMED: 'border-sky-200 bg-sky-50 text-sky-700',
  COMPLETED: 'border-slate-200 bg-slate-100 text-slate-700',
  EXPIRED: 'border-red-200 bg-red-50 text-red-700',
}

const STATUS_DOTS: Record<BatchStatus, string> = {
  AVAILABLE: 'bg-emerald-500',
  CLAIMED: 'bg-sky-500',
  COMPLETED: 'bg-slate-400',
  EXPIRED: 'bg-red-500',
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

export function UrgencyBadge({ critical = false }: { critical?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        critical
          ? 'border-red-200 bg-red-50 text-red-700'
          : 'border-amber-200 bg-amber-50 text-amber-700'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 animate-pulse rounded-full ${
          critical ? 'bg-red-500' : 'bg-amber-500'
        }`}
        aria-hidden="true"
      />
      Expiring Soon
    </span>
  )
}

export function RestaurantPill({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
      {name}
    </span>
  )
}

export function QuantityBadge({ servings }: { servings: number }) {
  return (
    <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
      {servings} servings
    </span>
  )
}

export function AllergenBadge({ allergen }: { allergen: Allergen }) {
  return (
    <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600">
      {allergen}
    </span>
  )
}
