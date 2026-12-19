import type { BatchStatus, FoodBatch, ImpactStats } from '@/types/donation'

export const URGENCY_THRESHOLD_MS = 60 * 60 * 1000
const CO2_KG_PER_MEAL = 1.5

export function getExpiresAtMs(expiresAt: string): number {
  const parsed = Date.parse(expiresAt)
  return Number.isNaN(parsed) ? 0 : parsed
}

export function getEffectiveStatus(batch: FoodBatch, now: number): BatchStatus {
  if (batch.status === 'COMPLETED') {
    return 'COMPLETED'
  }
  if (batch.status === 'EXPIRED' || getExpiresAtMs(batch.expiresAt) <= now) {
    return 'EXPIRED'
  }
  return batch.status
}

export function getRemainingMs(expiresAt: string, now: number): number {
  return Math.max(0, getExpiresAtMs(expiresAt) - now)
}

export function isExpiringSoon(batch: FoodBatch, now: number): boolean {
  const status = getEffectiveStatus(batch, now)
  if (status !== 'AVAILABLE' && status !== 'CLAIMED') {
    return false
  }
  const remaining = getRemainingMs(batch.expiresAt, now)
  return remaining > 0 && remaining < URGENCY_THRESHOLD_MS
}

export function formatCountdown(remainingMs: number): string {
  if (remainingMs <= 0) {
    return 'Expired'
  }

  const totalSeconds = Math.floor(remainingMs / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
  }
  return `${seconds}s`
}

export function generatePin(): string {
  return Math.floor(1000 + Math.random() * 9000).toString()
}

export function calculateImpactStats(
  batches: FoodBatch[],
  now: number,
): ImpactStats {
  let totalMealsSaved = 0
  let availableCount = 0
  let claimedCount = 0
  let expiringSoonCount = 0

  for (const batch of batches) {
    const status = getEffectiveStatus(batch, now)
    if (status === 'COMPLETED') {
      totalMealsSaved += batch.servingsCount
    } else if (status === 'AVAILABLE') {
      availableCount += 1
      if (isExpiringSoon(batch, now)) {
        expiringSoonCount += 1
      }
    } else if (status === 'CLAIMED') {
      claimedCount += 1
      if (isExpiringSoon(batch, now)) {
        expiringSoonCount += 1
      }
    }
  }

  return {
    totalMealsSaved,
    activeBatchesCount: availableCount + claimedCount,
    expiringSoonCount,
    availableCount,
    claimedCount,
    estCo2PreventedKg: Number((totalMealsSaved * CO2_KG_PER_MEAL).toFixed(1)),
  }
}
