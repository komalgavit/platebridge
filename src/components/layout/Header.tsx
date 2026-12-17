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
    <header className="sticky top-0 z-20 border-b border-stone-200/90 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-sm font-bold text-white shadow-sm shadow-orange-900/15">
            PB
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-stone-900">
                PlateBridge
              </span>
              <span
                className={`hidden rounded-full px-2 py-0.5 text-[11px] font-semibold sm:inline-block ${
                  isCloudMode
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {isCloudMode ? 'AWS Live' : 'Demo Mode'}
              </span>
            </div>
            <p className="text-xs text-stone-500">
              Connecting surplus hot meals with local shelters
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div
            role="group"
            aria-label="Switch user role"
            className="inline-flex rounded-xl border border-stone-200 bg-stone-100/90 p-1"
          >
            <button
              type="button"
              onClick={() => onRoleChange('donor')}
              aria-pressed={role === 'donor'}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                role === 'donor'
                  ? 'bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/80'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Restaurant Donor
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('shelter')}
              aria-pressed={role === 'shelter'}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                role === 'shelter'
                  ? 'bg-white text-stone-900 shadow-sm ring-1 ring-stone-200/80'
                  : 'text-stone-600 hover:text-stone-900'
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
              <span className="hidden rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700 md:inline-block">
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
