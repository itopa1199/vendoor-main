'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { useCart } from '@/hooks/useCart'
import { billingApi, orderApi } from '@/lib/api'
import { ngn, parseImages, isValidEmail, isValidPhone } from '@/lib/utils'
import Input from '@/components/ui/Input'

declare global {
  interface Window {
    PaystackPop?: {
      setup: (config: {
        key: string
        email: string
        amount: number
        currency: string
        ref: string
        onClose: () => void
        callback: (res: { reference: string }) => void
      }) => { openIframe: () => void }
    }
  }
}

export default function CheckoutPage() {
  const router = useRouter()
  const { items, total, clearCart } = useCart()

  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', note: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = 'Full name is required'
    if (!isValidPhone(form.phone)) errs.phone = 'Enter a valid Nigerian phone number'
    if (!isValidEmail(form.email)) errs.email = 'Enter a valid email'
    if (!form.address.trim()) errs.address = 'Delivery address is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handlePayment = async () => {
    if (!validate()) return
    if (items.length === 0) { toast.error('Your cart is empty'); return }

    setLoading(true)
    try {
      // Save billing address first
      await billingApi.save(form.address)

      // Generate a reference
      const ref = 'VND-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7).toUpperCase()

      // Load Paystack inline script if needed
      if (!window.PaystackPop) {
        await new Promise<void>((resolve) => {
          const script = document.createElement('script')
          script.src = 'https://js.paystack.co/v1/inline.js'
          script.onload = () => resolve()
          document.head.appendChild(script)
        })
      }

      const handler = window.PaystackPop!.setup({
        key: process.env.NEXT_PUBLIC_PAYSTACK_KEY ?? 'pk_test_placeholder',
        email: form.email,
        amount: Math.round(total) * 100, // kobo
        currency: 'NGN',
        ref,
        onClose: () => {
          setLoading(false)
          toast.error('Payment cancelled')
        },
        callback: async (response) => {
          try {
            // Confirm order with backend
            await orderApi.checkout(response.reference)
            clearCart()
            router.push(`/buyer/success?ref=${response.reference}`)
          } catch {
            toast.error('Order confirmation failed. Contact support.')
          } finally {
            setLoading(false)
          }
        },
      })

      handler.openIframe()
    } catch {
      toast.error('Something went wrong. Try again.')
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-[860px] mx-auto px-[14px] py-12 text-center">
        <p className="text-5xl mb-4">🛒</p>
        <p className="font-[800] text-lg mb-2">Your cart is empty</p>
        <button onClick={() => router.push('/buyer')} className="mt-4 px-6 py-3 bg-[#F85606] text-white font-[800] rounded-[6px] hover:bg-[#FF6B2B] transition-colors">
          Continue Shopping
        </button>
      </div>
    )
  }

  return (
    <div className="page-enter">
      {/* Breadcrumb */}
      <div className="bg-white py-[9px] border-b border-[#E8E8E8] mb-[10px]">
        <div className="max-w-[860px] mx-auto px-[14px] flex items-center gap-[5px] text-xs text-[#757575]">
          <button onClick={() => router.push('/buyer')} className="hover:text-[#F85606]">Home</button>
          <span>›</span>
          <span className="text-[#1A1A1A]">Checkout</span>
        </div>
      </div>

      <div className="max-w-[860px] mx-auto px-[14px] pb-8">
        <div className="grid md:grid-cols-[1fr_340px] gap-4 items-start">
          {/* Left col */}
          <div>
            {/* Delivery details */}
            <div className="bg-white rounded-[6px] p-[18px] shadow-[var(--sh)] mb-3">
              <h2 className="text-[16px] font-[800] mb-4 pb-[10px] border-b border-[#E8E8E8]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
                Delivery Details
              </h2>
              <div className="grid sm:grid-cols-2 gap-3 mb-3">
                <Input label="Full Name" value={form.name} onChange={set('name')} placeholder="Chidi Okonkwo" error={errors.name} />
                <Input label="Phone" type="tel" value={form.phone} onChange={set('phone')} placeholder="08012345678" error={errors.phone} />
              </div>
              <div className="mb-3">
                <Input label="Email" type="email" value={form.email} onChange={set('email')} placeholder="chidi@email.com" error={errors.email} />
              </div>
              <div className="mb-3">
                <Input label="Delivery Address" value={form.address} onChange={set('address')} placeholder="Block C, Hall 3, Room 204…" error={errors.address} />
              </div>
              <Input label="Note (optional)" value={form.note} onChange={set('note')} placeholder="Any special instructions?" />
            </div>

            {/* Payment */}
            <div className="bg-white rounded-[6px] p-[18px] shadow-[var(--sh)]">
              <h2 className="text-[16px] font-[800] mb-4 pb-[10px] border-b border-[#E8E8E8]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
                Payment
              </h2>
              <p className="text-[13px] text-[#757575] mb-4">
                Your payment is 100% secured by Paystack. We never store card details.
              </p>
              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full py-[14px] bg-[#011B33] text-white text-[15px] font-[800] rounded-[6px] hover:bg-[#022444] transition-colors disabled:opacity-60 flex items-center justify-center gap-[10px]"
              >
                {loading ? '⏳ Processing…' : '🔒 Pay Securely with Paystack'}
              </button>
              <p className="text-[11px] text-[#757575] text-center mt-2">
                Powered by Paystack · SSL Encrypted · Instant confirmation
              </p>
            </div>
          </div>

          {/* Right col — Order summary */}
          <div className="bg-white rounded-[6px] p-[18px] shadow-[var(--sh)] sticky top-[108px]">
            <h2 className="text-[16px] font-[800] mb-4 pb-[10px] border-b border-[#E8E8E8]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
              Order Summary
            </h2>

            {items.map((item) => {
              const imgs = parseImages(item.images)
              return (
                <div key={item.product_uuid} className="flex gap-[10px] py-[9px] border-b border-[#E8E8E8]">
                  <div className="w-12 h-12 rounded-[6px] flex-shrink-0 overflow-hidden bg-[#F5F5F5] flex items-center justify-center">
                    {imgs[0] ? <img src={imgs[0]} alt={item.name} className="w-full h-full object-cover" /> : <span className="text-xl">📦</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-[700] truncate">{item.name}</p>
                    <p className="text-[12px] text-[#757575]">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-[14px] font-[900] text-[#F85606] flex-shrink-0">{ngn(item.price * item.quantity)}</span>
                </div>
              )
            })}

            <div className="mt-2">
              <div className="flex justify-between text-[13px] py-[6px]"><span>Subtotal</span><span>{ngn(total)}</span></div>
              <div className="flex justify-between text-[13px] py-[6px]"><span>Delivery</span><span className="text-[#00853D]">Free</span></div>
              <div className="flex justify-between text-[16px] font-[800] border-t-2 border-[#E8E8E8] pt-[10px] mt-1">
                <span>Total</span>
                <span className="text-[#F85606] text-[19px]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>{ngn(total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
