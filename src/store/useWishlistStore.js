// src/store/useWishlistStore.js

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import {
  createVersionedStorage,
  normalizeWishlistItems,
  persistWishlistItems,
} from './persistence.js';

// Same versioned-persistence contract as the cart: store product IDs, then
// re-resolve them against the current catalogue on load.
const WISHLIST_VERSION = 2;

const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],

      toggle: (product) =>
        set((state) => {
          const exists = state.items.some(
            (item) => item.id === product.id
          );

          if (exists) {
            return {
              items: state.items.filter(
                (item) => item.id !== product.id
              ),
            };
          }

          return {
            items: [...state.items, product],
          };
        }),

      isWishlisted: (id) =>
        get().items.some((item) => item.id === id),
    }),

    {
      name: 'mavuno-wishlist-v2',
      version: WISHLIST_VERSION,

      storage: createVersionedStorage('mavuno-wishlist'),

      partialize: (state) => ({
        items: persistWishlistItems(state.items),
      }),

      migrate: (persistedState) => ({
        items: normalizeWishlistItems(persistedState?.items),
      }),

      merge: (persistedState, currentState) => ({
        ...currentState,
        items: normalizeWishlistItems(persistedState?.items),
      }),
    }
  )
);

export default useWishlistStore;