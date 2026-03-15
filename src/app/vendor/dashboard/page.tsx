'use client'
import { useEffect, useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { Plus, Edit2, Trash2, X, Upload } from 'lucide-react'
import DashboardLayout from '@/components/vendor/DashboardLayout'
import { useVendorAuthStore } from '@/store/vendorAuth'
import { productsApi, orderApi, profileApi } from '@/lib/api'
import { ngn, fileToBase64 } from '@/lib/utils'
import type { Product, Order } from '@/types'

// ─── Mock data for demo ───────────────────────────────────────────────────────
const MOCK_STATS = {
  revenue: 842000,
  orders: 47,
  products: 12,
  rating: 4.8,
  revenueGrowth: 12,
  ordersGrowth: 8,
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const CHART_DATA = [42, 58, 35, 71, 90, 64, 110, 95, 130, 88, 145, 162]

const RECENT_ORDERS_MOCK: (Order & { buyer: string; status: string })[] = [
  { order_uuid: 'ORD-001', buyer: 'Chidi O.', total: 45000, status: 'Delivered', created_at: '2 hrs ago' },
  { order_uuid: 'ORD-002', buyer: 'Funmi A.', total: 12500, status: 'Processing', created_at: '4 hrs ago' },
  { order_uuid: 'ORD-003', buyer: 'Emeka B.', total: 89000, status: 'Shipped', created_at: '1 day ago' },
  { order_uuid: 'ORD-004', buyer: 'Ngozi K.', total: 7200, status: 'Pending', created_at: '1 day ago' },
  { order_uuid: 'ORD-005', buyer: 'Seun T.', total: 31000, status: 'Delivered', created_at: '2 days ago' },
]

const STATUS_COLORS: Record<string, string> = {
  Delivered: 'bg-[#E8F7EF] text-[#00853D]',
  Processing: 'bg-[#EEF5FF] text-[#0066CC]',
  Shipped: 'bg-[#FFFBEE] text-[#B45309]',
  Pending: 'bg-[#F5F5F5] text-[#757575]',
  Cancelled: 'bg-[#FFF0F0] text-[#E01D1D]',
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatCard({ label, value, growth, prefix = '' }: { label: string; value: string | number; growth?: number; prefix?: string }) {
  return (
    <div className="bg-white rounded-[12px] p-5 shadow-[0_1px_3px_rgba(0,0,0,.07)]">
      <p className="text-[12px] font-[700] text-[#757575] uppercase tracking-[.05em] mb-2">{label}</p>
      <p className="text-[26px] font-[800] text-[#1A1A1A]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
        {prefix}{typeof value === 'number' ? value.toLocaleString() : value}
      </p>
      {growth !== undefined && (
        <p className={`text-[12px] font-[700] mt-1 ${growth >= 0 ? 'text-[#00853D]' : 'text-[#E01D1D]'}`}>
          {growth >= 0 ? '↑' : '↓'} {Math.abs(growth)}% this month
        </p>
      )}
    </div>
  )
}

function ProductModal({
  product, onClose, onSave,
}: {
  product: Partial<Product> | null
  onClose: () => void
  onSave: (data: Partial<Product>) => Promise<void>
}) {
  const [form, setForm] = useState({
    name: product?.name ?? '',
    price: String(product?.price ?? ''),
    description: product?.description ?? '',
    images: product?.images ?? '',
  })
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const b64 = await fileToBase64(file)
      const res = await profileApi.uploadImage(b64)
      const url = res.data.imagePath
      const existing = form.images ? JSON.parse(form.images) : []
      setForm((f) => ({ ...f, images: JSON.stringify([...existing, url]) }))
      toast.success('Image uploaded!')
    } catch {
      toast.error('Image upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async () => {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return }
    setSaving(true)
    try {
      await onSave({ ...form, price: parseFloat(form.price) })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-[300] flex items-center justify-center p-6">
      <div className="bg-white rounded-[20px] w-full max-w-[520px] p-7 relative max-h-[90vh] overflow-y-auto shadow-xl">
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 rounded-[8px] bg-[#F7F8FA] flex items-center justify-center hover:bg-[#EBEBEB] transition-colors">
          <X size={16} />
        </button>

        <h3 className="text-[22px] font-[700] mb-1" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
          {product?.product_uuid ? 'Edit Product' : 'Add New Product'}
        </h3>
        <p className="text-[14px] text-[#757575] mb-6">
          {product?.product_uuid ? 'Update your product details' : 'Fill in your product details to list it on Vendoor'}
        </p>

        <div className="space-y-4">
          <Field label="Product Name">
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g. iPhone 14 Pro Max 256GB"
              className="w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-sm outline-none focus:border-[#00853D] transition-colors" />
          </Field>

          <Field label="Price (₦)">
            <input type="number" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              placeholder="e.g. 250000"
              className="w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-sm outline-none focus:border-[#00853D] transition-colors" />
          </Field>

          <Field label="Description">
            <textarea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Describe your product…" rows={3}
              className="w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-sm outline-none focus:border-[#00853D] transition-colors resize-none" />
          </Field>

          <Field label="Product Images">
            <button
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="w-full py-3 border-2 border-dashed border-[#D0D0D0] rounded-[10px] text-[13px] text-[#757575] font-[600] hover:border-[#00853D] hover:text-[#00853D] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Upload size={16} />
              {uploading ? 'Uploading…' : 'Upload Image'}
            </button>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            {form.images && (() => {
              try {
                const urls: string[] = JSON.parse(form.images)
                return (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {urls.map((url, i) => (
                      <img key={i} src={url} alt="" className="w-14 h-14 rounded-[6px] object-cover border border-[#E8E8E8]" />
                    ))}
                  </div>
                )
              } catch { return null }
            })()}
          </Field>
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-[13px] bg-[#F7F8FA] text-[#757575] font-[700] rounded-[10px] hover:bg-[#EBEBEB] transition-colors border border-[#E8E8E8]">
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving}
            className="flex-1 py-[13px] bg-[#00853D] text-white font-[800] rounded-[10px] hover:bg-[#006b31] transition-colors disabled:opacity-60">
            {saving ? 'Saving…' : product?.product_uuid ? 'Update Product' : 'Add Product'}
          </button>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[11px] font-[800] text-[#757575] uppercase tracking-[.06em] mb-[5px]">{label}</label>
      {children}
    </div>
  )
}

// ─── Tab renderers ────────────────────────────────────────────────────────────

function OverviewTab() {
  const maxVal = Math.max(...CHART_DATA)
  return (
    <div className="space-y-5">
      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Revenue" value={ngn(MOCK_STATS.revenue)} growth={MOCK_STATS.revenueGrowth} />
        <StatCard label="Total Orders" value={MOCK_STATS.orders} growth={MOCK_STATS.ordersGrowth} />
        <StatCard label="Products Listed" value={MOCK_STATS.products} />
        <StatCard label="Avg. Rating" value={MOCK_STATS.rating} prefix="★ " />
      </div>

      <div className="grid lg:grid-cols-[1fr_340px] gap-5">
        {/* Recent orders */}
        <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,.07)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E8E8E8]">
            <h3 className="text-[15px] font-[700]">Recent Orders</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="bg-[#F7F8FA] text-[#757575] text-[11px] font-[700] uppercase tracking-[.05em]">
                  <th className="text-left px-5 py-3">Order</th>
                  <th className="text-left px-4 py-3">Buyer</th>
                  <th className="text-left px-4 py-3">Amount</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Time</th>
                </tr>
              </thead>
              <tbody>
                {RECENT_ORDERS_MOCK.map((o) => (
                  <tr key={o.order_uuid} className="border-b border-[#F0F0F0] hover:bg-[#FAFAFA] transition-colors">
                    <td className="px-5 py-3 font-[700] text-[#0066CC]">{o.order_uuid}</td>
                    <td className="px-4 py-3">{o.buyer}</td>
                    <td className="px-4 py-3 font-[800] text-[#F85606]">{ngn(o.total ?? 0)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[11px] font-[800] px-[10px] py-[3px] rounded-full ${STATUS_COLORS[o.status] ?? 'bg-[#F5F5F5] text-[#757575]'}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#ABABAB]">{o.created_at}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Top products */}
        <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,.07)] overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8E8E8]">
            <h3 className="text-[15px] font-[700]">Top Products</h3>
          </div>
          <div className="p-5 space-y-4">
            {['iPhone 14 Pro', 'Ankara Dress', 'Indomie Box', 'JBL Headphones', 'Ankara Pillows'].map((name, i) => (
              <div key={name} className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-full bg-[#F7F8FA] flex items-center justify-center text-[12px] font-[800] text-[#757575] flex-shrink-0">
                  {i + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-[700] truncate">{name}</p>
                  <div className="h-[4px] bg-[#F0F0F0] rounded-full mt-1">
                    <div
                      className="h-full bg-[#00853D] rounded-full"
                      style={{ width: `${100 - i * 15}%` }}
                    />
                  </div>
                </div>
                <span className="text-[12px] font-[800] text-[#00853D] flex-shrink-0">{100 - i * 15}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function ProductsTab() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [modalProduct, setModalProduct] = useState<Partial<Product> | null | false>(false)
  const vendor = useVendorAuthStore((s) => s.vendor)

  useEffect(() => {
    if (!vendor?.uuid) return
    productsApi
      .fetch({ vendor_uuid: vendor.uuid, limit: 50 })
      .then((res) => setProducts(res.data.products ?? []))
      .finally(() => setLoading(false))
  }, [vendor?.uuid])

  const handleSave = async (data: Partial<Product>) => {
    // In real implementation: call add/update product API
    toast.success(data.product_uuid ? 'Product updated!' : 'Product added!')
    setProducts((prev) =>
      data.product_uuid
        ? prev.map((p) => (p.product_uuid === data.product_uuid ? { ...p, ...data } as Product : p))
        : [{ ...data, product_uuid: 'new-' + Date.now(), vendor_name: vendor?.name ?? '', vendor_photo: '' } as Product, ...prev]
    )
  }

  const handleDelete = (uuid: string) => {
    if (!confirm('Delete this product?')) return
    setProducts((prev) => prev.filter((p) => p.product_uuid !== uuid))
    toast.success('Product removed')
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-[18px] font-[700]" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
          My Products ({products.length})
        </h2>
        <button
          onClick={() => setModalProduct({})}
          className="flex items-center gap-2 px-4 py-[10px] bg-[#00853D] text-white text-[13px] font-[800] rounded-[8px] hover:bg-[#006b31] transition-colors"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white rounded-[12px] overflow-hidden">
              <div className="skeleton h-[130px]" />
              <div className="p-3 space-y-2">
                <div className="skeleton h-3 w-3/4" />
                <div className="skeleton h-3 w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="bg-white rounded-[12px] p-12 text-center shadow-[0_1px_3px_rgba(0,0,0,.07)]">
          <p className="text-5xl mb-4">📦</p>
          <p className="font-[700] text-[16px] mb-2">No products yet</p>
          <p className="text-[14px] text-[#757575] mb-4">Start listing products to attract buyers</p>
          <button onClick={() => setModalProduct({})} className="px-5 py-[11px] bg-[#00853D] text-white font-[800] rounded-[8px] hover:bg-[#006b31] transition-colors">
            Add Your First Product
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => {
            const imgs = (() => { try { return JSON.parse(p.images) } catch { return [] } })()
            return (
              <div key={p.product_uuid} className="bg-white rounded-[12px] overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,.07)] group">
                <div className="h-[130px] bg-[#F7F8FA] flex items-center justify-center overflow-hidden relative">
                  {imgs[0] ? (
                    <img src={imgs[0]} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-4xl opacity-30">📦</span>
                  )}
                  {/* Action overlay */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button onClick={() => setModalProduct(p)} className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-[#F0F0F0] transition-colors">
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(p.product_uuid)} className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-[#FFF0F0] text-[#E01D1D] transition-colors">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="p-3">
                  <p className="text-[13px] font-[700] truncate mb-1">{p.name}</p>
                  <p className="text-[15px] font-[900] text-[#00853D]">{ngn(p.price)}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {modalProduct !== false && (
        <ProductModal
          product={modalProduct}
          onClose={() => setModalProduct(false)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}

function OrdersTab() {
  const [orders, setOrders] = useState<typeof RECENT_ORDERS_MOCK>([...RECENT_ORDERS_MOCK])
  const [loading, setLoading] = useState(false)

  return (
    <div>
      <h2 className="text-[18px] font-[700] mb-5" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
        All Orders
      </h2>

      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,.07)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="bg-[#F7F8FA] text-[#757575] text-[11px] font-[700] uppercase tracking-[.05em]">
                <th className="text-left px-5 py-3">Order ID</th>
                <th className="text-left px-4 py-3">Buyer</th>
                <th className="text-left px-4 py-3">Amount</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="text-left px-4 py-3">Date</th>
                <th className="text-left px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.order_uuid} className="border-b border-[#F0F0F0] hover:bg-[#FAFAFA] transition-colors">
                  <td className="px-5 py-3 font-[700] text-[#0066CC]">{o.order_uuid}</td>
                  <td className="px-4 py-3">{o.buyer}</td>
                  <td className="px-4 py-3 font-[800] text-[#F85606]">{ngn(o.total ?? 0)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[11px] font-[800] px-[10px] py-[3px] rounded-full ${STATUS_COLORS[o.status] ?? 'bg-[#F5F5F5] text-[#757575]'}`}>
                      {o.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#ABABAB]">{o.created_at}</td>
                  <td className="px-4 py-3">
                    <button className="text-[12px] text-[#0066CC] font-[700] hover:underline">View</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function AnalyticsTab() {
  const maxVal = Math.max(...CHART_DATA)
  return (
    <div className="space-y-5">
      {/* Revenue chart */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,.07)] p-5">
        <h3 className="text-[15px] font-[700] mb-4">Monthly Revenue (₦000s)</h3>
        <div className="flex items-end gap-[6px] h-[160px]">
          {CHART_DATA.map((v, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full bg-[#00853D] rounded-t-[4px] hover:bg-[#006b31] transition-colors cursor-pointer relative group"
                style={{ height: `${(v / maxVal) * 100}%` }}
                title={`${MONTHS[i]}: ₦${v}k`}
              >
                <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#1A1A1A] text-white text-[10px] font-[700] px-2 py-[2px] rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  ₦{v}k
                </div>
              </div>
              <span className="text-[9px] text-[#ABABAB] font-[700]">{MONTHS[i].slice(0, 1)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sales breakdown */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,.07)] p-5">
        <h3 className="text-[15px] font-[700] mb-4">Sales by Category</h3>
        <div className="space-y-4">
          {[
            { label: 'Electronics', pct: 42, color: '#0066CC' },
            { label: 'Fashion', pct: 28, color: '#7C3AED' },
            { label: 'Food & Groceries', pct: 18, color: '#00853D' },
            { label: 'Beauty', pct: 12, color: '#E01D1D' },
          ].map(({ label, pct, color }) => (
            <div key={label}>
              <div className="flex justify-between text-[13px] mb-1">
                <span className="font-[600]">{label}</span>
                <span className="font-[800]" style={{ color }}>{pct}%</span>
              </div>
              <div className="h-[6px] bg-[#F0F0F0] rounded-full">
                <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function SpotlightTab() {
  const [subscribed, setSubscribed] = useState(false)
  const handleSubscribe = () => {
    toast.success('🌟 You are now a Spotlight Vendor!')
    setSubscribed(true)
  }
  return (
    <div className="max-w-[600px]">
      <div className={`rounded-[16px] p-7 text-white mb-6 ${subscribed ? 'bg-gradient-to-br from-[#00853D] to-[#006b31]' : 'bg-gradient-to-br from-[#1a1a2e] to-[#0f3460]'}`}>
        <div className="text-3xl mb-3">{subscribed ? '✅' : '⭐'}</div>
        <h2 className="text-[22px] font-[700] mb-2" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
          {subscribed ? 'You are a Spotlight Vendor!' : 'Boost Your Store with Spotlight'}
        </h2>
        <p className="text-white/80 text-[14px] leading-[1.7] mb-5">
          {subscribed
            ? 'Your store is featured prominently on the Vendoor homepage and category pages. Enjoy increased visibility to thousands of buyers!'
            : 'Get featured on the Vendoor homepage, appear at the top of search results, and reach 10x more buyers. Cancel anytime.'}
        </p>
        {!subscribed && (
          <div className="flex gap-4 flex-wrap mb-5">
            {['Featured on homepage', 'Priority in search', 'Verified badge', 'Analytics boost'].map((f) => (
              <div key={f} className="flex items-center gap-2 text-[13px] text-white/90">
                <span className="text-[#FFC200]">✓</span> {f}
              </div>
            ))}
          </div>
        )}
        {!subscribed ? (
          <button onClick={handleSubscribe}
            className="px-6 py-3 bg-[#FFC200] text-black font-[800] rounded-[10px] hover:bg-[#e6af00] transition-colors">
            Get Spotlight — ₦5,000/month
          </button>
        ) : (
          <button className="px-6 py-3 bg-white/20 text-white font-[700] rounded-[10px] hover:bg-white/30 transition-colors text-[13px]">
            Manage Subscription
          </button>
        )}
      </div>

      {/* History */}
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,.07)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E8E8E8]">
          <h3 className="text-[15px] font-[700]">Subscription History</h3>
        </div>
        {subscribed ? (
          <div className="p-5">
            <div className="flex justify-between text-[13px] py-2 border-b border-[#F0F0F0]">
              <span className="font-[600]">Spotlight — Monthly</span>
              <span className="text-[#00853D] font-[800]">Active</span>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-[#ABABAB] text-[14px]">No subscription history</div>
        )}
      </div>
    </div>
  )
}

function SettingsTab() {
  const { vendor, setVendorAuth, token, tokenExpiry } = useVendorAuthStore()
  const [form, setForm] = useState({
    name: vendor?.name ?? '',
    email: vendor?.email ?? '',
    phone: vendor?.phone ?? '',
  })
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      await profileApi.update(form)
      if (vendor && token && tokenExpiry) {
        setVendorAuth({ ...vendor, ...form }, token, tokenExpiry)
      }
      toast.success('Profile updated!')
    } catch {
      toast.error('Update failed. Try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-[520px]">
      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,.07)] p-6">
        <h2 className="text-[18px] font-[700] mb-5" style={{ fontFamily: 'var(--font-syne, system-ui)' }}>
          Store Settings
        </h2>
        <div className="space-y-4">
          <Field label="Store Name">
            <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-sm outline-none focus:border-[#00853D] transition-colors" />
          </Field>
          <Field label="Email">
            <input type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              className="w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-sm outline-none focus:border-[#00853D] transition-colors" />
          </Field>
          <Field label="Phone">
            <input type="tel" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              className="w-full px-[14px] py-[11px] border-[1.5px] border-[#D0D0D0] rounded-[10px] text-sm outline-none focus:border-[#00853D] transition-colors" />
          </Field>
        </div>

        <button onClick={handleSave} disabled={saving}
          className="w-full mt-6 py-[13px] bg-[#00853D] text-white font-[800] rounded-[10px] hover:bg-[#006b31] transition-colors disabled:opacity-60">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      <div className="bg-white rounded-[12px] shadow-[0_1px_3px_rgba(0,0,0,.07)] p-6 mt-4">
        <h3 className="text-[15px] font-[700] mb-1">Change Password</h3>
        <p className="text-[13px] text-[#757575] mb-4">We'll send a reset link to your email</p>
        <button className="px-5 py-[10px] bg-[#F7F8FA] text-[#1A1A1A] font-[700] rounded-[8px] border border-[#E8E8E8] hover:bg-[#EBEBEB] transition-colors text-[13px]">
          Send Reset Email
        </button>
      </div>
    </div>
  )
}

// ─── Main dashboard page ──────────────────────────────────────────────────────
export default function VendorDashboardPage() {
  const router = useRouter()
  const { isAuthenticated } = useVendorAuthStore()
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace('/vendor/login')
    }
  }, []) // eslint-disable-line

  const renderTab = () => {
    switch (activeTab) {
      case 'overview':  return <OverviewTab />
      case 'products':  return <ProductsTab />
      case 'orders':    return <OrdersTab />
      case 'analytics': return <AnalyticsTab />
      case 'spotlight': return <SpotlightTab />
      case 'settings':  return <SettingsTab />
      default:          return <OverviewTab />
    }
  }

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <div className="page-enter">{renderTab()}</div>
    </DashboardLayout>
  )
}
