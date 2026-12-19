import type { ReactNode } from 'react'
import type { ImpactStats, UserRole } from '@/types/donation'
import { Footer } from './Footer'
import { Header } from './Header'
import { ImpactBar } from './ImpactBar'

interface MainLayoutProps {
  role: UserRole
  onRoleChange: (role: UserRole) => void
  onResetDemo: () => void
  isCloudMode: boolean
  userEmail?: string | null
  onOpenAuthModal: () => void
  onSignOut: () => void
  stats: ImpactStats
  children: ReactNode
}

export function MainLayout({
  role,
  onRoleChange,
  onResetDemo,
  isCloudMode,
  userEmail,
  onOpenAuthModal,
  onSignOut,
  stats,
  children,
}: MainLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div className="absolute -top-28 -left-24 h-96 w-96 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-sky-300/35 blur-3xl" />
        <div className="absolute -bottom-28 left-1/3 h-80 w-[28rem] rounded-full bg-amber-300/25 blur-3xl" />
      </div>

      <Header
        role={role}
        onRoleChange={onRoleChange}
        onResetDemo={onResetDemo}
        isCloudMode={isCloudMode}
        userEmail={userEmail}
        onOpenAuthModal={onOpenAuthModal}
        onSignOut={onSignOut}
      />

      <div className="relative z-10 flex flex-1 flex-col">
        <ImpactBar stats={stats} />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6">
          {children}
        </main>
        <Footer />
      </div>
    </div>
  )
}
