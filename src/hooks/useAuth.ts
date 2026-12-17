import {
  getCurrentUser,
  signOut as amplifySignOut,
  type AuthUser,
} from 'aws-amplify/auth'
import { Hub } from 'aws-amplify/utils'
import { useCallback, useEffect, useState } from 'react'
import { isAmplifyConfigured } from '@/lib/amplifyState'

export interface AuthState {
  isConfigured: boolean
  user: AuthUser | null
  isLoading: boolean
  signOut: () => Promise<void>
}

export function useAuth(): AuthState {
  const configured = isAmplifyConfigured()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(configured)

  useEffect(() => {
    if (!configured) {
      return
    }

    let active = true

    const syncUser = () => {
      getCurrentUser()
        .then((currentUser) => {
          if (active) setUser(currentUser)
        })
        .catch(() => {
          if (active) setUser(null)
        })
        .finally(() => {
          if (active) setIsLoading(false)
        })
    }

    syncUser()

    const unsubscribe = Hub.listen('auth', ({ payload }) => {
      if (payload.event === 'signedIn' || payload.event === 'tokenRefresh') {
        syncUser()
      } else if (payload.event === 'signedOut') {
        if (active) setUser(null)
      }
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [configured])

  const signOut = useCallback(async () => {
    if (!configured) {
      return
    }
    await amplifySignOut()
    setUser(null)
  }, [configured])

  return {
    isConfigured: configured,
    user,
    isLoading,
    signOut,
  }
}
