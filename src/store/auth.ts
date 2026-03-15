'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser, SignInResponse } from '@/types'
import { saveTokens, clearTokens, refreshJwtToken, getUserUuid, getRefreshToken } from '@/lib/axios'

interface AuthState {
  user: AuthUser | null
  token: string | null
  tokenExpiry: number | null
  refreshToken: string | null

  setAuth: (data: SignInResponse) => void
  clearAuth: () => void
  refreshIfNeeded: () => Promise<void>
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      tokenExpiry: null,
      refreshToken: null,

      setAuth: (data: SignInResponse) => {
        saveTokens(data.jwt_token, data.jwt_expiry, data.jwt_refresh, data.data.uuid)
        set({
          user: data.data,
          token: data.jwt_token,
          tokenExpiry: data.jwt_expiry,
          refreshToken: data.jwt_refresh,
        })
      },

      clearAuth: () => {
        clearTokens()
        set({ user: null, token: null, tokenExpiry: null, refreshToken: null })
      },

      refreshIfNeeded: async () => {
        const { tokenExpiry, user } = get()
        if (!tokenExpiry || !user) return
        const now = Math.floor(Date.now() / 1000)
        const nearExpiry = tokenExpiry - now < 300

        if (nearExpiry) {
          const uuid = getUserUuid()
          const refresh = getRefreshToken()
          if (!uuid || !refresh) return
          try {
            const fresh = await refreshJwtToken()
            if (fresh) {
              set((s) => ({ ...s, token: fresh }))
            }
          } catch {
            // silent fail — axios interceptor handles it
          }
        }
      },

      isAuthenticated: () => {
        const { token, tokenExpiry } = get()
        if (!token || !tokenExpiry) return false
        return tokenExpiry > Math.floor(Date.now() / 1000)
      },
    }),
    { name: 'vendoor-auth', partialize: (s) => ({ user: s.user, token: s.token, tokenExpiry: s.tokenExpiry, refreshToken: s.refreshToken }) }
  )
)
