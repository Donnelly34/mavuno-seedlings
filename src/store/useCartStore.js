// src/store/useCartStore.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useCartStore = create(
persist(
(set, get) => ({
items: [],

addItem: (product, qty = 1) =>
set((state) => {
const existing = state.items.find((item) => item.product.id === product.id);
if (existing) {
return {
items: state.items.map((item) =>
item.product.id === product.id
? { ...item, quantity: item.quantity + qty }
: item
),
};
}
return { items: [...state.items, { product, quantity: qty }] };
}),

removeItem: (id) =>
set((state) => ({
items: state.items.filter((item) => item.product.id !== id),
})),

updateQty: (id, qty) =>
set((state) => ({
items: state.items.map((item) =>
item.product.id === id ? { ...item, quantity: Math.max(1, qty) } : item
),
})),

clearCart: () => set({ items: [] }),

getTotalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

getTotalPrice: () =>
get().items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
}),
{
name: 'mavuno-cart',
}
)
);

export default useCartStore;