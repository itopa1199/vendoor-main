'use client'
import { useRouter } from 'next/navigation'
import { ShoppingCart, Heart } from 'lucide-react'
import { useState } from 'react'
import Stars from '@/components/ui/Stars'
import { ngn, parseImages } from '@/lib/utils'
import { useCart } from '@/hooks/useCart'
import type { Product } from '@/types'
import { cn } from '@/lib/utils'

interface ProductCardProps {
  product: Product
  flash?: boolean
  className?: string
}

export default function ProductCard({ product, flash, className }: ProductCardProps) {
  const router = useRouter()
  const { addToCart } = useCart()
  const [wished, setWished] = useState(false)

  const images = parseImages(product.images)
  const price = product.price

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation()
    addToCart({
      product_uuid: product.product_uuid,
      name: product.name,
      price: product.price,
      quantity: 1,
      images: product.images,
      vendor_uuid: product.vendor_uuid ?? '',
      vendor_name: product.vendor_name,
      vendor_photo: product.vendor_photo,
    })
  }

  const handleWish = (e: React.MouseEvent) => {
    e.stopPropagation()
    setWished((w) => !w)
  }

  return (
    <div
      onClick={() => router.push(`/buyer/product/${product.product_uuid}`)}
      className={cn(
        'bg-white rounded-[10px] overflow-hidden cursor-pointer transition-all duration-200 border border-[#E8E8E8] relative flex flex-col hover:-translate-y-1 hover:shadow-[var(--sh2)]',
        flash && 'w-[180px] flex-shrink-0',
        className
      )}
    >
      {/* Image */}
      <div className="relative overflow-hidden bg-[#F5F5F5] flex items-center justify-center" style={{ height: flash ? 140 : 170 }}>
        {images[0] ? (
          <img
            src={images[0]}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="text-5xl opacity-30 select-none">📦</div>
        )}

        {/* Wishlist */}
        <button
          onClick={handleWish}
          className="absolute top-2 right-2 w-[30px] h-[30px] rounded-full bg-white/92 flex items-center justify-center shadow-sm hover:scale-110 transition-all z-10"
          aria-label="Wishlist"
        >
          <Heart
            size={15}
            className={wished ? 'fill-[#e11d48] text-[#e11d48]' : 'text-[#aaa]'}
          />
        </button>
      </div>

      {/* Body */}
      <div className="px-3 pb-[14px] pt-3 flex flex-col flex-1">
        <p className="text-[13px] font-[700] leading-[1.4] mb-1 line-clamp-2 min-h-[37px]">{product.name}</p>
        <p className="text-[11px] text-[#757575] mb-[5px] truncate">{product.vendor_name}</p>

        <div className="flex items-center gap-[3px] mb-[6px]">
          <Stars rating={4.5} size={12} />
          <span className="text-[11px] text-[#757575]">(
            {Math.floor(product.product_uuid.charCodeAt(0) * 137) % 900 + 50}
          )</span>
        </div>

        <div className="flex items-baseline gap-[6px] flex-wrap mb-1">
          <span className="text-[17px] font-[900] text-[#F85606]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            {ngn(price)}
          </span>
        </div>

        <button
          onClick={handleAddToCart}
          className="mt-auto w-full py-[9px] bg-[#F85606] text-white text-[13px] font-[800] rounded-[6px] hover:bg-[#FF6B2B] transition-colors flex items-center justify-center gap-[6px]"
        >
          <ShoppingCart size={14} />
          Add to Cart
        </button>
      </div>
    </div>
  )
}
