'use client'
import { useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { ShoppingCart, User, Store, Search } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { useUIStore } from '@/store/ui'
import { cn } from '@/lib/utils'

const CATEGORIES = [
  { slug: 'smartphones', label: 'Phones', hot: true },
  { slug: 'laptops', label: 'Laptops' },
  { slug: 'womens-clothing', label: 'Fashion' },
  { slug: 'home-decoration', label: 'Home' },
  { slug: 'beauty', label: 'Beauty' },
  { slug: 'sports-accessories', label: 'Sports' },
  { slug: 'groceries', label: 'Groceries' },
  { slug: 'fragrances', label: 'Fragrances', isNew: true },
  { slug: 'furniture', label: 'Furniture' },
]

export default function BuyerHeader() {
  const router = useRouter()
  const pathname = usePathname()
  const cartCount = useCartStore((s) => s.count())
  const openCart = useUIStore((s) => s.openCart)
  const openSignIn = useUIStore((s) => s.openSignIn)
  const [query, setQuery] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (query.trim()) router.push(`/buyer/search?q=${encodeURIComponent(query.trim())}`)
  }

  const isCategory = (slug: string) => pathname?.includes(`/buyer/category/${slug}`)

  return (
    <div id="header" className="bg-[#F85606] sticky top-0 z-[300]">
      {/* Main header row */}
      <div className="py-2">
        <div className="max-w-[1280px] mx-auto px-[14px] flex items-center gap-3">
          {/* Logo */}
          <button
            onClick={() => router.push('/buyer')}
            className="font-[800] text-2xl text-white cursor-pointer flex-shrink-0 tracking-tight leading-none"
            style={{ fontFamily: 'var(--font-syne, system-ui)' }}
          >
            Vend<span className="text-[#FFC200]">oor</span>
          </button>

          {/* Search bar */}
          <form onSubmit={handleSearch} className="flex-1 flex items-stretch rounded-[6px] overflow-hidden shadow-[0_2px_8px_rgba(0,0,0,.2)]">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products, brands, categories…"
              className="flex-1 border-none outline-none px-[14px] py-[10px] text-sm min-w-0"
            />
            <button
              type="submit"
              className="bg-[#FFC200] border-none px-[18px] flex items-center justify-center flex-shrink-0 hover:bg-[#e6af00] transition-colors min-w-[52px]"
              aria-label="Search"
            >
              <Search size={20} />
            </button>
          </form>

          {/* Action buttons */}
          <div className="flex items-center gap-1 flex-shrink-0">
            {/* Account */}
            <button
              onClick={openSignIn}
              className="flex flex-col items-center gap-[1px] px-[10px] py-[5px] rounded-[6px] text-white hover:bg-white/15 transition-colors text-[10px] font-[800] whitespace-nowrap"
            >
              <User size={22} />
              <span className="hidden sm:block">Account</span>
            </button>

            {/* Cart */}
            <button
              onClick={openCart}
              className="flex flex-col items-center gap-[1px] px-[10px] py-[5px] rounded-[6px] text-white hover:bg-white/15 transition-colors text-[10px] font-[800] whitespace-nowrap relative"
            >
              <span className="relative">
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-[3px] -right-[3px] bg-[#FFC200] text-black text-[9px] font-[900] min-w-[15px] h-[15px] rounded-full px-[3px] flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </span>
              <span className="hidden sm:block">Cart</span>
            </button>

            {/* Sell */}
            <button
              onClick={() => router.push('/vendor')}
              className="flex flex-col items-center gap-[1px] px-[10px] py-[5px] rounded-[6px] text-white hover:bg-white/15 transition-colors text-[10px] font-[800] whitespace-nowrap"
            >
              <Store size={22} />
              <span className="hidden sm:block">Sell</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category navbar */}
      <div className="bg-white border-b border-[#E8E8E8] overflow-hidden">
        <div className="max-w-[1280px] mx-auto px-[14px] flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => router.push(`/buyer/category/${cat.slug}`)}
              className={cn(
                'px-[14px] py-[9px] text-[13px] font-[700] whitespace-nowrap border-b-2 transition-all duration-150 flex-shrink-0',
                isCategory(cat.slug)
                  ? 'text-[#F85606] border-[#F85606]'
                  : 'text-[#757575] border-transparent hover:text-[#F85606]',
                cat.hot && !isCategory(cat.slug) && 'text-[#E01D1D]',
                cat.isNew && !isCategory(cat.slug) && 'text-[#7C3AED]'
              )}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
