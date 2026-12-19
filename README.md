# PlateBridge

**Winter Hacks 2026** — A web-based Restaurant-to-Shelter Surplus Food Donation platform that connects restaurants and quick-service chains (such as McDonald's, Dunkin' Donuts, Panera Bread, and Starbucks) with local shelters to rescue hot surplus meals before they expire.

---

## Overview

Every evening, restaurants and cafes discard safe-to-eat surplus food while local winter shelters work to meet rising seasonal demand. **PlateBridge** streamlines surplus meal rescue into a fast, verifiable handoff workflow:

1. **Restaurants** post surplus batches in seconds with servings count, allergen tags, and a safe-to-eat time window, receiving an auto-generated **4-digit pickup PIN**.
2. **Shelters** view available batches sorted by soonest expiry, claim a batch atomically to unlock the exact pickup address, and confirm handover at pickup using the donor's 4-digit PIN.
3. A live **Impact Bar** tracks **Total Meals Saved**, **Active Batches**, and **Estimated CO₂ Prevented** (`1.5 kg CO₂e / meal`) in real time.

---

## Key Features

- **Donor Portal**
  - Quick-post form for restaurant name, food items, servings count, pickup address, safe-to-eat expiry window (with `30 min`, `1 hr`, `2 hrs`, and `4 hrs` presets), and multi-select allergen tags (`Dairy`, `Gluten`, `Nuts`, `Soy`, `Eggs`).
  - Live status filtering and badges (`AVAILABLE`, `CLAIMED`, `COMPLETED`, `EXPIRED`) with each batch's auto-generated 4-digit pickup PIN.
- **Shelter Portal**
  - Available batches sorted by shortest remaining safe-to-eat countdown timer first.
  - Live 1-second countdown timers and **`Expiring Soon`** urgency badges when less than 45 minutes remain.
  - Exact pickup address remains hidden until the shelter claims the batch.
- **Atomic Claiming & Pickup Verification**
  - Prevents double-claiming across concurrent shelters using a DynamoDB conditional update (`#status = :available` and unclaimed check) in the cloud resolver and an atomic guard in local mode.
  - Claimed batches require entering the donor's matching 4-digit PIN under **Confirm Pickup** to transition to `COMPLETED` and update community impact metrics.
- **Role Switcher & Local Demo Mode**
  - Instant header toggle between **Restaurant Donor** and **Shelter Receiver** for end-to-end testing in a single session.
  - Clean fallback to `localStorage` seeded with realistic winter QSR batches whenever `amplify_outputs.json` is not present, allowing full testing without cloud credentials.
  - Lightweight Cognito **Sign In / Sign Out** modal (`AuthModal`) ready for live AWS environments.

---

## Architecture & Tech Stack

### Frontend
- **React 19** + **TypeScript**
- **Vite 8** (`@vitejs/plugin-react`)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **AWS Amplify JS v6** (`aws-amplify`) & **Amplify UI** (`@aws-amplify/ui-react`)

### Backend (AWS Amplify Gen 2)
Defined under [`amplify/`](./amplify):
- **Backend Entry** ([`amplify/backend.ts`](./amplify/backend.ts)): Combines the `auth` and `data` resource definitions using `defineBackend`.
- **Authentication** ([`amplify/auth/resource.ts`](./amplify/auth/resource.ts)): Configures Amazon Cognito email-based sign-in and registration (`loginWith: { email: true }`).
- **GraphQL Data Schema** ([`amplify/data/resource.ts`](./amplify/data/resource.ts)): Uses AppSync with Amazon Cognito User Pool (`userPool`) as the default authorization mode:
  - `BatchStatus` enum: `AVAILABLE`, `CLAIMED`, `COMPLETED`, `EXPIRED`.
  - `FoodBatch` model: `donorId`, `donorName`, `items`, `servingsCount`, `address`, `allergens`, `expiresAt` (`datetime`), `status`, `claimedByShelterId`, and `pickupPin`, allowing authenticated users to `create`, `read`, and `update` records.
  - `claimFoodBatch` custom mutation: Accepts `id` and `claimedByShelterId`, backed by a custom AppSync JS resolver targeting the `FoodBatch` DynamoDB data source.
