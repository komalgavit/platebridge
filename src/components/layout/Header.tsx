import { Button } from '@/components/ui/Button'
import type { UserRole } from '@/types/donation'

interface HeaderProps {
  role: UserRole
  onRoleChange: (role: UserRole) => void
  onResetDemo: () => void
  isCloudMode: boolean
  userEmail?: string | null
  onOpenAuthModal: () => void
  onSignOut: () => void
}

export function Header({
  role,
  onRoleChange,
  onResetDemo,
  isCloudMode,
  userEmail,
  onOpenAuthModal,
  onSignOut,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/75 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-sm font-bold tracking-tight text-white shadow-xs">
            PB
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">
                PlateBridge
              </span>
              <span
                className={`hidden items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium sm:inline-flex ${
                  isCloudMode
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isCloudMode ? 'bg-emerald-500' : 'bg-slate-400'
                  }`}
                  aria-hidden="true"
                />
                {isCloudMode ? 'AWS Live' : 'Demo Mode'}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Winter surplus food rescue dashboard
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div
            role="group"
            aria-label="Switch user role"
            className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1 shadow-2xs"
          >
            <button
              type="button"
              onClick={() => onRoleChange('donor')}
              aria-pressed={role === 'donor'}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                role === 'donor'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Restaurant Donor
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('shelter')}
              aria-pressed={role === 'shelter'}
              className={`cursor-pointer rounded-full px-4 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                role === 'shelter'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Shelter Receiver
            </button>
          </div>

          <Button
            variant="ghost"
            onClick={onResetDemo}
            className="px-3 py-1.5 text-xs"
            title={
              isCloudMode
                ? 'Refresh batches from DynamoDB'
                : 'Restore initial winter demo batches'
            }
          >
            {isCloudMode ? 'Refresh' : 'Reset Demo'}
          </Button>

          {userEmail ? (
            <div className="flex items-center gap-2">
              <span className="hidden rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 md:inline-block">
                {userEmail}
              </span>
              <Button
                variant="secondary"
                onClick={onSignOut}
                className="px-3 py-1.5 text-xs"
              >
                Sign Out
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              onClick={onOpenAuthModal}
              className="px-3 py-1.5 text-xs"
            >
              Sign In
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}
