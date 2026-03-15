'use client'
import { useRouter } from 'next/navigation'
import { useVendorAuthStore } from '@/store/vendorAuth'

export default function VendorPendingPage() {
  const router = useRouter()
  const { vendor, clearVendorAuth } = useVendorAuthStore()

  const submittedDate = new Date().toLocaleDateString('en-NG', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div className="min-h-screen bg-[#F7F8FA] flex items-center justify-center p-6">
      <div className="max-w-[480px] w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="text-[28px] font-[800] text-[#00853D]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            Vend<span className="text-[#FFC200]">oor</span>
          </div>
        </div>

        <div className="bg-white rounded-[16px] shadow-[0_4px_24px_rgba(0,0,0,.08)] p-8 text-center">
          <div className="text-[64px] mb-4">⏳</div>
          <h1 className="text-[24px] font-[800] mb-2" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
            Application Under Review
          </h1>
          <p className="text-[14px] text-[#757575] leading-[1.7] mb-6">
            Thanks for applying to sell on Vendoor, <strong>{vendor?.name ?? 'Vendor'}</strong>!
            Our team is reviewing your application. You'll receive an email once approved — usually within 24 hours.
          </p>

          <div className="bg-[#F7F8FA] rounded-[10px] p-4 mb-6 text-left space-y-3">
            <div className="flex justify-between text-[14px]">
              <span className="text-[#757575]">Store Name</span>
              <span className="font-[600]">{vendor?.name ?? '—'}</span>
            </div>
            <div className="flex justify-between text-[14px]">
              <span className="text-[#757575]">Email</span>
              <span className="font-[600]">{vendor?.email ?? '—'}</span>
            </div>
            <div className="flex justify-between text-[14px]">
              <span className="text-[#757575]">Status</span>
              <span className="bg-[#FFF8E6] text-[#B45309] text-[12px] font-[800] px-[10px] py-[3px] rounded-full">
                ⏳ Pending Review
              </span>
            </div>
            <div className="flex justify-between text-[14px]">
              <span className="text-[#757575]">Submitted</span>
              <span className="font-[600]">{submittedDate}</span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <button
              onClick={() => router.push('/vendor/dashboard')}
              className="w-full py-[13px] bg-[#00853D] text-white font-[800] rounded-[10px] hover:bg-[#006b31] transition-colors"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => { clearVendorAuth(); router.push('/buyer') }}
              className="w-full py-[13px] bg-[#F7F8FA] text-[#757575] font-[700] rounded-[10px] hover:bg-[#EBEBEB] transition-colors border border-[#E8E8E8]"
            >
              Back to Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
