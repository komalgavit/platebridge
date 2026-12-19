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
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-emerald-50/50 via-slate-50 to-slate-50">
      <Header
        role={role}
        onRoleChange={onRoleChange}
        onResetDemo={onResetDemo}
        isCloudMode={isCloudMode}
        userEmail={userEmail}
        onOpenAuthModal={onOpenAuthModal}
        onSignOut={onSignOut}
      />
      <ImpactBar stats={stats} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6">
        {children}
      </main>
      <Footer />
    </div>
  )
}
