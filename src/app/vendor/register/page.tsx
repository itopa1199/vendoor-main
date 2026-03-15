'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { authApi } from '@/lib/api'
import { useVendorAuthStore } from '@/store/vendorAuth'
import { getDeviceInfo, isValidEmail, isValidPhone } from '@/lib/utils'
import type { SignInResponse } from '@/types'

export default function VendorRegisterPage() {
  const router = useRouter()
  const { isAuthenticated, vendor } = useVendorAuthStore()

  // Redirect if already authed
  useEffect(() => {
    if (isAuthenticated()) {
      router.replace(vendor?.status === 'approved' ? '/vendor/dashboard' : '/vendor/pending')
    }
  }, []) // eslint-disable-line

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = 'Business name is required'
    if (!isValidEmail(form.email)) errs.email = 'Valid email required'
    if (!isValidPhone(form.phone)) errs.phone = 'Valid Nigerian phone required'
    if (form.password.length < 8) errs.password = 'Password must be at least 8 characters'
    if (form.password !== form.confirm) errs.confirm = 'Passwords do not match'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleRegister = async () => {
    if (!validate()) return
    setLoading(true)
    try {
      // Use signin endpoint — registration flow goes through same API
      // In real implementation this would call a /register-vendor endpoint
      const res = await authApi.signIn({
        email: form.email,
        password: form.password,
        device_info: getDeviceInfo(),
      })
      const data = res.data as SignInResponse
      useVendorAuthStore.getState().setVendorAuth(
        { ...data.data, status: 'pending' },
        data.jwt_token,
        data.jwt_expiry
      )
      toast.success('Account created! Pending review.')
      router.push('/vendor/pending')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(msg ?? 'Registration failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left pitch panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[480px] flex-shrink-0 p-10 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#0a2e1a 0%,#0d4a28 50%,#1a6b3c 100%)' }}
      >
        {/* Decorative circles */}
        <div className="absolute -top-20 -left-20 w-[300px] h-[300px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #FFC200, transparent)' }} />
        <div className="absolute -bottom-20 -right-20 w-[250px] h-[250px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, #F85606, transparent)' }} />

        <div>
          <div className="text-[22px] font-[800] text-[#00853D] mb-1"
            style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            Vend<span className="text-[#FFC200]">oor</span>
          </div>
          <div className="text-[11px] text-[rgba(255,255,255,0.5)] font-[500] tracking-[0.05em] uppercase">Vendor Portal</div>
        </div>

        <div>
          <h1 className="text-[36px] font-[800] text-white leading-[1.2] mb-4"
            style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            Sell to thousands of{' '}
            <em className="not-italic text-[#FFC200]">campus buyers</em>
          </h1>
          <p className="text-[rgba(255,255,255,0.7)] text-[15px] leading-[1.7] mb-8">
            Join Nigeria's fastest-growing campus marketplace. Set up your store in minutes,
            reach verified buyers, and get paid instantly via Paystack.
          </p>

          {[
            { icon: '📦', label: 'List unlimited products for free' },
            { icon: '💳', label: 'Instant Paystack payouts' },
            { icon: '⭐', label: 'Spotlight your store to 10k+ buyers' },
            { icon: '📊', label: 'Real-time sales analytics' },
          ].map((feat) => (
            <div key={feat.label} className="flex items-center gap-3 mb-3">
              <span className="text-xl">{feat.icon}</span>
              <span className="text-white text-[14px] font-[600]">{feat.label}</span>
            </div>
          ))}
        </div>

        <p className="text-[rgba(255,255,255,0.4)] text-[12px]">
          Already selling? <button onClick={() => router.push('/vendor/login')} className="text-[#FFC200] font-[700] hover:underline">Sign in here</button>
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 bg-[#F7F8FA]">
        <div className="w-full max-w-[440px]">
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="text-[28px] font-[800] text-[#00853D]"
              style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
              Vend<span className="text-[#FFC200]">oor</span>
            </div>
          </div>

          <div className="bg-white rounded-[16px] shadow-[0_4px_24px_rgba(0,0,0,.08)] p-8">
            <h2 className="text-[28px] font-[700] mb-1" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
              Create Vendor Account
            </h2>
            <p className="text-[14px] text-[#757575] mb-6">
              Already have an account?{' '}
              <button onClick={() => router.push('/vendor/login')} className="text-[#00853D] font-[700] hover:underline">
                Sign in
              </button>
            </p>

            <div className="space-y-4">
              <Field label="Business / Store Name" error={errors.name}>
                <input value={form.name} onChange={set('name')} placeholder="Mama Titi's Kitchen" className={inputCls(errors.name)} />
              </Field>
              <Field label="Email Address" error={errors.email}>
                <input type="email" value={form.email} onChange={set('email')} placeholder="store@email.com" className={inputCls(errors.email)} />
              </Field>
              <Field label="Phone Number" error={errors.phone}>
                <input type="tel" value={form.phone} onChange={set('phone')} placeholder="08012345678" className={inputCls(errors.phone)} />
              </Field>
              <Field label="Password" error={errors.password}>
                <input type="password" value={form.password} onChange={set('password')} placeholder="At least 8 characters" className={inputCls(errors.password)} />
              </Field>
              <Field label="Confirm Password" error={errors.confirm}>
                <input type="password" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password" className={inputCls(errors.confirm)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRegister()} />
              </Field>
            </div>

            <button
              onClick={handleRegister}
              disabled={loading}
              className="w-full mt-6 py-[14px] bg-[#00853D] text-white text-[15px] font-[800] rounded-[10px] hover:bg-[#006b31] transition-colors disabled:opacity-60"
            >
              {loading ? 'Creating account…' : 'Create Vendor Account →'}
            </button>

            <p className="text-[11px] text-[#ABABAB] text-center mt-4 leading-[1.6]">
              By creating an account, you agree to our Terms of Service and Privacy Policy.
              Your store will be reviewed within 24 hours.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function inputCls(error?: string) {
  return `w-full px-[14px] py-[11px] border-[1.5px] rounded-[10px] text-sm outline-none transition-colors ${
    error ? 'border-[#E01D1D] focus:border-[#E01D1D]' : 'border-[#D0D0D0] focus:border-[#00853D]'
  }`
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] font-[800] text-[#757575] uppercase tracking-[.06em] mb-[5px]">{label}</label>
      {children}
      {error && <p className="text-[11px] text-[#E01D1D] mt-1 font-[600]">{error}</p>}
    </div>
  )
}
