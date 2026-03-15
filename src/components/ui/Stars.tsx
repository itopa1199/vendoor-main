'use client'
import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface StarsProps {
  rating: number
  size?: number
  className?: string
}

export default function Stars({ rating, size = 12, className }: StarsProps) {
  const filled = Math.round(rating)
  return (
    <span className={cn('inline-flex items-center gap-[2px]', className)}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          width={size}
          height={size}
          className={i < filled ? 'fill-[#FFC200] text-[#FFC200]' : 'fill-[#E0E0E0] text-[#E0E0E0]'}
        />
      ))}
    </span>
  )
}
