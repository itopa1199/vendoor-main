'use client'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

const TRACKER_STEPS = [
  { label: 'Order Confirmed', icon: '✅', status: 'done' as const },
  { label: 'Vendor Preparing', icon: '🏪', status: 'active' as const },
  { label: 'Out for Delivery', icon: '🚚', status: 'upcoming' as const },
  { label: 'Delivered', icon: '📦', status: 'upcoming' as const },
]

export default function SuccessPage() {
  const params = useSearchParams()
  const router = useRouter()
  const ref = params.get('ref') ?? 'VND-' + Math.random().toString(36).slice(2, 8).toUpperCase()
  const [trackerSteps, setTrackerSteps] = useState(TRACKER_STEPS)
  const [showConfetti, setShowConfetti] = useState(true)

  // Auto-advance tracker
  useEffect(() => {
    let cur = 1
    const interval = setInterval(() => {
      cur++
      if (cur >= TRACKER_STEPS.length) { clearInterval(interval); return }
      setTrackerSteps((prev) =>
        prev.map((s, i) => ({
          ...s,
          status: i < cur ? 'done' : i === cur ? 'active' : 'upcoming',
        }))
      )
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const t = setTimeout(() => setShowConfetti(false), 4500)
    return () => clearTimeout(t)
  }, [])

  const confettiColors = ['#F85606', '#FFC200', '#00853D', '#0066CC', '#7C3AED', '#E01D1D', '#00BCD4']

  return (
    <div className="max-w-[500px] mx-auto px-[18px] py-9 text-center relative z-10 page-enter">
      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          {Array.from({ length: 70 }).map((_, i) => {
            const size = Math.random() * 9 + 4
            const color = confettiColors[i % confettiColors.length]
            const left = Math.random() * 100
            const delay = Math.random() * 0.9
            const duration = 1.6 + Math.random() * 2
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: `${left}%`,
                  top: '-10px',
                  width: size,
                  height: size,
                  background: color,
                  borderRadius: Math.random() > 0.5 ? '50%' : '2px',
                  animation: `confettiFall ${duration}s ${delay}s linear forwards`,
                }}
              />
            )
          })}
        </div>
      )}

      {/* Tick icon */}
      <div className="text-[70px] animate-popIn mb-[14px]">🎉</div>
      <h1 className="text-[28px] font-[800] mb-[7px]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
        Payment Confirmed!
      </h1>
      <p className="text-[14px] text-[#757575] leading-[1.6] mb-[18px]">
        Your vendor has been notified and is getting your order ready. You'll receive updates via email/SMS.
      </p>

      <div className="bg-[#E8F7EF] border-[1.5px] border-[#A3D9B5] rounded-[10px] px-[18px] py-3 font-mono text-[14px] font-[800] mb-5 text-[#00853D]">
        {ref}
      </div>

      {/* Delivery tracker */}
      <div className="bg-white border-[1.5px] border-[#E8E8E8] rounded-[10px] p-[18px] mb-[18px] text-left shadow-[var(--sh)]">
        <div className="flex items-center justify-between mb-[14px]">
          <h2 className="text-[15px] font-[800]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>Delivery Tracker</h2>
          <span className="bg-[#E8F7EF] text-[#00853D] text-[12px] font-[800] px-[10px] py-1 rounded-full">~35 mins</span>
        </div>

        <div className="flex flex-col gap-0">
          {trackerSteps.map((step, i) => (
            <div key={i} className={`flex gap-[14px] relative ${i < trackerSteps.length - 1 ? 'pb-[18px]' : ''}`}>
              {/* Connector line */}
              {i < trackerSteps.length - 1 && (
                <div
                  className={`absolute left-[14px] top-[30px] bottom-[-4px] w-[2px] ${step.status === 'done' ? 'bg-[#00853D]' : 'bg-[#E8E8E8]'}`}
                />
              )}

              {/* Dot */}
              <div
                className={`w-[30px] h-[30px] rounded-full border-2 flex items-center justify-center flex-shrink-0 relative z-10 transition-all duration-400 ${
                  step.status === 'done'
                    ? 'border-[#00853D] bg-[#00853D] text-white'
                    : step.status === 'active'
                    ? 'border-[#F85606] bg-white shadow-[0_0_0_4px_rgba(248,86,6,.12)]'
                    : 'border-[#E8E8E8] bg-white'
                }`}
              >
                <span className="text-[12px]">{step.status !== 'upcoming' ? step.icon : ''}</span>
              </div>

              {/* Label */}
              <div className="pt-[3px]">
                <p className={`text-[13px] font-[700] ${step.status === 'done' || step.status === 'active' ? 'text-[#1A1A1A]' : 'text-[#757575]'}`}>
                  {step.label}
                </p>
                <p className={`text-[11px] mt-[2px] ${step.status === 'active' ? 'text-[#F85606] font-[700]' : 'text-[#ABABAB]'}`}>
                  {step.status === 'done' ? 'Done' : step.status === 'active' ? 'In progress…' : 'Upcoming'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => router.push('/buyer')}
        className="w-full py-[14px] bg-[#F85606] text-white text-[15px] font-[800] rounded-[6px] hover:bg-[#FF6B2B] transition-colors"
      >
        Continue Shopping
      </button>

      <style>{`
        @keyframes confettiFall {
          0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
      `}</style>
    </div>
  )
}
