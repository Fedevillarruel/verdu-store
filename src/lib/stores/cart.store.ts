import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { CartItem, Cart } from '@/types'
import { Product } from '@/types/database'

interface CartState {
  cart: Cart | null
  addItem: (product: Product, storeId: string, storeName: string) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  getTotalItems: () => number
  getSubtotal: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      cart: null,

      addItem: (product, storeId, storeName) => {
        const { cart } = get()

        if (cart && cart.storeId !== storeId) {
          set({
            cart: {
              storeId,
              storeName,
              items: [{ product, quantity: 1 }],
            },
          })
          return
        }

        if (!cart) {
          set({
            cart: {
              storeId,
              storeName,
              items: [{ product, quantity: 1 }],
            },
          })
          return
        }

        const existingItem = cart.items.find((i) => i.product.id === product.id)

        if (existingItem) {
          set({
            cart: {
              ...cart,
              items: cart.items.map((i) =>
                i.product.id === product.id
                  ? { ...i, quantity: i.quantity + 1 }
                  : i
              ),
            },
          })
        } else {
          set({
            cart: {
              ...cart,
              items: [...cart.items, { product, quantity: 1 }],
            },
          })
        }
      },

      removeItem: (productId) => {
        const { cart } = get()
        if (!cart) return

        const newItems = cart.items.filter((i) => i.product.id !== productId)

        if (newItems.length === 0) {
          set({ cart: null })
        } else {
          set({ cart: { ...cart, items: newItems } })
        }
      },

      updateQuantity: (productId, quantity) => {
        const { cart } = get()
        if (!cart) return

        if (quantity <= 0) {
          get().removeItem(productId)
          return
        }

        set({
          cart: {
            ...cart,
            items: cart.items.map((i) =>
              i.product.id === productId ? { ...i, quantity } : i
            ),
          },
        })
      },

      clearCart: () => set({ cart: null }),

      getTotalItems: () => {
        const { cart } = get()
        if (!cart) return 0
        return cart.items.reduce((acc, item) => acc + item.quantity, 0)
      },

      getSubtotal: () => {
        const { cart } = get()
        if (!cart) return 0
        return cart.items.reduce(
          (acc, item) => acc + item.product.price * item.quantity,
          0
        )
      },
    }),
    {
      name: 'verdu-cart',
      storage: createJSONStorage(() => localStorage),
    }
  )
)
