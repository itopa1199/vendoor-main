'use client'
import { useRouter } from 'next/navigation'

const ALL_CATEGORIES = [
  { slug: 'smartphones', label: 'Phones & Tablets', emoji: '📱', count: '2,400+ products' },
  { slug: 'laptops', label: 'Laptops & Computing', emoji: '💻', count: '800+ products' },
  { slug: 'womens-clothing', label: "Women's Fashion", emoji: '👗', count: '5,100+ products' },
  { slug: 'mens-clothing', label: "Men's Fashion", emoji: '👔', count: '3,200+ products' },
  { slug: 'beauty', label: 'Beauty & Health', emoji: '✨', count: '1,900+ products' },
  { slug: 'fragrances', label: 'Fragrances', emoji: '🌸', count: '440+ products' },
  { slug: 'home-decoration', label: 'Home Decor', emoji: '🛋️', count: '1,200+ products' },
  { slug: 'furniture', label: 'Furniture', emoji: '🪑', count: '600+ products' },
  { slug: 'groceries', label: 'Groceries & Food', emoji: '🛒', count: '3,800+ products' },
  { slug: 'sports-accessories', label: 'Sports & Fitness', emoji: '🏋️', count: '900+ products' },
  { slug: 'skin-care', label: 'Skincare', emoji: '💧', count: '700+ products' },
  { slug: 'sunglasses', label: 'Sunglasses', emoji: '🕶️', count: '320+ products' },
  { slug: 'vehicle', label: 'Automotive', emoji: '🚗', count: '210+ products' },
  { slug: 'tops', label: 'Tops & T-Shirts', emoji: '👕', count: '1,600+ products' },
]

export default function CategoriesPage() {
  const router = useRouter()

  return (
    <div className="page-enter">
      <div className="bg-white py-[9px] border-b border-[#E8E8E8] mb-[10px]">
        <div className="max-w-[1280px] mx-auto px-[14px] flex items-center gap-[5px] text-xs text-[#757575]">
          <button onClick={() => router.push('/buyer')} className="hover:text-[#F85606]">Home</button>
          <span>›</span>
          <span className="text-[#1A1A1A]">Categories</span>
        </div>
      </div>

      <div className="max-w-[1280px] mx-auto px-[14px] pb-8">
        <div className="bg-white rounded-[6px] p-[18px] shadow-[var(--sh)]">
          <h1 className="text-[16px] font-[800] mb-4 pb-[10px] border-b border-[#E8E8E8]"
            style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            All Categories
          </h1>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {ALL_CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => router.push(`/buyer/category/${cat.slug}`)}
                className="flex flex-col items-center gap-[6px] p-4 rounded-[10px] border border-[#E8E8E8] hover:border-[#F85606] hover:bg-[#FFF3EE] transition-all group"
              >
                <span className="text-3xl group-hover:scale-110 transition-transform">{cat.emoji}</span>
                <span className="text-[13px] font-[700] text-center leading-[1.2]">{cat.label}</span>
                <span className="text-[10px] text-[#ABABAB] font-[600]">{cat.count}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
