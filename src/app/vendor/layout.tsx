import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Vendoor — Vendor Portal',
  description: 'Sell to thousands of campus buyers on Vendoor.',
}

export default function VendorRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        fontFamily: 'var(--font-manrope, system-ui, sans-serif)',
        minHeight: '100vh',
        background: '#F7F8FA',
      }}
    >
      {children}
    </div>
  )
}
