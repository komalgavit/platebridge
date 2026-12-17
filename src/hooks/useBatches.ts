import { generateClient } from 'aws-amplify/data'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { createSeedBatches } from '@/data/seedBatches'
import { isAmplifyConfigured } from '@/lib/amplifyState'
import type { Allergen, CreateBatchInput, FoodBatch } from '@/types/donation'
import { generatePin, getEffectiveStatus } from '@/utils/batchHelpers'
import type { Schema } from '../../amplify/data/resource'

const STORAGE_KEY = 'platebridge:batches:v2'

export interface BatchMutationResult {
  ok: boolean
  error?: string
  batch?: FoodBatch
}

interface UseBatchesOptions {
  userId?: string | null
  isAuthenticated: boolean
}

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

function mapAmplifyBatch(item: Schema['FoodBatch']['type']): FoodBatch {
  return {
    id: item.id,
    donorId: item.donorId,
    donorName: item.donorName,
    items: item.items,
    servingsCount: item.servingsCount,
    address: item.address,
    allergens: (item.allergens ?? []).filter(
      (value): value is Allergen => typeof value === 'string',
    ),
    expiresAt: item.expiresAt,
    status: item.status,
    claimedByShelterId: item.claimedByShelterId ?? null,
    pickupPin: item.pickupPin,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  }
}

