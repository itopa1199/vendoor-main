'use client'
import { cn } from '@/lib/utils'
import { Loader2 } from 'lucide-react'
import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'yellow' | 'ghost' | 'danger' | 'dark'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  fullWidth?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, fullWidth, className, children, disabled, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center gap-2 font-bold rounded-[var(--r)] transition-all duration-150 select-none'

    const variants = {
      primary: 'bg-[#F85606] text-white hover:bg-[#FF6B2B] active:scale-[0.98]',
      secondary: 'bg-[#F5F5F5] text-[#1A1A1A] border border-[#E8E8E8] hover:bg-[#EBEBEB]',
      yellow: 'bg-[#FFC200] text-black hover:bg-[#e6af00] active:scale-[0.98]',
      ghost: 'bg-transparent text-[#F85606] hover:bg-[#FFF3EE]',
      danger: 'bg-[#E01D1D] text-white hover:bg-[#c01515]',
      dark: 'bg-[#011B33] text-white hover:bg-[#022444]',
    }

    const sizes = {
      sm: 'px-3 py-2 text-xs',
      md: 'px-4 py-[11px] text-sm',
      lg: 'px-6 py-[14px] text-[15px]',
    }

    return (
      <button
        ref={ref}
        className={cn(
          base,
          variants[variant],
          sizes[size],
          fullWidth && 'w-full',
          (disabled || loading) && 'opacity-60 cursor-not-allowed',
          className
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
