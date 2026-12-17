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
    <section className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
            Quick-Post Surplus Batch
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-stone-900">
            List Hot Surplus Food
          </h1>
          <p className="mt-1 text-sm text-stone-600">
            Post surplus meals in seconds. Shelters nearby will see the batch
            sorted by expiry urgency and receive your pickup address upon claim.
          </p>
        </div>
      </div>

      {lastPosted && (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <span>
            Posted <strong>{lastPosted.items}</strong> ({lastPosted.servingsCount}{' '}
            servings) from <strong>{lastPosted.donorName}</strong>.
          </span>
          <span className="rounded-lg bg-white px-3 py-1 font-mono text-sm font-bold text-emerald-900 ring-1 ring-emerald-200">
            Pickup PIN: {lastPosted.pickupPin}
          </span>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="donorName"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase"
            >
              Restaurant Name
            </label>
            <input
              id="donorName"
              type="text"
              value={donorName}
              onChange={(e) => setDonorName(e.target.value)}
              placeholder="e.g., McDonald's — 5th Ave"
              className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="address"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase"
            >
              Pickup Address
            </label>
            <input
              id="address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g., 420 Main St (Rear Service Door)"
              className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="items"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase"
            >
              Food Items
            </label>
            <input
              id="items"
              type="text"
              value={items}
              onChange={(e) => setItems(e.target.value)}
              placeholder="e.g., Warm Breakfast Sandwiches, Muffins & Coffee Carafes"
              className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="servingsCount"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase"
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
              className="w-full rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
            />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="expiryHours"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase"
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
                className="w-28 rounded-xl border border-stone-300 bg-stone-50/50 px-3.5 py-2 text-sm text-stone-900 focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/20"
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
                          ? 'border-amber-500 bg-amber-50 text-amber-900'
                          : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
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
            <span className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-700 uppercase">
              Allergen Tags
            </span>
            <div className="flex flex-wrap gap-2">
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
                        ? 'border-amber-500 bg-amber-100 text-amber-950'
                        : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    {selected ? `✓ ${allergen}` : allergen}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-stone-100 pt-4">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Posting Batch...' : 'Post Surplus Batch'}
          </Button>
        </div>
      </form>
    </section>
  )
}
