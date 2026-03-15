'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { productsApi, vendorsApi } from '@/lib/api'
import type { Product, Vendor } from '@/types'
import ProductCard from '@/components/buyer/ProductCard'
import { ProductCardSkeleton } from '@/components/ui/Skeleton'
import { ngn } from '@/lib/utils'

// ─── Hero Slides ─────────────────────────────────────────────────────────────
const HERO_SLIDES = [
  { tag: 'Flash Sale', title: 'Up to 60% off Electronics', sub: 'Phones, laptops, earbuds and more — shipped same day', cta: 'Shop Now →', cat: 'smartphones', bg: 'linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)' },
  { tag: 'New Arrivals', title: 'Fresh Fashion Drop', sub: 'Latest styles for men and women, campus-ready fits', cta: 'Explore →', cat: 'womens-clothing', bg: 'linear-gradient(135deg,#2d0a00,#6b1a00,#f85606)' },
  { tag: 'Fast Delivery', title: 'Order by 2pm, Get Today', sub: 'Same-day delivery on thousands of products near you', cta: 'Order Now →', cat: 'groceries', bg: 'linear-gradient(135deg,#003d1a,#006b2e,#00a846)' },
  { tag: 'Top Rated', title: 'Verified Vendor Picks', sub: 'Handpicked products from our 5-star spotlight vendors', cta: 'View Vendors →', cat: 'smartphones', bg: 'linear-gradient(135deg,#1a0030,#3d0080,#7c3aed)' },
]

// ─── Categories ───────────────────────────────────────────────────────────────
const CATEGORIES = [
  { slug: 'smartphones', label: 'Phones', emoji: '📱' },
  { slug: 'laptops', label: 'Laptops', emoji: '💻' },
  { slug: 'womens-clothing', label: "Women's", emoji: '👗' },
  { slug: 'mens-clothing', label: "Men's", emoji: '👔' },
  { slug: 'beauty', label: 'Beauty', emoji: '✨' },
  { slug: 'fragrances', label: 'Fragrances', emoji: '🌸' },
  { slug: 'home-decoration', label: 'Home Decor', emoji: '🛋️' },
  { slug: 'groceries', label: 'Groceries', emoji: '🛒' },
  { slug: 'sports-accessories', label: 'Sports', emoji: '🏋️' },
  { slug: 'skin-care', label: 'Skincare', emoji: '💧' },
]

// ─── Product sections ─────────────────────────────────────────────────────────
const SECTIONS = [
  { label: 'Phones & Tablets', category: 'smartphones' },
  { label: 'Laptops & Computing', category: 'laptops' },
  { label: 'Fashion & Clothing', category: 'womens-clothing' },
  { label: 'Beauty & Health', category: 'beauty' },
  { label: 'Groceries & Food', category: 'groceries' },
]

