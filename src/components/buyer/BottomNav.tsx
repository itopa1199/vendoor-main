'use client'
import { useRouter, usePathname } from 'next/navigation'
import { Home, Grid, ShoppingCart, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCartStore } from '@/store/cart'
import { useUIStore } from '@/store/ui'

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home, href: '/buyer' },
  { id: 'categories', label: 'Categories', icon: Grid, href: '/buyer/categories' },
  { id: 'cart', label: 'Cart', icon: ShoppingCart, href: null },
  { id: 'account', label: 'Account', icon: User, href: null },
]

export default function BottomNav() {
  const router = useRouter()
  const pathname = usePathname()
  const cartCount = useCartStore((s) => s.count())
  const openCart = useUIStore((s) => s.openCart)
  const openSignIn = useUIStore((s) => s.openSignIn)

  const isActive = (href: string | null) => {
    if (!href) return false
    if (href === '/buyer') return pathname === '/buyer'
    return pathname?.startsWith(href)
  }

  const handleClick = (item: (typeof NAV_ITEMS)[0]) => {
    if (item.id === 'cart') { openCart(); return }
    if (item.id === 'account') { openSignIn(); return }
    if (item.href) router.push(item.href)
  }

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-[400] bg-white border-t border-[#E8E8E8] pb-[max(6px,env(safe-area-inset-bottom))]">
      <div className="flex justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          return (
            <button
              key={item.id}
              onClick={() => handleClick(item)}
              className={cn(
                'flex flex-col items-center gap-[2px] px-[10px] pt-[6px] pb-1 text-[10px] font-[800] relative transition-colors',
                active ? 'text-[#F85606]' : 'text-[#ABABAB]'
              )}
            >
              <span className="relative flex items-center justify-center w-6 h-6">
                <Icon size={24} />
                {item.id === 'cart' && cartCount > 0 && (
                  <span className="absolute -top-[1px] -right-[5px] bg-[#F85606] text-white text-[9px] font-[900] min-w-[15px] h-[15px] rounded-full px-[3px] flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </span>
              {item.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
