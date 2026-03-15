'use client'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useUIStore } from '@/store/ui'
import { useAuthStore } from '@/store/auth'
import { useCart } from '@/hooks/useCart'
import { authApi } from '@/lib/api'
import { getDeviceInfo, isValidEmail, isValidPhone } from '@/lib/utils'
import { SignInResponse } from '@/types'

export default function SignInSheet() {
  const signInOpen = useUIStore((s) => s.signInOpen)
  const closeSignIn = useUIStore((s) => s.closeSignIn)
  const setAuth = useAuthStore((s) => s.setAuth)
  const { syncFromServer } = useCart()

  const [mode, setMode] = useState<'email' | 'phone'>('email')
  const [step, setStep] = useState<'contact' | 'password'>('contact')
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleContinue = () => {
    const valid = mode === 'email' ? isValidEmail(contact) : isValidPhone(contact)
    if (!valid) { toast.error(`Enter a valid ${mode}`); return }
    setStep('password')
  }

  const handleSignIn = async () => {
    if (!password) { toast.error('Enter your password'); return }
    setLoading(true)
    try {
      const res = await authApi.signIn({
        email: mode === 'email' ? contact : '',
        phone: mode === 'phone' ? contact : '',
        password,
        device_info: getDeviceInfo(),
      })
      setAuth(res.data as SignInResponse)
      await syncFromServer()
      toast.success(`Welcome back, ${res.data.data.name.split(' ')[0]}!`)
      closeSignIn()
      resetForm()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(msg ?? 'Sign in failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setStep('contact')
    setContact('')
    setPassword('')
    setMode('email')
  }

  if (!signInOpen) return null

  return (
    <>
      <div className="fixed inset-0 bg-black/50 z-[600]" onClick={closeSignIn} />
      <div className="fixed bottom-0 left-0 right-0 z-[601] flex items-end justify-center">
        <div
          className="bg-white rounded-t-[16px] w-full max-w-[460px] px-[22px] pb-[max(24px,env(safe-area-inset-bottom))] pt-[18px] animate-slideUp"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Handle */}
          <div className="w-[34px] h-1 bg-[#D0D0D0] rounded-full mx-auto mb-4" />

          <h2 className="text-[20px] font-[800] text-center mb-1" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            Welcome back
          </h2>
          <p className="text-[13px] text-[#757575] text-center mb-4">
            Sign in to track orders and get deals
          </p>

          {step === 'contact' ? (
            <>
              {/* Mode toggle */}
              <div className="flex bg-[#F5F5F5] rounded-[10px] p-[3px] mb-[14px]">
                {(['email', 'phone'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => { setMode(m); setContact('') }}
                    className={`flex-1 py-2 rounded-[8px] text-[13px] font-[800] transition-all duration-150 ${mode === m ? 'bg-white text-[#1A1A1A] shadow-sm' : 'text-[#757575]'}`}
                  >
                    {m === 'email' ? 'Email' : 'Phone number'}
                  </button>
                ))}
              </div>

              <input
                className="w-full px-[15px] py-[13px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-[15px] outline-none focus:border-[#F85606] transition-colors"
                type={mode === 'email' ? 'email' : 'tel'}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={mode === 'email' ? 'your@email.com' : '08012345678'}
                onKeyDown={(e) => e.key === 'Enter' && handleContinue()}
              />
              <button
                onClick={handleContinue}
                className="w-full mt-3 py-[14px] bg-[#F85606] text-white text-[15px] font-[800] rounded-[10px] hover:bg-[#FF6B2B] transition-colors"
              >
                Continue →
              </button>
            </>
          ) : (
            <>
              <p className="text-sm text-[#757575] mb-3">
                Signing in as <strong className="text-[#1A1A1A]">{contact}</strong>
                <button className="ml-2 text-[#F85606] font-[700]" onClick={() => setStep('contact')}>Change</button>
              </p>
              <input
                className="w-full px-[15px] py-[13px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-[15px] outline-none focus:border-[#F85606] transition-colors"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
                onKeyDown={(e) => e.key === 'Enter' && handleSignIn()}
                autoFocus
              />
              <button
                onClick={handleSignIn}
                disabled={loading}
                className="w-full mt-3 py-[14px] bg-[#F85606] text-white text-[15px] font-[800] rounded-[10px] hover:bg-[#FF6B2B] transition-colors disabled:opacity-60"
              >
                {loading ? 'Signing in…' : 'Sign In →'}
              </button>
            </>
          )}

          <button
            onClick={() => { closeSignIn(); resetForm() }}
            className="block text-center w-full mt-[11px] text-[13px] text-[#757575]"
          >
            Skip — <span className="text-[#F85606] font-[800]">continue as guest</span>
          </button>
        </div>
      </div>
    </>
  )
}
