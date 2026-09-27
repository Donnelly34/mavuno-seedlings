// src/store/useWishlistStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],
      
      toggle: (product) =>
        set((state) => {
          const exists = state.items.find((item) => item.id === product.id);
          if (exists) {
            return { items: state.items.filter((item) => item.id !== product.id) };
          }
          return { items: [...state.items, product] };
        }),
      
      isWishlisted: (id) => get().items.some((item) => item.id === id),
    }),
    {
      name: 'mavuno-wishlist',
    }
  )
);

export default useWishlistStore;