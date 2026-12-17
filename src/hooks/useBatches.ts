import { useCallback, useEffect, useState } from 'react'
import { createSeedBatches } from '@/data/seedBatches'
import type { CreateBatchInput, FoodBatch } from '@/types/donation'
import { generatePin, getEffectiveStatus } from '@/utils/batchHelpers'

const STORAGE_KEY = 'platebridge:batches:v1'

function loadStoredBatches(): FoodBatch[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) {
        return parsed as FoodBatch[]
      }
    }
  } catch {
    // Fall back to fresh seed data if storage is unavailable or malformed.
  }
  return createSeedBatches()
}

export interface ConfirmPickupResult {
  ok: boolean
  error?: string
}

export function useBatches() {
  const [batches, setBatches] = useState<FoodBatch[]>(loadStoredBatches)
  const [now, setNow] = useState<number>(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(batches))
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [batches])

  const addBatch = useCallback((input: CreateBatchInput): FoodBatch => {
    const timestamp = Date.now()
    const newBatch: FoodBatch = {
      id: `batch-${timestamp}-${Math.random().toString(36).slice(2, 6)}`,
      restaurantName: input.restaurantName.trim(),
      foodItems: input.foodItems.trim(),
      servings: input.servings,
      pickupAddress: input.pickupAddress.trim(),
      createdAt: timestamp,
      expiresAt: timestamp + Math.round(input.expiryHours * 60 * 60 * 1000),
      allergens: input.allergens,
      status: 'AVAILABLE',
      pickupPin: generatePin(),
    }

    setNow(timestamp)
    setBatches((prev) => [newBatch, ...prev])
    return newBatch
  }, [])

  const claimBatch = useCallback((batchId: string, shelterName: string) => {
    const timestamp = Date.now()
    const cleanShelter = shelterName.trim() || 'Local Partner Shelter'

    setNow(timestamp)
    setBatches((prev) =>
      prev.map((batch) => {
        if (batch.id !== batchId) {
          return batch
        }
        if (getEffectiveStatus(batch, timestamp) !== 'AVAILABLE') {
          return batch
        }
        return {
          ...batch,
          status: 'CLAIMED',
          claimedBy: cleanShelter,
          claimedAt: timestamp,
        }
      }),
    )
  }, [])

  const confirmPickup = useCallback(
    (batchId: string, enteredPin: string): ConfirmPickupResult => {
      const normalizedPin = enteredPin.trim()
      const target = batches.find((batch) => batch.id === batchId)

      if (!target) {
        return { ok: false, error: 'Batch not found.' }
      }

      const timestamp = Date.now()
      const effectiveStatus = getEffectiveStatus(target, timestamp)
      if (effectiveStatus !== 'CLAIMED') {
        return {
          ok: false,
          error:
            effectiveStatus === 'EXPIRED'
              ? 'This batch has expired and can no longer be completed.'
              : 'Only claimed batches can be confirmed.',
        }
      }

      if (normalizedPin !== target.pickupPin) {
        return {
          ok: false,
          error: 'Incorrect 4-digit PIN. Verify the code with the donor.',
        }
      }

      setNow(timestamp)
      setBatches((prev) =>
        prev.map((batch) =>
          batch.id === batchId
            ? { ...batch, status: 'COMPLETED', completedAt: timestamp }
            : batch,
        ),
      )

      return { ok: true }
    },
    [batches],
  )

  const resetDemoData = useCallback(() => {
    const timestamp = Date.now()
    setNow(timestamp)
    setBatches(createSeedBatches(timestamp))
  }, [])

  return {
    batches,
    now,
    addBatch,
    claimBatch,
    confirmPickup,
    resetDemoData,
  }
}
