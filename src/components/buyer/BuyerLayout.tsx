'use client'
import { useEffect } from 'react'
import BuyerHeader from '@/components/buyer/BuyerHeader'
import BottomNav from '@/components/buyer/BottomNav'
import CartDrawer from '@/components/buyer/CartDrawer'
import SignInSheet from '@/components/buyer/SignInSheet'
import { useAuthStore } from '@/store/auth'

export default function BuyerLayout({ children }: { children: React.ReactNode }) {
  const refreshIfNeeded = useAuthStore((s) => s.refreshIfNeeded)

  // Start token refresh interval
  useEffect(() => {
    refreshIfNeeded()
    const interval = setInterval(refreshIfNeeded, 60_000) // check every minute
    return () => clearInterval(interval)
  }, [refreshIfNeeded])

  return (
    <div className="min-h-screen bg-[#F5F5F5]" style={{ fontFamily: 'var(--font-manrope, system-ui, sans-serif)' }}>
      <BuyerHeader />
      <main className="pb-[72px]">
        {children}
      </main>
      <BottomNav />
      <CartDrawer />
      <SignInSheet />
    </div>
  )
}
