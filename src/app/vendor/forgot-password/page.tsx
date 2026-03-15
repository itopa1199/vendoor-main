'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { authApi } from '@/lib/api'
import { isValidEmail } from '@/lib/utils'

export default function VendorForgotPasswordPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!isValidEmail(email)) { toast.error('Enter a valid email'); return }
    setLoading(true)
    try {
      await authApi.forgotPassword(email)
      setSent(true)
    } catch {
      toast.error('Failed to send reset email. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-6">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-8">
          <div className="text-[28px] font-[800] text-[#00853D]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            Vend<span className="text-[#FFC200]">oor</span>
          </div>
        </div>

        <div className="bg-white rounded-[16px] shadow-[0_4px_24px_rgba(0,0,0,.08)] p-8 text-center">
          {sent ? (
            <>
              <div className="text-5xl mb-4">📧</div>
              <h2 className="text-[22px] font-[800] mb-2" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>Check Your Email</h2>
              <p className="text-[14px] text-[#757575] mb-6">
                We sent a password reset link to <strong>{email}</strong>.
                Check your inbox and follow the instructions.
              </p>
              <button onClick={() => router.push('/vendor/login')}
                className="w-full py-[13px] bg-[#00853D] text-white font-[800] rounded-[10px] hover:bg-[#006b31] transition-colors">
                Back to Login
              </button>
            </>
          ) : (
            <>
              <div className="text-5xl mb-4">🔑</div>
              <h2 className="text-[22px] font-[800] mb-2" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>Reset Password</h2>
              <p className="text-[14px] text-[#757575] mb-6">
                Enter your vendor email and we'll send you a reset link.
              </p>
              <input
                type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="store@email.com"
                className="w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-sm outline-none focus:border-[#00853D] transition-colors mb-4"
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
              />
              <button onClick={handleSubmit} disabled={loading}
                className="w-full py-[13px] bg-[#00853D] text-white font-[800] rounded-[10px] hover:bg-[#006b31] transition-colors disabled:opacity-60 mb-3">
                {loading ? 'Sending…' : 'Send Reset Link →'}
              </button>
              <button onClick={() => router.push('/vendor/login')}
                className="text-[13px] text-[#757575] hover:text-[#1A1A1A] transition-colors">
                ← Back to login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
