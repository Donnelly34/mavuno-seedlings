// src/store/useCartStore.js

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  createVersionedStorage,
  normalizeCartItems,
  persistCartItems,
} from './persistence.js';

// Persisted cart shape is versioned. Bumping the version must come with a
// `migrate` path: stored carts from older releases are normalized by product ID
// against the current catalogue, and the legacy unversioned key is still read
// as a fallback (see persistence.js).
const CART_VERSION = 2;

const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product, qty = 1) =>
        set((state) => {
          const existing = state.items.find(
            (item) => item.product.id === product.id
          );

          if (existing) {
            return {
              items: state.items.map((item) =>
                item.product.id === product.id
                  ? { ...item, quantity: item.quantity + qty }
                  : item
              ),
            };
          }

          return {
            items: [...state.items, { product, quantity: qty }],
          };
        }),

      removeItem: (id) =>
        set((state) => ({
          items: state.items.filter(
            (item) => item.product.id !== id
          ),
        })),

      updateQty: (id, qty) =>
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === id
              ? { ...item, quantity: Math.max(1, qty) }
              : item
          ),
        })),

      clearCart: () => set({ items: [] }),

      getTotalItems: () =>
        get().items.reduce(
          (sum, item) => sum + item.quantity,
          0
        ),

      getTotalPrice: () =>
        get().items.reduce(
          (sum, item) => sum + item.product.price * item.quantity,
          0
        ),
    }),

    {
      name: 'mavuno-cart-v2',
      version: CART_VERSION,

      storage: createVersionedStorage('mavuno-cart'),

      partialize: (state) => ({
        items: persistCartItems(state.items),
      }),

      migrate: (persistedState) => ({
        items: normalizeCartItems(persistedState?.items),
      }),

      merge: (persistedState, currentState) => ({
        ...currentState,
        items: normalizeCartItems(persistedState?.items),
      }),
    }
  )
);

export default useCartStore;
