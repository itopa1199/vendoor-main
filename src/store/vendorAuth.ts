'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import Cookies from 'js-cookie'

export interface VendorUser {
  uuid: string
  name: string
  email: string
  phone: string
  status: 'pending' | 'approved' | 'rejected'
  profile_photo?: string
}

interface VendorAuthState {
  vendor: VendorUser | null
  token: string | null
  tokenExpiry: number | null
  setVendorAuth: (vendor: VendorUser, token: string, expiry: number) => void
  clearVendorAuth: () => void
  isAuthenticated: () => boolean
}

export const useVendorAuthStore = create<VendorAuthState>()(
  persist(
    (set, get) => ({
      vendor: null,
      token: null,
      tokenExpiry: null,

      setVendorAuth: (vendor, token, expiry) => {
        Cookies.set('vd_vendor_jwt', token, { expires: 7, sameSite: 'lax' })
        Cookies.set('vd_vendor_expiry', String(expiry), { expires: 7, sameSite: 'lax' })
        set({ vendor, token, tokenExpiry: expiry })
      },

      clearVendorAuth: () => {
        Cookies.remove('vd_vendor_jwt')
        Cookies.remove('vd_vendor_expiry')
        set({ vendor: null, token: null, tokenExpiry: null })
      },

      isAuthenticated: () => {
        const { token, tokenExpiry } = get()
        if (!token || !tokenExpiry) return false
        return tokenExpiry > Math.floor(Date.now() / 1000)
      },
    }),
    {
      name: 'vendoor-vendor-auth',
      partialize: (s) => ({ vendor: s.vendor, token: s.token, tokenExpiry: s.tokenExpiry }),
    }
  )
)
