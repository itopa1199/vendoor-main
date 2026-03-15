'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  LayoutDashboard, Package, ShoppingCart, BarChart2,
  Star, Settings, LogOut, Menu, X, ChevronRight,
} from 'lucide-react'
import { useVendorAuthStore } from '@/store/vendorAuth'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { id: 'overview',   label: 'Overview',    icon: LayoutDashboard },
  { id: 'products',   label: 'Products',    icon: Package },
  { id: 'orders',     label: 'Orders',      icon: ShoppingCart },
  { id: 'analytics',  label: 'Analytics',   icon: BarChart2 },
  { id: 'spotlight',  label: 'Spotlight',   icon: Star },
  { id: 'settings',   label: 'Settings',    icon: Settings },
]

interface DashboardLayoutProps {
  children: React.ReactNode
  activeTab: string
  onTabChange: (tab: string) => void
}

export default function DashboardLayout({ children, activeTab, onTabChange }: DashboardLayoutProps) {
  const router = useRouter()
  const { vendor, clearVendorAuth } = useVendorAuthStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  const tabLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Dashboard'

  const handleLogout = () => {
    clearVendorAuth()
    router.push('/vendor/login')
  }

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="px-5 py-6 border-b border-[#E8E8E8]">
        <div className="text-[20px] font-[800] text-[#00853D]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
          Vend<span className="text-[#FFC200]">oor</span>
        </div>
        <div className="text-[11px] text-[#ABABAB] mt-[3px] font-[500]">Vendor Portal</div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="text-[10px] font-[700] uppercase tracking-[0.1em] text-[#ABABAB] px-2 mb-1">Main</p>
        {NAV_ITEMS.slice(0, 4).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { onTabChange(id); setMobileOpen(false) }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-[10px] rounded-[8px] text-[14px] font-[600] transition-all duration-150 mb-[2px]',
              activeTab === id
                ? 'bg-[#E8F7EF] text-[#00853D] font-[700]'
                : 'text-[#4B5563] hover:bg-[#F7F8FA]'
            )}
          >
            <Icon size={18} />
            {label}
            {activeTab === id && <ChevronRight size={14} className="ml-auto" />}
          </button>
        ))}

        <p className="text-[10px] font-[700] uppercase tracking-[0.1em] text-[#ABABAB] px-2 mb-1 mt-5">Store</p>
        {NAV_ITEMS.slice(4).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { onTabChange(id); setMobileOpen(false) }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-[10px] rounded-[8px] text-[14px] font-[600] transition-all duration-150 mb-[2px]',
              activeTab === id
                ? 'bg-[#E8F7EF] text-[#00853D] font-[700]'
                : 'text-[#4B5563] hover:bg-[#F7F8FA]'
            )}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      {/* Bottom vendor chip */}
      <div className="px-3 py-4 border-t border-[#E8E8E8]">
        <div className="flex items-center gap-3 p-[10px] rounded-[10px] hover:bg-[#F7F8FA] transition-colors cursor-pointer">
          <div className="w-9 h-9 rounded-[10px] bg-[#E8F7EF] flex items-center justify-center text-[18px] flex-shrink-0">
            {vendor?.profile_photo ? (
              <img src={vendor.profile_photo} alt="" className="w-full h-full object-cover rounded-[10px]" />
            ) : '🏪'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[13px] font-[700] truncate">{vendor?.name ?? 'My Store'}</p>
            <p className="text-[11px] text-[#ABABAB] truncate">{vendor?.email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2 px-3 py-2 mt-1 text-[13px] text-[#757575] font-[600] hover:text-[#E01D1D] hover:bg-[#FFF0F0] rounded-[8px] transition-colors"
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </>
  )

  return (
    <div className="flex h-screen bg-[#F7F8FA] overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col w-[220px] flex-shrink-0 bg-white border-r border-[#E8E8E8]">
        <SidebarContent />
      </div>

      {/* Mobile sidebar overlay */}
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/40 z-[200]" onClick={() => setMobileOpen(false)} />
          <div className="fixed left-0 top-0 bottom-0 w-[260px] bg-white z-[201] flex flex-col shadow-xl">
            <SidebarContent />
          </div>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="h-[60px] bg-white border-b border-[#E8E8E8] flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden p-1 rounded-[6px] hover:bg-[#F7F8FA] transition-colors"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-[18px] font-[700]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
              {tabLabel}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[13px] text-[#757575] hidden sm:block">{vendor?.name}</span>
            <button
              onClick={() => onTabChange('spotlight')}
              className="bg-[#FFC200] text-black text-[12px] font-[800] px-3 py-[6px] rounded-[6px] hover:bg-[#e6af00] transition-colors hidden sm:block"
            >
              ⭐ Get Spotlight
            </button>
          </div>
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto p-6">
          {children}
        </div>
      </div>
    </div>
  )
}
