import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Format price in Naira */
export function ngn(value: number): string {
  return '₦' + Math.round(value).toLocaleString('en-NG')
}

/** Parse product images JSON string → array of URLs */
export function parseImages(images: string): string[] {
  try {
    const parsed = JSON.parse(images)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return images ? [images] : []
  }
}

/** Get browser/device name for signin device_info */
export function getDeviceInfo(): string {
  if (typeof window === 'undefined') return 'Server'
  const ua = navigator.userAgent
  if (/iPhone/.test(ua)) return 'iPhone'
  if (/Android/.test(ua)) return 'Android Device'
  if (/iPad/.test(ua)) return 'iPad'
  if (/Mac/.test(ua)) return 'Mac Browser'
  if (/Windows/.test(ua)) return 'Windows Browser'
  return 'Web Browser'
}

/** Convert File/Blob to base64 string */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // Strip data URL prefix — API wants raw base64
      resolve(result.split(',')[1] ?? result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

/** Truncate text to N chars */
export function truncate(str: string, n: number): string {
  return str.length > n ? str.slice(0, n - 1) + '…' : str
}

/** Debounce a function */
export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>
  return (...args: Parameters<T>) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

/** Validate Nigerian phone number */
export function isValidPhone(phone: string): boolean {
  return /^(\+234|0)[789]\d{9}$/.test(phone.trim())
}

/** Validate email */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/** Render star rating string e.g. "4.5" → display count */
export function ratingToStars(rating: number): { filled: number; empty: number } {
  const filled = Math.round(rating)
  return { filled, empty: 5 - filled }
}
