'use client'
import { useCallback } from 'react'
import toast from 'react-hot-toast'
import { cartApi } from '@/lib/api'
import { useCartStore } from '@/store/cart'
import { useAuthStore } from '@/store/auth'
import type { CartItem } from '@/types'

export function useCart() {
  const store = useCartStore()
  const isAuth = useAuthStore((s) => s.isAuthenticated())

  /** Add item — syncs to API if logged in */
  const addToCart = useCallback(
    async (item: CartItem) => {
      // Optimistic local update
      store.addItem(item)
      toast.success('Added to cart!')

      if (isAuth) {
        try {
          await cartApi.add(item.product_uuid, item.quantity)
        } catch {
          // Local state is fine, API sync failed silently
        }
      }
    },
    [store, isAuth]
  )

  /** Remove item */
  const removeFromCart = useCallback(
    async (uuid: string) => {
      store.removeItem(uuid)
      if (isAuth) {
        try {
          await cartApi.remove(uuid)
        } catch {}
      }
    },
    [store, isAuth]
  )

  /** Update quantity */
  const updateQuantity = useCallback(
    async (uuid: string, qty: number) => {
      store.updateQty(uuid, qty)
      if (isAuth) {
        try {
          if (qty <= 0) {
            await cartApi.remove(uuid)
          } else {
            await cartApi.update(uuid, qty)
          }
        } catch {}
      }
    },
    [store, isAuth]
  )

  /** Sync cart FROM server (call after login) */
  const syncFromServer = useCallback(async () => {
    if (!isAuth) return
    try {
      const res = await cartApi.get()
      if (res.data.cart) {
        store.setItems(res.data.cart)
      }
    } catch {}
  }, [store, isAuth])

  return {
    items: store.items,
    total: store.total(),
    count: store.count(),
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart: store.clearCart,
    syncFromServer,
  }
}