function useCountdown(seconds: number) {
  const [secs, setSecs] = useState(seconds)
  useEffect(() => {
    const t = setInterval(() => setSecs((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(t)
  }, [])
  const h = Math.floor(secs / 3600).toString().padStart(2, '0')
  const m = Math.floor((secs % 3600) / 60).toString().padStart(2, '0')
  const s = (secs % 60).toString().padStart(2, '0')
  return { h, m, s }
}

export default function BuyerHomePage() {
  const router = useRouter()
  const [heroIdx, setHeroIdx] = useState(0)
  const [sectionProds, setSectionProds] = useState<Record<string, Product[]>>({})
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loadingMap, setLoadingMap] = useState<Record<string, boolean>>({})
  const heroTimer = useRef<ReturnType<typeof setInterval> | null>(null)
  const { h, m, s } = useCountdown(2 * 3600 + 45 * 60)

  // Auto-advance hero
  useEffect(() => {
    heroTimer.current = setInterval(() => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length), 4500)
    return () => { if (heroTimer.current) clearInterval(heroTimer.current) }
  }, [])

  const goHero = (i: number) => {
    setHeroIdx(i)
    if (heroTimer.current) clearInterval(heroTimer.current)
    heroTimer.current = setInterval(() => setHeroIdx((idx) => (idx + 1) % HERO_SLIDES.length), 4500)
  }

  // Load products for each section
  useEffect(() => {
    SECTIONS.forEach(async ({ category }) => {
      setLoadingMap((m) => ({ ...m, [category]: true }))
      try {
        const res = await productsApi.fetch({ category, limit: 10 })
        setSectionProds((prev) => ({ ...prev, [category]: res.data.products ?? [] }))
      } finally {
        setLoadingMap((m) => ({ ...m, [category]: false }))
      }
    })
  }, [])

  // Load vendors
  useEffect(() => {
    vendorsApi.browse().then((res) => setVendors(res.data.vendors ?? []))
  }, [])

  const slide = HERO_SLIDES[heroIdx]

  return (
    <div className="page-enter">
      {/* ── Hero Banner ────────────────────────────────────────────── */}
      <div className="relative overflow-hidden bg-[#1a1a1a] mb-[10px]">
        <div
          className="flex transition-transform duration-500 ease-[cubic-bezier(.4,0,.2,1)]"
          style={{ transform: `translateX(-${heroIdx * 100}%)` }}
        >
          {HERO_SLIDES.map((sl, i) => (
            <div
              key={i}
              className="w-full flex-shrink-0 h-[300px] md:h-[360px] relative flex items-center overflow-hidden"
              style={{ background: sl.bg }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/25 to-transparent" />
              <div className="relative z-10 px-11 max-w-[540px]">
                <span className="inline-block bg-[#FFC200] text-black text-[10px] font-[900] px-[10px] py-[3px] rounded-full uppercase tracking-[.07em] mb-[10px]">
                  {sl.tag}
                </span>
                <h1 className="text-white font-[800] leading-[1.15] mb-2 text-[clamp(20px,3vw,34px)]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
                  {sl.title}
                </h1>
                <p className="text-white/82 text-[13px] mb-4 leading-[1.5] hidden sm:block">{sl.sub}</p>
                <button
                  onClick={() => router.push(`/buyer/category/${sl.cat}`)}
                  className="inline-flex items-center gap-2 bg-[#F85606] text-white px-[22px] py-[10px] rounded-[6px] text-[14px] font-[800] hover:bg-[#FF6B2B] hover:translate-x-1 transition-all"
                >
                  {sl.cta}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Dots */}
        <div className="absolute bottom-[10px] left-1/2 -translate-x-1/2 flex gap-[6px] z-20">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => goHero(i)}
              className={`h-[7px] rounded-full transition-all duration-300 cursor-pointer ${i === heroIdx ? 'w-5 bg-white' : 'w-[7px] bg-white/50'}`}
            />
          ))}
        </div>

        {/* Arrows */}
        <button onClick={() => goHero((heroIdx - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)} className="absolute left-[10px] top-1/2 -translate-y-1/2 w-[34px] h-[34px] bg-white/80 rounded-full flex items-center justify-center text-base hover:bg-white z-20 transition-colors">‹</button>
        <button onClick={() => goHero((heroIdx + 1) % HERO_SLIDES.length)} className="absolute right-[10px] top-1/2 -translate-y-1/2 w-[34px] h-[34px] bg-white/80 rounded-full flex items-center justify-center text-base hover:bg-white z-20 transition-colors">›</button>
      </div>

      {/* ── Flash Sale ─────────────────────────────────────────────── */}
      <div className="bg-white mb-[10px]">
        <div className="bg-gradient-to-r from-[#E01D1D] to-[#FF4444] px-4 py-[10px] flex items-center gap-3 flex-wrap">
          <div className="text-white font-[800] text-base flex items-center gap-2" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            ⚡ Flash Sale
          </div>
          <span className="text-white/80 text-[13px] font-[600] ml-2">Ends in:</span>
          <div className="flex items-center gap-[5px] ml-auto">
            {[h, m, s].map((unit, i) => (
              <span key={i} className="flex items-center gap-[5px]">
                <span className="bg-black/30 text-white font-[800] text-base min-w-[34px] h-[34px] rounded-[5px] flex items-center justify-center">
                  {unit}
                </span>
                {i < 2 && <span className="text-white/80 font-[900] text-base">:</span>}
              </span>
            ))}
          </div>
        </div>
        <div className="scroll-x px-4 py-3 pb-4">
          {loadingMap['smartphones']
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : (sectionProds['smartphones'] ?? []).slice(0, 6).map((p) => (
                <ProductCard key={p.product_uuid} product={p} flash />
              ))}
        </div>
      </div>

      {/* ── Spotlight Vendors ──────────────────────────────────────── */}
      {vendors.length > 0 && (
        <div className="bg-gradient-to-r from-[#FFF8E6] to-[#FEF0CC] border-y-2 border-[#FFC200] mb-[10px] py-[14px]">
          <div className="flex items-center justify-between px-4 mb-3">
            <div className="font-[800] text-base flex items-center gap-2" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
              ⭐ Spotlight Vendors
              <span className="text-[12px] font-[600] text-[#757575]">Handpicked & Verified</span>
            </div>
            <button onClick={() => router.push('/buyer/vendors')} className="text-[12px] font-[700] text-[#F85606]">See all →</button>
          </div>
          <div className="scroll-x px-[14px] pb-1">
            {vendors.slice(0, 6).map((v) => (
              <div
                key={v.uuid}
                onClick={() => router.push(`/buyer/vendor/${v.uuid}`)}
                className="flex-shrink-0 w-[200px] bg-white rounded-[10px] border-2 border-[#F5D77A] overflow-hidden cursor-pointer hover:-translate-y-1 hover:shadow-[0_6px_20px_rgba(248,86,6,.18)] hover:border-[#F85606] transition-all"
              >
                <div className="h-[90px] flex items-center justify-center bg-gradient-to-br from-[#FFF3E0] to-[#FFE0B2] relative">
                  {v.profile_photo ? (
                    <img src={v.profile_photo} alt={v.name} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <span className="text-4xl">🏪</span>
                  )}
                  <span className="absolute top-[7px] left-[7px] bg-[#FFC200] text-black text-[9px] font-[900] px-2 py-[2px] rounded-full uppercase tracking-[.05em]">★ Spotlight</span>
                </div>
                <div className="p-[10px_12px]">
                  <p className="text-[13px] font-[800] truncate">{v.name}</p>
                  <p className="text-[11px] text-[#757575]">{v.email}</p>
                </div>
                <div className="bg-[#F85606] text-white text-center py-[6px] text-[11px] font-[800]">Visit Store →</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Shop by Category ───────────────────────────────────────── */}
      <div className="bg-white mb-[10px] px-4 py-[14px]">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-[800] text-[15px]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>Shop by Category</h2>
          <button onClick={() => router.push('/buyer/categories')} className="text-[12px] font-[700] text-[#F85606]">All categories</button>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(72px,1fr))] gap-[10px]">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => router.push(`/buyer/category/${cat.slug}`)}
              className="flex flex-col items-center gap-[6px] hover:-translate-y-[2px] transition-transform group"
            >
              <div className="w-[54px] h-[54px] rounded-[14px] bg-[#F5F5F5] flex items-center justify-center text-2xl mx-auto group-hover:bg-[#FFF3EE] transition-colors">
                {cat.emoji}
              </div>
              <span className="text-[11px] font-[700] text-center leading-[1.2]">{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ── Deal Banners ───────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-[10px] px-[14px] mb-[10px]">
        <button onClick={() => router.push('/buyer/category/smartphones')} className="rounded-[10px] p-[18px] relative overflow-hidden min-h-[110px] flex flex-col justify-end hover:scale-[.99] transition-transform" style={{ background: 'linear-gradient(135deg,#1a1a2e,#0f3460)' }}>
          <span className="text-[10px] font-[900] text-[#FFC200] uppercase tracking-[.06em] mb-1">Trending</span>
          <span className="text-white font-[800] text-[17px] leading-[1.2] block mb-2" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>Top Phones &amp; Gadgets</span>
          <span className="inline-block bg-[#FFC200] text-black text-[11px] font-[800] px-3 py-1 rounded-full">Shop Now →</span>
        </button>
        <button onClick={() => router.push('/buyer/category/beauty')} className="rounded-[10px] p-[18px] relative overflow-hidden min-h-[110px] flex flex-col justify-end hover:scale-[.99] transition-transform" style={{ background: 'linear-gradient(135deg,#3d0050,#7c3aed)' }}>
          <span className="text-[10px] font-[900] text-[#e9d5ff] uppercase tracking-[.06em] mb-1">Beauty Deals</span>
          <span className="text-white font-[800] text-[17px] leading-[1.2] block mb-2" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>Up to 40% Off</span>
          <span className="inline-block bg-white text-[#7C3AED] text-[11px] font-[800] px-3 py-1 rounded-full">Explore →</span>
        </button>
      </div>

      {/* ── Product Sections ───────────────────────────────────────── */}
      {SECTIONS.map(({ label, category }) => (
        <div key={category} className="bg-white mb-[10px]">
          <div className="flex items-center justify-between px-4 pt-3">
            <h2 className="font-[800] text-[15px] flex items-center gap-2" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
              {label}
            </h2>
            <button
              onClick={() => router.push(`/buyer/category/${category}`)}
              className="bg-[#F85606] text-white text-[11px] font-[800] px-[14px] py-[5px] rounded-full hover:bg-[#FF6B2B] transition-colors"
            >
              See all
            </button>
          </div>
          <div className="scroll-x px-[14px] py-3 pb-4">
            {loadingMap[category]
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="flex-shrink-0 w-[185px]">
                    <ProductCardSkeleton />
                  </div>
                ))
              : (sectionProds[category] ?? []).map((p) => (
                  <div key={p.product_uuid} className="flex-shrink-0 w-[200px]">
                    <ProductCard product={p} />
                  </div>
                ))}
          </div>
        </div>
      ))}
    </div>
  )
}
