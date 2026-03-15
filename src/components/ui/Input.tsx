'use client'
import { cn } from '@/lib/utils'
import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, ...props }, ref) => (
    <div className="w-full">
      {label && (
        <label className="block text-[11px] font-[800] text-[#757575] uppercase tracking-[0.06em] mb-[5px]">
          {label}
        </label>
      )}
      <input
        ref={ref}
        className={cn(
          'w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[var(--r2)] text-sm outline-none transition-colors duration-200 bg-white',
          'focus:border-[#F85606]',
          error && 'border-[#E01D1D] focus:border-[#E01D1D]',
          className
        )}
        {...props}
      />
      {error && <p className="text-[11px] text-[#E01D1D] mt-1 font-semibold">{error}</p>}
    </div>
  )
)

Input.displayName = 'Input'
export default Input
