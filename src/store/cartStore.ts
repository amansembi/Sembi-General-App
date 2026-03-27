import { create } from 'zustand';
import { CartItem } from '../types';

interface CartState {
    items: CartItem[];
    setItems: (items: CartItem[]) => void;
    clearItems: () => void;
    totalItems: () => number;
    totalPrice: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
    items: [],
    setItems: (items) => set({ items }),
    clearItems: () => set({ items: [] }),
    totalItems: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
    totalPrice: () =>
        get().items.reduce((sum, item) => sum + item.quantity * Number(item.product.price), 0),
}));
