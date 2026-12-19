export type UserRole = 'donor' | 'shelter'

export type BatchStatus = 'AVAILABLE' | 'CLAIMED' | 'COMPLETED' | 'EXPIRED'

export type Allergen = 'Dairy' | 'Gluten' | 'Nuts' | 'Soy' | 'Eggs'

export interface FoodBatch {
  id: string
  donorId: string
  donorName: string
  items: string
  servingsCount: number
  address: string
  allergens: Allergen[]
  expiresAt: string
  status: BatchStatus
  claimedByShelterId?: string | null
  pickupPin: string
  createdAt?: string
  updatedAt?: string
}

export interface CreateBatchInput {
  donorName: string
  items: string
  servingsCount: number
  address: string
  expiryHours: number
  allergens: Allergen[]
}

export interface ImpactStats {
  totalMealsSaved: number
  activeBatchesCount: number
  expiringSoonCount: number
  availableCount: number
  claimedCount: number
  estCo2PreventedKg: number
}
