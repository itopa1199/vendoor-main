import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import Cookies from 'js-cookie'

const ECOM_URL = 'https://vendoor.ng/store/api/ecommerce'
const BASE_URL = 'https://vendoor.ng/store/api'

// ─── Token helpers ────────────────────────────────────────────────────────────
export const getToken = (): string | null => Cookies.get('vd_jwt') ?? null
export const getRefreshToken = (): string | null => Cookies.get('vd_refresh') ?? null
export const getExpiry = (): number => parseInt(Cookies.get('vd_expiry') ?? '0', 10)
export const getUserUuid = (): string | null => Cookies.get('vd_uuid') ?? null

export const saveTokens = (jwt: string, expiry: number, refresh: string, uuid: string) => {
  Cookies.set('vd_jwt', jwt, { expires: 7, sameSite: 'lax' })
  Cookies.set('vd_expiry', String(expiry), { expires: 7, sameSite: 'lax' })
  Cookies.set('vd_refresh', refresh, { expires: 30, sameSite: 'lax' })
  Cookies.set('vd_uuid', uuid, { expires: 30, sameSite: 'lax' })
}

export const clearTokens = () => {
  Cookies.remove('vd_jwt')
  Cookies.remove('vd_expiry')
  Cookies.remove('vd_refresh')
  Cookies.remove('vd_uuid')
}

// ─── Refresh logic ────────────────────────────────────────────────────────────
let refreshing: Promise<string> | null = null

export async function refreshJwtToken(): Promise<string | null> {
  const uuid = getUserUuid()
  const refresh = getRefreshToken()
  if (!uuid || !refresh) return null

  if (refreshing) return refreshing

  refreshing = axios
    .post(
      `${BASE_URL}/refresh-jwt`,
      { uuid },
      { headers: { Authorization: `Bearer ${refresh}`, 'Content-Type': 'application/json' } }
    )
    .then((res) => {
      const { jwt_token, jwt_expiry } = res.data.data
      Cookies.set('vd_jwt', jwt_token, { expires: 7, sameSite: 'lax' })
      Cookies.set('vd_expiry', String(jwt_expiry), { expires: 7, sameSite: 'lax' })
      return jwt_token as string
    })
    .finally(() => {
      refreshing = null
    })

  return refreshing
}

// ─── Axios client ─────────────────────────────────────────────────────────────
const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach JWT, auto-refresh if near expiry
client.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const expiry = getExpiry()
  const now = Math.floor(Date.now() / 1000)
  const nearExpiry = expiry > 0 && expiry - now < 300 // < 5 mins left

  let token = getToken()

  if (nearExpiry && token) {
    const fresh = await refreshJwtToken()
    if (fresh) token = fresh
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor — handle 401 by attempting refresh once
client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const fresh = await refreshJwtToken()
      if (fresh) {
        original.headers.Authorization = `Bearer ${fresh}`
        return client(original)
      }
      clearTokens()
    }
    return Promise.reject(error)
  }
)

export { client, ECOM_URL, BASE_URL }
