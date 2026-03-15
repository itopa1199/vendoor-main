// ─── AUTH ────────────────────────────────────────────────────────────────────
export interface AuthUser {
  uuid: string
  name: string
  email: string
  phone: string
  have_pin: number
  device_id: string
}

export interface SignInResponse {
  status: boolean
  message: string
  data: AuthUser
  device_id: string
  jwt_token: string
  jwt_expiry: number
  jwt_refresh: string
  jwt_refresh_exp: number
}

export interface TokenRefreshResponse {
  status: boolean
  message: string
  data: { jwt_token: string; jwt_expiry: number }
}

// ─── PRODUCTS ────────────────────────────────────────────────────────────────
export interface Product {
  product_uuid: string
  name: string
  price: number
  description: string
  images: string // JSON-encoded array
  vendor_name: string
  vendor_photo: string
  vendor_uuid?: string
  category?: string
}

export interface CartItem {
  product_uuid: string
  name: string
  price: number
  quantity: number
  images: string
  vendor_uuid: string
  vendor_name: string
  vendor_photo: string
}

// ─── VENDORS ─────────────────────────────────────────────────────────────────
export interface Vendor {
  uuid: string
  name: string
  email: string
  phone: string
  profile_photo: string
  address?: string
}

// ─── ORDERS ──────────────────────────────────────────────────────────────────
export interface Order {
  order_uuid: string
  status?: string
  created_at?: string
  total?: number
  items?: OrderItem[]
}

export interface OrderItem {
  product_uuid: string
  name: string
  price: number
  quantity: number
}

export interface OrderTracking {
  order_uuid: string
  status: string
  steps: TrackingStep[]
}

export interface TrackingStep {
  label: string
  status: 'done' | 'active' | 'upcoming'
  time: string
}

// ─── REVIEWS ─────────────────────────────────────────────────────────────────
export interface Review {
  uuid?: string
  user_name: string
  rating: number
  review: string
  created_at?: string
}

// ─── API RESPONSE WRAPPERS ───────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  status: boolean
  message?: string
  data?: T
}

export interface ProductsResponse {
  status: boolean
  products: Product[]
}

export interface CartResponse {
  status: boolean
  cart: CartItem[]
}

export interface VendorsResponse {
  status: boolean
  vendors: Vendor[]
}

export interface SearchResponse {
  status: boolean
  vendors: Vendor[]
  products: Product[]
}

export interface BillingResponse {
  status: boolean
  billing: string
}

export interface CheckoutResponse {
  status: boolean
  message: string
  order_uuid: string
}

export interface ReviewsResponse {
  status: boolean
  reviews: Review[]
}

// ─── STORE ───────────────────────────────────────────────────────────────────
export interface AuthStore {
  user: AuthUser | null
  token: string | null
  tokenExpiry: number | null
  refreshToken: string | null
  setAuth: (data: SignInResponse) => void
  clearAuth: () => void
  refreshJwt: () => Promise<void>
}

export interface CartStore {
  items: CartItem[]
  setItems: (items: CartItem[]) => void
  addItem: (item: CartItem) => void
  removeItem: (uuid: string) => void
  updateQty: (uuid: string, qty: number) => void
  clearCart: () => void
  total: () => number
  count: () => number
}
