'use client'
import { useState, useEffect, useCallback } from 'react'
import { productsApi, vendorsApi } from '@/lib/api'
import type { Product, Vendor } from '@/types'

// ─── Fetch products with filters ──────────────────────────────────────────────
export function useProducts(params?: {
  vendor_uuid?: string
  category?: string
  min_price?: number
  max_price?: number
  limit?: number
  offset?: number
}) {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await productsApi.fetch(params)
      setProducts(res.data.products ?? [])
    } catch {
      setError('Failed to load products')
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(params)]) // eslint-disable-line

  useEffect(() => { fetch() }, [fetch])

  return { products, loading, error, refetch: fetch }
}

// ─── Single product ────────────────────────────────────────────────────────────
export function useProduct(uuid: string | null) {
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!uuid) return
    setLoading(true)
    productsApi
      .view(uuid)
      .then((res) => setProduct(res.data.product ?? null))
      .catch(() => setError('Failed to load product'))
      .finally(() => setLoading(false))
  }, [uuid])

  return { product, loading, error }
}

// ─── Search ────────────────────────────────────────────────────────────────────
export function useSearch() {
  const [query, setQuery] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(false)

  const search = useCallback(async (q: string) => {
    setQuery(q)
    if (!q.trim()) {
      setProducts([])
      setVendors([])
      return
    }
    setLoading(true)
    try {
      const res = await productsApi.search(q)
      setProducts(res.data.products ?? [])
      setVendors(res.data.vendors ?? [])
    } finally {
      setLoading(false)
    }
  }, [])

  return { query, products, vendors, loading, search }
}

// ─── Vendors ────────────────────────────────────────────────────────────────────
export function useVendors() {
  const [vendors, setVendors] = useState<Vendor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    vendorsApi
      .browse()
      .then((res) => setVendors(res.data.vendors ?? []))
      .finally(() => setLoading(false))
  }, [])

  return { vendors, loading }
}