- **Atomic DynamoDB Claim Resolver** ([`amplify/data/claimFoodBatch.js`](./amplify/data/claimFoodBatch.js)): Executes an `UpdateItem` operation with a DynamoDB condition expression (`#status = :available AND (attribute_not_exists(#claimedByShelterId) OR attribute_type(#claimedByShelterId, :nullType))`) so two shelters cannot claim the same batch simultaneously.
- **Client Sync & Fallback** ([`src/main.tsx`](./src/main.tsx) & [`src/hooks/useBatches.ts`](./src/hooks/useBatches.ts)): Dynamically loads `../amplify_outputs.json` when present to enable Cognito auth, AppSync `FoodBatch` queries/mutations, and `onCreate`/`onUpdate` subscriptions; otherwise falls back to `localStorage` Demo Mode.

### Project Structure

```text
platebridge/
├── amplify/
│   ├── auth/
│   │   └── resource.ts          # Amazon Cognito email auth
│   ├── data/
│   │   ├── claimFoodBatch.js    # AppSync JS DynamoDB conditional claim resolver
│   │   └── resource.ts          # FoodBatch model & claimFoodBatch mutation
│   ├── backend.ts               # Amplify Gen 2 backend definition
│   └── tsconfig.json
├── src/
│   ├── components/
│   │   ├── auth/                # AuthModal (Cognito Authenticator / Demo notice)
│   │   ├── donor/               # PostBatchForm, DonorBatchCard, DonorView
│   │   ├── layout/              # Header (Role Switcher), ImpactBar, MainLayout, Footer
│   │   ├── shelter/             # ShelterBatchCard, ShelterView
│   │   └── ui/                  # Badge, Button
│   ├── data/
│   │   └── seedBatches.ts       # Winter QSR mock dataset for Demo Mode
│   ├── hooks/
│   │   ├── useAuth.ts           # Cognito session & Hub listener
│   │   └── useBatches.ts        # Amplify DynamoDB client + localStorage fallback
│   ├── lib/
│   │   └── amplifyState.ts      # Runtime Amplify configuration flag
│   ├── pages/
│   │   └── HomePage.tsx         # Main application page
│   ├── types/
│   │   └── donation.ts          # Shared TypeScript interfaces
│   ├── utils/
│   │   └── batchHelpers.ts      # Expiry countdowns, status evaluation, impact math
│   ├── App.tsx
│   ├── index.css                # Tailwind CSS v4 entry & base theme
│   └── main.tsx                 # Conditional Amplify.configure + React root
├── index.html
├── package.json
└── vite.config.ts
```

---

## Local Setup Instructions

### Prerequisites
- **Node.js** (v20+ recommended) and **npm**
- *(Optional, for cloud deployment)* An active **AWS account** with configured credentials

### 1. Run Locally (Demo Mode)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:5173/](http://localhost:5173/) in your browser.
4. Use the **Restaurant Donor / Shelter Receiver** toggle in the header to test posting batches, claiming them to unlock addresses, and verifying handoffs with the 4-digit PIN. Use **Reset Demo** at any time to restore the initial winter seed dataset.

### 2. Run Quality Checks

```bash
npm run lint
npm run build
```

### 3. Deploy the AWS Amplify Gen 2 Sandbox (Optional)

When connected to an AWS account with permissions to provision Cognito, AppSync, and DynamoDB:

```bash
npx ampx sandbox
```

Once `npx ampx sandbox` completes and generates `amplify_outputs.json` in the project root, reload [http://localhost:5173/](http://localhost:5173/) and click **Sign In** in the header to authenticate with Cognito and sync batches live with DynamoDB.

---

## Cloud Deployment Status

The AWS Amplify Gen 2 backend (`amplify/backend.ts`, `amplify/auth/resource.ts`, `amplify/data/resource.ts`, and `amplify/data/claimFoodBatch.js`) is fully implemented and TypeScript type-checked (`npx tsc -p amplify/tsconfig.json --noEmit`). Currently, the app runs in **local Demo Mode** (`localStorage`) while awaiting **AWS Support** to clear a Free Plan portal redirect flag on the target AWS account before running `npx ampx sandbox`.

---

## AI Tool Attribution

**Google Antigravity** and **Gemini** were used to assist with project scaffolding, frontend/backend prototyping, and documentation for **Winter Hacks 2026**.
