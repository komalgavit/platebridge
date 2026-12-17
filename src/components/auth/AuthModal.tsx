import { lazy, Suspense, useEffect } from 'react'
import { Button } from '@/components/ui/Button'

const AmplifyAuthenticator = lazy(async () => {
  const mod = await import('@aws-amplify/ui-react')
  return { default: mod.Authenticator }
})

interface AuthModalProps {
  isOpen: boolean
  isConfigured: boolean
  isAuthenticated: boolean
  onClose: () => void
}

export function AuthModal({
  isOpen,
  isConfigured,
  isAuthenticated,
  onClose,
}: AuthModalProps) {
  useEffect(() => {
    if (isOpen && isAuthenticated) {
      onClose()
    }
  }, [isOpen, isAuthenticated, onClose])

  if (!isOpen) {
    return null
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2
              id="auth-modal-title"
              className="text-lg font-bold tracking-tight text-stone-900"
            >
              PlateBridge Account
            </h2>
            <p className="mt-0.5 text-xs text-stone-500">
              {isConfigured
                ? 'Sign in with email via Amazon Cognito to sync live batches.'
                : 'Local demo mode is active.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sign in dialog"
            className="cursor-pointer rounded-lg px-2 py-1 text-sm font-semibold text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            ✕
          </button>
        </div>

        {isConfigured ? (
          <Suspense
            fallback={
              <div className="py-8 text-center text-sm text-stone-500">
                Loading sign-in form...
              </div>
            }
          >
            <AmplifyAuthenticator />
          </Suspense>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
              <p className="font-semibold">Backend sandbox not connected yet</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900">
                The app is running with local demo persistence because{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                  amplify_outputs.json
                </code>{' '}
                has not been generated yet. Run{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-mono">
                  npx ampx sandbox
                </code>{' '}
                to deploy Cognito &amp; DynamoDB and enable live authentication.
              </p>
            </div>
            <div className="flex justify-end">
              <Button variant="secondary" onClick={onClose}>
                Continue in Demo Mode
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