export function useBatches({ userId, isAuthenticated }: UseBatchesOptions) {
  const isCloudMode = isAmplifyConfigured()
  const [batches, setBatches] = useState<FoodBatch[]>(() =>
    isCloudMode ? [] : loadStoredBatches(),
  )
  const [now, setNow] = useState<number>(() => Date.now())
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [syncError, setSyncError] = useState<string | null>(null)

  const client = useMemo(
    () => (isCloudMode ? generateClient<Schema>() : null),
    [isCloudMode],
  )

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now())
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (isCloudMode) {
      return
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(batches))
    } catch {
      // Ignore storage quota or privacy-mode errors.
    }
  }, [batches, isCloudMode])

  const fetchCloudBatches = useCallback(async () => {
    if (!client || !isAuthenticated) {
      return
    }

    setIsLoading(true)
    setSyncError(null)
    try {
      const { data, errors } = await client.models.FoodBatch.list()
      if (errors && errors.length > 0) {
        setSyncError(errors[0].message)
      }
      setBatches((data ?? []).map(mapAmplifyBatch))
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : 'Failed to load batches from AWS.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [client, isAuthenticated])

  useEffect(() => {
    if (!isCloudMode || !isAuthenticated || !client) {
      return
    }

    let active = true

    client.models.FoodBatch.list()
      .then(({ data, errors }) => {
        if (!active) return
        if (errors && errors.length > 0) {
          setSyncError(errors[0].message)
        } else {
          setSyncError(null)
        }
        setBatches((data ?? []).map(mapAmplifyBatch))
      })
      .catch((err) => {
        if (!active) return
        setSyncError(
          err instanceof Error
            ? err.message
            : 'Failed to load batches from AWS.',
        )
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    const createSub = client.models.FoodBatch.onCreate().subscribe({
      next: (created) => {
        const mapped = mapAmplifyBatch(created)
        setBatches((prev) =>
          prev.some((item) => item.id === mapped.id) ? prev : [mapped, ...prev],
        )
      },
      error: () => {
        // Subscription errors fall back to manual/action refreshes.
      },
    })

    const updateSub = client.models.FoodBatch.onUpdate().subscribe({
      next: (updated) => {
        const mapped = mapAmplifyBatch(updated)
        setBatches((prev) =>
          prev.map((item) => (item.id === mapped.id ? mapped : item)),
        )
      },
      error: () => {
        // Subscription errors fall back to manual/action refreshes.
      },
    })

    return () => {
      active = false
      createSub.unsubscribe()
      updateSub.unsubscribe()
    }
  }, [client, isAuthenticated, isCloudMode])

  const addBatch = useCallback(
    async (input: CreateBatchInput): Promise<BatchMutationResult> => {
      const timestamp = Date.now()
      const expiresAtIso = new Date(
        timestamp + Math.round(input.expiryHours * 60 * 60 * 1000),
      ).toISOString()
      const pickupPin = generatePin()

      if (isCloudMode) {
        if (!client || !isAuthenticated) {
          return {
            ok: false,
            error: 'Please sign in to post a batch to DynamoDB.',
          }
        }

        const { data, errors } = await client.models.FoodBatch.create({
          donorId: userId ?? 'authenticated-donor',
          donorName: input.donorName.trim(),
          items: input.items.trim(),
          servingsCount: input.servingsCount,
          address: input.address.trim(),
          allergens: input.allergens,
          expiresAt: expiresAtIso,
          status: 'AVAILABLE',
          pickupPin,
        })

        if (errors && errors.length > 0) {
          return { ok: false, error: errors[0].message }
        }
        if (!data) {
          return { ok: false, error: 'Failed to create batch in DynamoDB.' }
        }

        const mapped = mapAmplifyBatch(data)
        setNow(timestamp)
        setBatches((prev) =>
          prev.some((item) => item.id === mapped.id) ? prev : [mapped, ...prev],
        )
        return { ok: true, batch: mapped }
      }

      const newBatch: FoodBatch = {
        id: `batch-${timestamp}-${Math.random().toString(36).slice(2, 6)}`,
        donorId: userId ?? 'local-demo-donor',
        donorName: input.donorName.trim(),
        items: input.items.trim(),
        servingsCount: input.servingsCount,
        address: input.address.trim(),
        createdAt: new Date(timestamp).toISOString(),
        expiresAt: expiresAtIso,
        allergens: input.allergens,
        status: 'AVAILABLE',
        claimedByShelterId: null,
        pickupPin,
      }

      setNow(timestamp)
      setBatches((prev) => [newBatch, ...prev])
      return { ok: true, batch: newBatch }
    },
    [client, isAuthenticated, isCloudMode, userId],
  )

  const claimBatch = useCallback(
    async (
      batchId: string,
      shelterName: string,
    ): Promise<BatchMutationResult> => {
      const timestamp = Date.now()
      const cleanShelter = shelterName.trim() || 'Local Partner Shelter'

      if (isCloudMode) {
        if (!client || !isAuthenticated) {
          return {
            ok: false,
            error: 'Please sign in to claim a batch.',
          }
        }

        const { data, errors } = await client.mutations.claimFoodBatch({
          id: batchId,
          claimedByShelterId: cleanShelter,
        })

        if (errors && errors.length > 0) {
          void fetchCloudBatches()
          const message = errors[0].message
          const isConditionalConflict =
            message.includes('ConditionalCheckFailed') ||
            message.includes('condition')
          return {
            ok: false,
            error: isConditionalConflict
              ? 'This batch was just claimed by another shelter.'
              : message,
          }
        }

        if (!data) {
          void fetchCloudBatches()
          return {
            ok: false,
            error: 'This batch is no longer available to claim.',
          }
        }

        const mapped = mapAmplifyBatch(data)
        setNow(timestamp)
        setBatches((prev) =>
          prev.map((item) => (item.id === mapped.id ? mapped : item)),
        )
        return { ok: true, batch: mapped }
      }

      const target = batches.find((batch) => batch.id === batchId)
      if (!target) {
        return { ok: false, error: 'Batch not found.' }
      }
      if (
        getEffectiveStatus(target, timestamp) !== 'AVAILABLE' ||
        target.claimedByShelterId
      ) {
        return {
          ok: false,
          error: 'This batch has already been claimed or expired.',
        }
      }

      const updated: FoodBatch = {
        ...target,
        status: 'CLAIMED',
        claimedByShelterId: cleanShelter,
        updatedAt: new Date(timestamp).toISOString(),
      }

      setNow(timestamp)
      setBatches((prev) =>
        prev.map((batch) => (batch.id === batchId ? updated : batch)),
      )
      return { ok: true, batch: updated }
    },
    [batches, client, fetchCloudBatches, isAuthenticated, isCloudMode],
  )

  const confirmPickup = useCallback(
    async (
      batchId: string,
      enteredPin: string,
    ): Promise<BatchMutationResult> => {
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

      if (isCloudMode) {
        if (!client || !isAuthenticated) {
          return {
            ok: false,
            error: 'Please sign in to confirm pickup.',
          }
        }

        const { data, errors } = await client.models.FoodBatch.update({
          id: batchId,
          status: 'COMPLETED',
        })

        if (errors && errors.length > 0) {
          return { ok: false, error: errors[0].message }
        }
        if (!data) {
          return { ok: false, error: 'Failed to update batch status.' }
        }

        const mapped = mapAmplifyBatch(data)
        setNow(timestamp)
        setBatches((prev) =>
          prev.map((batch) => (batch.id === batchId ? mapped : batch)),
        )
        return { ok: true, batch: mapped }
      }

      const completed: FoodBatch = {
        ...target,
        status: 'COMPLETED',
        updatedAt: new Date(timestamp).toISOString(),
      }

      setNow(timestamp)
      setBatches((prev) =>
        prev.map((batch) => (batch.id === batchId ? completed : batch)),
      )

      return { ok: true, batch: completed }
    },
    [batches, client, isAuthenticated, isCloudMode],
  )

  const resetDemoData = useCallback(() => {
    if (isCloudMode) {
      void fetchCloudBatches()
      return
    }
    const timestamp = Date.now()
    setNow(timestamp)
    setBatches(createSeedBatches(timestamp))
  }, [fetchCloudBatches, isCloudMode])

  const visibleBatches = isCloudMode && !isAuthenticated ? [] : batches

  return {
    batches: visibleBatches,
    now,
    isCloudMode,
    isLoading,
    syncError,
    addBatch,
    claimBatch,
    confirmPickup,
    resetDemoData,
    refreshBatches: fetchCloudBatches,
  }
}
