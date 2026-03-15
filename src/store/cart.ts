'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '@/types'

interface CartState {
  items: CartItem[]
  setItems: (items: CartItem[]) => void
  addItem: (item: CartItem) => void
  removeItem: (uuid: string) => void
  updateQty: (uuid: string, qty: number) => void
  clearCart: () => void
  total: () => number
  count: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      setItems: (items) => set({ items }),

      addItem: (incoming) => {
        const existing = get().items.find((i) => i.product_uuid === incoming.product_uuid)
        if (existing) {
          set((s) => ({
            items: s.items.map((i) =>
              i.product_uuid === incoming.product_uuid
                ? { ...i, quantity: i.quantity + incoming.quantity }
                : i
            ),
          }))
        } else {
          set((s) => ({ items: [...s.items, incoming] }))
        }
      },

      removeItem: (uuid) =>
        set((s) => ({ items: s.items.filter((i) => i.product_uuid !== uuid) })),

      updateQty: (uuid, qty) => {
        if (qty <= 0) {
          get().removeItem(uuid)
          return
        }
        set((s) => ({
          items: s.items.map((i) => (i.product_uuid === uuid ? { ...i, quantity: qty } : i)),
        }))
      },

      clearCart: () => set({ items: [] }),

      total: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),

      count: () =>
        get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: 'vendoor-cart' }
  )
)
