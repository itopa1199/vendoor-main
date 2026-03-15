import { client, ECOM_URL, BASE_URL } from './axios'
import type {
  SignInResponse,
  ApiResponse,
  ProductsResponse,
  Product,
  CartResponse,
  CartItem,
  VendorsResponse,
  Vendor,
  SearchResponse,
  BillingResponse,
  CheckoutResponse,
  ReviewsResponse,
  Order,
  TokenRefreshResponse,
} from '@/types'

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export const authApi = {
  signIn: (payload: {
    email?: string
    phone?: string
    password: string
    device_info: string
  }) =>
    client.post<SignInResponse>(`${BASE_URL}/signin`, {
      email: payload.email ?? '',
      phone: payload.phone ?? '',
      password: payload.password,
      device_info: payload.device_info,
      version: 2,
    }),

  sendOtp: (email: string) =>
    client.post<ApiResponse>(`${BASE_URL}/send-otp`, { email }),

  verifyOtp: (email: string, otp: string) =>
    client.post<ApiResponse & { email_verification_uuid: string }>(
      `${BASE_URL}/verify-otp`,
      { email, otp }
    ),

  forgotPassword: (email: string) =>
    client.post<ApiResponse>(`${BASE_URL}/forgot-password`, { email }),

  resetPassword: (token: string, password: string) =>
    client.post<ApiResponse>(`${BASE_URL}/reset-password`, { token, password }),

  refreshToken: (uuid: string, refreshToken: string) =>
    client.post<TokenRefreshResponse>(
      `${BASE_URL}/refresh-jwt`,
      { uuid },
      { headers: { Authorization: `Bearer ${refreshToken}` } }
    ),
}

// ─── PROFILE ─────────────────────────────────────────────────────────────────
export const profileApi = {
  update: (data: { name?: string; email?: string; phone?: string; photo?: string }) =>
    client.post<ApiResponse>(`${BASE_URL}/update-profile`, data),

  uploadImage: (base64: string) =>
    client.post<{
      success: boolean
      message: string
      imageName: string
      imagePath: string
    }>(`${BASE_URL}/upload-image`, { image: base64 }),
}

// ─── ECOMMERCE ────────────────────────────────────────────────────────────────
const ecom = (action: object) => client.post(ECOM_URL, action)

export const productsApi = {
  fetch: (params?: {
    vendor_uuid?: string
    category?: string
    min_price?: number
    max_price?: number
    limit?: number
    offset?: number
  }) =>
    ecom({ action: 'fetch_products', limit: 20, offset: 0, ...params }) as Promise<{
      data: ProductsResponse
    }>,

  view: (product_uuid: string) =>
    ecom({ action: 'view_product', product_uuid }) as Promise<{
      data: { status: boolean; product: Product }
    }>,

  search: (query: string) =>
    ecom({ action: 'search', query }) as Promise<{ data: SearchResponse }>,
}

export const vendorsApi = {
  browse: () =>
    ecom({ action: 'browse_vendors' }) as Promise<{ data: VendorsResponse }>,

  view: (vendor_uuid: string) =>
    ecom({ action: 'view_vendor', vendor_uuid }) as Promise<{
      data: { status: boolean; vendor: Vendor }
    }>,
}

export const cartApi = {
  get: () => ecom({ action: 'get_cart' }) as Promise<{ data: CartResponse }>,

  add: (product_uuid: string, quantity: number) =>
    ecom({ action: 'add_to_cart', product_uuid, quantity }) as Promise<{
      data: ApiResponse
    }>,

  update: (product_uuid: string, quantity: number) =>
    ecom({ action: 'update_cart', product_uuid, quantity }) as Promise<{
      data: ApiResponse
    }>,

  remove: (product_uuid: string) =>
    ecom({ action: 'remove_from_cart', product_uuid }) as Promise<{
      data: ApiResponse
    }>,
}

export const billingApi = {
  save: (billing_address: string) =>
    ecom({ action: 'save_billing', billing_address }) as Promise<{
      data: ApiResponse
    }>,

  get: () =>
    ecom({ action: 'get_billing' }) as Promise<{ data: BillingResponse }>,
}

export const orderApi = {
  checkout: (payment_txn: string) =>
    ecom({ action: 'checkout', payment_txn }) as Promise<{
      data: CheckoutResponse
    }>,

  history: () =>
    ecom({ action: 'order_history' }) as Promise<{
      data: { status: boolean; orders: Order[] }
    }>,

  track: (order_uuid: string) =>
    ecom({ action: 'order_tracking', order_uuid }) as Promise<{
      data: { status: boolean; tracking: unknown }
    }>,
}

export const reviewsApi = {
  get: (product_uuid: string) =>
    ecom({ action: 'get_reviews', product_uuid }) as Promise<{
      data: ReviewsResponse
    }>,

  leave: (product_uuid: string, rating: number, review: string) =>
    ecom({ action: 'leave_review', product_uuid, rating, review }) as Promise<{
      data: ApiResponse
    }>,
}
