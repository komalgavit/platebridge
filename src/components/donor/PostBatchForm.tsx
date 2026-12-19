import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { ALLERGEN_OPTIONS } from '@/data/seedBatches'
import type { BatchMutationResult } from '@/hooks/useBatches'
import type { Allergen, CreateBatchInput, FoodBatch } from '@/types/donation'

interface PostBatchFormProps {
  onCreateBatch: (input: CreateBatchInput) => Promise<BatchMutationResult>
}

const EXPIRY_PRESETS = [
  { label: '30 min', hours: 0.5 },
  { label: '1 hr', hours: 1 },
  { label: '2 hrs', hours: 2 },
  { label: '4 hrs', hours: 4 },
]

export function PostBatchForm({ onCreateBatch }: PostBatchFormProps) {
  const [donorName, setDonorName] = useState('')
  const [items, setItems] = useState('')
  const [servingsCount, setServingsCount] = useState('25')
  const [address, setAddress] = useState('')
  const [expiryHours, setExpiryHours] = useState('2')
  const [allergens, setAllergens] = useState<Allergen[]>([])
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastPosted, setLastPosted] = useState<FoodBatch | null>(null)

  function toggleAllergen(allergen: Allergen) {
    setAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((item) => item !== allergen)
        : [...prev, allergen],
    )
  }

  function fillSampleBatch() {
    setDonorName("McDonald's — Back Bay")
    setItems('Hot McChicken Sandwiches, Hash Browns & Apple Pies')
    setServingsCount('40')
    setAddress('540 Boylston St, Rear Service Counter')
    setExpiryHours('1')
    setAllergens(['Dairy', 'Gluten'])
    setError(null)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const parsedServings = Number(servingsCount)
    const parsedExpiry = Number(expiryHours)

    if (!donorName.trim() || !items.trim() || !address.trim()) {
      setError('Please fill in restaurant name, food items, and pickup address.')
      return
    }
    if (!Number.isFinite(parsedServings) || parsedServings < 1) {
      setError('Servings count must be at least 1.')
      return
    }
    if (!Number.isFinite(parsedExpiry) || parsedExpiry < 0.25 || parsedExpiry > 24) {
      setError('Expiry window must be between 0.25 and 24 hours.')
      return
    }

    setIsSubmitting(true)
    setError(null)
    try {
      const result = await onCreateBatch({
        donorName,
        items,
        servingsCount: Math.round(parsedServings),
        address,
        expiryHours: parsedExpiry,
        allergens,
      })

      if (!result.ok || !result.batch) {
        setError(result.error ?? 'Could not post batch.')
        return
      }

      setLastPosted(result.batch)
      setDonorName('')
      setItems('')
      setServingsCount('25')
      setAddress('')
      setExpiryHours('2')
      setAllergens([])
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section className="rounded-xl border border-emerald-200 border-t-4 border-t-emerald-500 bg-emerald-50/30 p-6 shadow-sm sm:p-7">
      <div className="mb-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-100/80 px-3 py-0.5 text-xs font-semibold text-emerald-800">
              Quick-Post Surplus Batch
            </span>
            <button
              type="button"
              onClick={fillSampleBatch}
              className="cursor-pointer rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              Fill Sample Batch
            </button>
          </div>
        </div>
        <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
          List Hot Surplus Food
        </h1>
        <p className="text-sm text-slate-600">
          Post surplus meals in seconds. Shelters nearby see batches ordered by
          urgency and unlock your pickup address upon claim.
        </p>
      </div>

      {lastPosted && (
        <div
          role="status"
          className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-emerald-300 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-950"
        >
          <span>
            Posted <strong>{lastPosted.items}</strong> ({lastPosted.servingsCount}{' '}
            servings) from <strong>{lastPosted.donorName}</strong>.
          </span>
          <span className="rounded-lg border border-emerald-200 bg-white px-3 py-1 font-mono text-sm font-bold tracking-widest text-emerald-800 shadow-2xs">
            PIN: {lastPosted.pickupPin}
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="donorName"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 uppercase"
            >
              Restaurant Name
            </label>
            <input
              id="donorName"
              type="text"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="e.g., McDonald's — 5th Ave"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="address"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 uppercase"
            >
              Pickup Address
            </label>
            <input
              id="address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., 420 Main St (Rear Service Door)"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="items"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 uppercase"
            >
              Food Items
            </label>
            <input
              id="items"
              type="text"
              value={items}
              onChange={(e) => setItems(e.target.value)}
              placeholder="e.g., Warm Breakfast Sandwiches, Muffins & Coffee Carafes"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="servingsCount"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 uppercase"
            >
              Servings Count
            </label>
            <input
              id="servingsCount"
              type="number"
              min={1}
              max={1000}
              value={servingsCount}
              onChange={(e) => setServingsCount(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expiryHours"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 uppercase"
            >
              Safe-to-Eat Expiry Window (Hours)
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="expiryHours"
                type="number"
                min={0.25}
                max={24}
                step={0.25}
                value={expiryHours}
                onChange={(e) => setExpiryHours(e.target.value)}
                className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              <div className="flex flex-wrap gap-1.5">
                {EXPIRY_PRESETS.map((preset) => {
                  const isActive = Number(expiryHours) === preset.hours
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setExpiryHours(String(preset.hours))}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        isActive
                          ? 'border-emerald-500 bg-emerald-100 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {preset.label}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 uppercase">
              Allergen Tags
            </span>
            <div className="flex flex-wrap gap-1.5">
              {ALLERGEN_OPTIONS.map((allergen) => {
                const selected = allergens.includes(allergen)
                return (
                  <button
                    key={allergen}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleAllergen(allergen)}
                    className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-emerald-500 bg-emerald-100 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {selected ? `✓ ${allergen}` : allergen}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-emerald-200/70 pt-4">
          <Button type="submit" disabled={isSubmitting}>
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.25"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>
            {isSubmitting ? 'Posting Batch...' : 'Post Surplus Batch'}
          </Button>
        </div>
      </form>
    </section>
  )
}
