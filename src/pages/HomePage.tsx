import { useEffect, useState } from 'react'
import { DonorView } from '@/components/donor/DonorView'
import { MainLayout } from '@/components/layout/MainLayout'
import { ShelterView } from '@/components/shelter/ShelterView'
import { useBatches } from '@/hooks/useBatches'
import type { UserRole } from '@/types/donation'
import { calculateImpactStats } from '@/utils/batchHelpers'

const ROLE_STORAGE_KEY = 'platebridge:role:v1'

function loadStoredRole(): UserRole {
  try {
    const saved = localStorage.getItem(ROLE_STORAGE_KEY)
    if (saved === 'donor' || saved === 'shelter') {
      return saved
    }
  } catch {
    // Ignore storage access errors.
  }
  return 'shelter'
}

export function HomePage() {
  const [role, setRole] = useState<UserRole>(loadStoredRole)
  const {
    batches,
    now,
    addBatch,
    claimBatch,
    confirmPickup,
    resetDemoData,
  } = useBatches()

  useEffect(() => {
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, role)
    } catch {
      // Ignore storage access errors.
    }
  }, [role])

  const stats = calculateImpactStats(batches, now)

  return (
    <MainLayout
      role={role}
      onRoleChange={setRole}
      onResetDemo={resetDemoData}
      stats={stats}
    >
      {role === 'donor' ? (
        <DonorView
          batches={batches}
          now={now}
          onCreateBatch={addBatch}
        />
      ) : (
        <ShelterView
          batches={batches}
          now={now}
          onClaimBatch={claimBatch}
          onConfirmPickup={confirmPickup}
        />
      )}
    </MainLayout>
  )
}
