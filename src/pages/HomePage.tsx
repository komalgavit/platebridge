import { useEffect, useState } from 'react'
import { AuthModal } from '@/components/auth/AuthModal'
import { DonorView } from '@/components/donor/DonorView'
import { MainLayout } from '@/components/layout/MainLayout'
import { ShelterView } from '@/components/shelter/ShelterView'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/hooks/useAuth'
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
  const [authModalOpen, setAuthModalOpen] = useState(false)

  const { isConfigured, user, isLoading: isAuthLoading, signOut } = useAuth()
  const isAuthenticated = Boolean(user)

  const {
    batches,
    now,
    isCloudMode,
    isLoading: isBatchesLoading,
    syncError,
    addBatch,
    claimBatch,
    confirmPickup,
    resetDemoData,
  } = useBatches({
    userId: user?.userId ?? null,
    isAuthenticated,
  })

  useEffect(() => {
    try {
      localStorage.setItem(ROLE_STORAGE_KEY, role)
    } catch {
      // Ignore storage access errors.
    }
  }, [role])

  const stats = calculateImpactStats(batches, now)
  const userEmail = user?.signInDetails?.loginId ?? user?.username ?? null

  return (
    <MainLayout
      role={role}
      onRoleChange={setRole}
      onResetDemo={resetDemoData}
      isCloudMode={isCloudMode}
      userEmail={userEmail}
      onOpenAuthModal={() => setAuthModalOpen(true)}
      onSignOut={() => void signOut()}
      stats={stats}
    >
      {isCloudMode && !isAuthLoading && !isAuthenticated && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-950">
          <div>
            <p className="font-semibold">Sign in to connect to AWS DynamoDB</p>
            <p className="text-xs text-amber-900">
              Amplify is configured. Sign in with your email via Amazon Cognito
              to view, post, claim, and verify live surplus batches.
            </p>
          </div>
          <Button onClick={() => setAuthModalOpen(true)}>
            Sign In / Create Account
          </Button>
        </div>
      )}

      {syncError && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-medium text-rose-800"
        >
          {syncError}
        </div>
      )}

      {isCloudMode && isAuthenticated && isBatchesLoading ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
          Loading live batches from DynamoDB...
        </div>
      ) : role === 'donor' ? (
        <DonorView batches={batches} now={now} onCreateBatch={addBatch} />
      ) : (
        <ShelterView
          batches={batches}
          now={now}
          onClaimBatch={claimBatch}
          onConfirmPickup={confirmPickup}
        />
      )}

      <AuthModal
        isOpen={authModalOpen}
        isConfigured={isConfigured}
        isAuthenticated={isAuthenticated}
        onClose={() => setAuthModalOpen(false)}
      />
    </MainLayout>
  )
}
