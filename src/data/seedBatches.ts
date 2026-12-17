import type { Allergen, FoodBatch } from '@/types/donation'

export const ALLERGEN_OPTIONS: Allergen[] = [
  'Dairy',
  'Gluten',
  'Nuts',
  'Soy',
  'Eggs',
]

export const DEFAULT_SHELTER_NAME = 'Hope Haven Winter Shelter'

const MINUTE_MS = 60 * 1000
const HOUR_MS = 60 * MINUTE_MS

export function createSeedBatches(now: number = Date.now()): FoodBatch[] {
  return [
    {
      id: 'batch-dunkin-101',
      restaurantName: "Dunkin' Donuts — Boylston St",
      foodItems: 'Assorted Glazed Donuts, Bagels & Warm Croissant Sandwiches',
      servings: 36,
      pickupAddress: '742 Boylston St, Back Bay (Side Service Counter)',
      createdAt: now - 45 * MINUTE_MS,
      expiresAt: now + 28 * MINUTE_MS,
      allergens: ['Dairy', 'Gluten', 'Eggs'],
      status: 'AVAILABLE',
      pickupPin: '4829',
    },
    {
      id: 'batch-mcd-102',
      restaurantName: "McDonald's — Downtown Crossing",
      foodItems: 'Hot McChicken Sandwiches, Apple Pies & Hash Brown Packs',
      servings: 45,
      pickupAddress: '146 Tremont St, Downtown (Ask for Shift Manager)',
      createdAt: now - 30 * MINUTE_MS,
      expiresAt: now + 105 * MINUTE_MS,
      allergens: ['Gluten', 'Soy'],
      status: 'AVAILABLE',
      pickupPin: '7314',
    },
    {
      id: 'batch-panera-103',
      restaurantName: 'Panera Bread — Newbury Square',
      foodItems: 'Hot Broccoli Cheddar Soup Kettles & Artisan Sourdough Loaves',
      servings: 28,
      pickupAddress: '280 Newbury St, Pickup Shelf B',
      createdAt: now - 20 * MINUTE_MS,
      expiresAt: now + 3 * HOUR_MS + 15 * MINUTE_MS,
      allergens: ['Dairy', 'Gluten'],
      status: 'AVAILABLE',
      pickupPin: '9052',
    },
    {
      id: 'batch-starbucks-104',
      restaurantName: 'Starbucks — Union Station',
      foodItems: 'Warm Oatmeal Cups, Protein Bistro Boxes & Brioche Rolls',
      servings: 22,
      pickupAddress: '50 Massachusetts Ave, Main Concourse Door 3',
      createdAt: now - 70 * MINUTE_MS,
      expiresAt: now + 75 * MINUTE_MS,
      allergens: ['Dairy', 'Gluten', 'Nuts', 'Eggs'],
      status: 'CLAIMED',
      pickupPin: '6183',
      claimedBy: DEFAULT_SHELTER_NAME,
      claimedAt: now - 15 * MINUTE_MS,
    },
    {
      id: 'batch-chipotle-105',
      restaurantName: 'Chipotle — Cambridge Center',
      foodItems: 'Hot Chicken & Black Bean Catering Trays with Rice',
      servings: 54,
      pickupAddress: '101 Main St, Kendall Square',
      createdAt: now - 4 * HOUR_MS,
      expiresAt: now - 1 * HOUR_MS,
      allergens: [],
      status: 'COMPLETED',
      pickupPin: '2940',
      claimedBy: DEFAULT_SHELTER_NAME,
      claimedAt: now - 3 * HOUR_MS,
      completedAt: now - 2 * HOUR_MS,
    },
    {
      id: 'batch-pret-106',
      restaurantName: 'Pret A Manger — Financial District',
      foodItems: 'Fresh Baguettes & Vegetarian Soup Cups',
      servings: 18,
      pickupAddress: '185 Franklin St, Lobby Pickup',
      createdAt: now - 5 * HOUR_MS,
      expiresAt: now - 20 * MINUTE_MS,
      allergens: ['Gluten', 'Dairy'],
      status: 'AVAILABLE',
      pickupPin: '1507',
    },
  ]
}
