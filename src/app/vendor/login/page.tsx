'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { authApi } from '@/lib/api'
import { useVendorAuthStore } from '@/store/vendorAuth'
import { getDeviceInfo, isValidEmail } from '@/lib/utils'
import type { SignInResponse } from '@/types'

export default function VendorLoginPage() {
  const router = useRouter()
  const { isAuthenticated, vendor, setVendorAuth } = useVendorAuthStore()

  useEffect(() => {
    if (isAuthenticated()) {
      router.replace(vendor?.status === 'approved' ? '/vendor/dashboard' : '/vendor/pending')
    }
  }, []) // eslint-disable-line

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!isValidEmail(email)) { toast.error('Enter a valid email'); return }
    if (!password) { toast.error('Enter your password'); return }
    setLoading(true)
    try {
      const res = await authApi.signIn({ email, password, device_info: getDeviceInfo() })
      const data = res.data as SignInResponse
      setVendorAuth({ ...data.data, status: 'approved' }, data.jwt_token, data.jwt_expiry)
      toast.success(`Welcome back, ${data.data.name.split(' ')[0]}!`)
      router.push('/vendor/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(msg ?? 'Login failed. Check your credentials.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] flex-shrink-0 p-10 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#0a2e1a 0%,#0d4a28 50%,#1a6b3c 100%)' }}
      >
        <div className="absolute -top-20 -left-20 w-[300px] h-[300px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #FFC200, transparent)' }} />

        <div>
          <div className="text-[22px] font-[800] text-[#00853D]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            Vend<span className="text-[#FFC200]">oor</span>
          </div>
          <div className="text-[11px] text-[rgba(255,255,255,0.5)] font-[500] tracking-[0.05em] uppercase">Vendor Portal</div>
        </div>

        <div>
          <h1 className="text-[36px] font-[800] text-white leading-[1.2] mb-4" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            Welcome back to your{' '}
            <em className="not-italic text-[#FFC200]">vendor portal</em>
          </h1>
          <p className="text-[rgba(255,255,255,0.7)] text-[15px] leading-[1.7]">
            Manage your products, track orders, and grow your store on Nigeria's campus marketplace.
          </p>
        </div>

        <p className="text-[rgba(255,255,255,0.4)] text-[12px]">
          New vendor?{' '}
          <button onClick={() => router.push('/vendor/register')} className="text-[#FFC200] font-[700] hover:underline">
            Create an account
          </button>
        </p>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-[#F7F8FA]">
        <div className="w-full max-w-[400px]">
          <div className="lg:hidden text-center mb-8">
            <div className="text-[28px] font-[800] text-[#00853D]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
              Vend<span className="text-[#FFC200]">oor</span>
            </div>
          </div>

          <div className="bg-white rounded-[16px] shadow-[0_4px_24px_rgba(0,0,0,.08)] p-8">
            <h2 className="text-[28px] font-[700] mb-1" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>Vendor Sign In</h2>
            <p className="text-[14px] text-[#757575] mb-6">
              No account?{' '}
              <button onClick={() => router.push('/vendor/register')} className="text-[#00853D] font-[700] hover:underline">Create one free</button>
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-[800] text-[#757575] uppercase tracking-[.06em] mb-[5px]">Email</label>
                <input
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="store@email.com"
                  className="w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-sm outline-none focus:border-[#00853D] transition-colors"
                />
              </div>
              <div>
                <label className="block text-[11px] font-[800] text-[#757575] uppercase tracking-[.06em] mb-[5px]">Password</label>
                <input
                  type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-sm outline-none focus:border-[#00853D] transition-colors"
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
              </div>
            </div>

            <div className="flex justify-end mt-2 mb-4">
              <button onClick={() => router.push('/vendor/forgot-password')} className="text-[13px] text-[#00853D] font-[600] hover:underline">
                Forgot password?
              </button>
            </div>

            <button
              onClick={handleLogin} disabled={loading}
              className="w-full py-[14px] bg-[#00853D] text-white text-[15px] font-[800] rounded-[10px] hover:bg-[#006b31] transition-colors disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Sign In →'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
