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
      donorId: 'demo-donor-dunkin',
      donorName: "Dunkin' Donuts — Boylston St",
      items: 'Assorted Glazed Donuts, Bagels & Warm Croissant Sandwiches',
      servingsCount: 36,
      address: '742 Boylston St, Back Bay (Side Service Counter)',
      createdAt: new Date(now - 45 * MINUTE_MS).toISOString(),
      expiresAt: new Date(now + 28 * MINUTE_MS).toISOString(),
      allergens: ['Dairy', 'Gluten', 'Eggs'],
      status: 'AVAILABLE',
      claimedByShelterId: null,
      pickupPin: '4829',
    },
    {
      id: 'batch-mcd-102',
      donorId: 'demo-donor-mcd',
      donorName: "McDonald's — Downtown Crossing",
      items: 'Hot McChicken Sandwiches, Apple Pies & Hash Brown Packs',
      servingsCount: 45,
      address: '146 Tremont St, Downtown (Ask for Shift Manager)',
      createdAt: new Date(now - 30 * MINUTE_MS).toISOString(),
      expiresAt: new Date(now + 105 * MINUTE_MS).toISOString(),
      allergens: ['Gluten', 'Soy'],
      status: 'AVAILABLE',
      claimedByShelterId: null,
      pickupPin: '7314',
    },
    {
      id: 'batch-panera-103',
      donorId: 'demo-donor-panera',
      donorName: 'Panera Bread — Newbury Square',
      items: 'Hot Broccoli Cheddar Soup Kettles & Artisan Sourdough Loaves',
      servingsCount: 28,
      address: '280 Newbury St, Pickup Shelf B',
      createdAt: new Date(now - 20 * MINUTE_MS).toISOString(),
      expiresAt: new Date(now + 3 * HOUR_MS + 15 * MINUTE_MS).toISOString(),
      allergens: ['Dairy', 'Gluten'],
      status: 'AVAILABLE',
      claimedByShelterId: null,
      pickupPin: '9052',
    },
    {
      id: 'batch-starbucks-104',
      donorId: 'demo-donor-starbucks',
      donorName: 'Starbucks — Union Station',
      items: 'Warm Oatmeal Cups, Protein Bistro Boxes & Brioche Rolls',
      servingsCount: 22,
      address: '50 Massachusetts Ave, Main Concourse Door 3',
      createdAt: new Date(now - 70 * MINUTE_MS).toISOString(),
      expiresAt: new Date(now + 75 * MINUTE_MS).toISOString(),
      allergens: ['Dairy', 'Gluten', 'Nuts', 'Eggs'],
      status: 'CLAIMED',
      claimedByShelterId: DEFAULT_SHELTER_NAME,
      pickupPin: '6183',
    },
    {
      id: 'batch-chipotle-105',
      donorId: 'demo-donor-chipotle',
      donorName: 'Chipotle — Cambridge Center',
      items: 'Hot Chicken & Black Bean Catering Trays with Rice',
      servingsCount: 54,
      address: '101 Main St, Kendall Square',
      createdAt: new Date(now - 4 * HOUR_MS).toISOString(),
      expiresAt: new Date(now - 1 * HOUR_MS).toISOString(),
      allergens: [],
      status: 'COMPLETED',
      claimedByShelterId: DEFAULT_SHELTER_NAME,
      pickupPin: '2940',
    },
    {
      id: 'batch-pret-106',
      donorId: 'demo-donor-pret',
      donorName: 'Pret A Manger — Financial District',
      items: 'Fresh Baguettes & Vegetarian Soup Cups',
      servingsCount: 18,
      address: '185 Franklin St, Lobby Pickup',
      createdAt: new Date(now - 5 * HOUR_MS).toISOString(),
      expiresAt: new Date(now - 20 * MINUTE_MS).toISOString(),
      allergens: ['Gluten', 'Dairy'],
      status: 'AVAILABLE',
      claimedByShelterId: null,
      pickupPin: '1507',
    },
  ]
}
