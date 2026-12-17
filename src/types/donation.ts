export type UserRole = 'donor' | 'shelter'

export type BatchStatus = 'AVAILABLE' | 'CLAIMED' | 'COMPLETED' | 'EXPIRED'

export type Allergen = 'Dairy' | 'Gluten' | 'Nuts' | 'Soy' | 'Eggs'

export interface FoodBatch {
  id: string
  restaurantName: string
  foodItems: string
  servings: number
  pickupAddress: string
  createdAt: number
  expiresAt: number
  allergens: Allergen[]
  status: 'AVAILABLE' | 'CLAIMED' | 'COMPLETED'
  pickupPin: string
  claimedBy?: string
  claimedAt?: number
  completedAt?: number
}

export interface CreateBatchInput {
  restaurantName: string
  foodItems: string
  servings: number
  pickupAddress: string
  expiryHours: number
  allergens: Allergen[]
}

export interface ImpactStats {
  totalMealsSaved: number
  activeBatchesCount: number
  availableCount: number
  claimedCount: number
  estCo2PreventedKg: number
}
