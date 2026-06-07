import { create } from 'zustand';

export interface Product {
    id: string | number;
    name: string;
    price: number;
    category: string;
    original_id?: string | number;
    options?: any;
    notes?: string;
    image?: string;
    ingredients?: any[];
}

export interface CartItem extends Product {
    quantity: number;
}

interface CartState {
    cart: CartItem[];
    addToCart: (product: Product) => void;
    updateQuantity: (id: string | number, delta: number) => void;
    removeFromCart: (id: string | number) => void;
    clearCart: () => void;
}

export const useCart = create<CartState>((set) => ({
    cart: [],
    addToCart: (product) => set((state) => {
        const existing = state.cart.find(i => i.id === product.id);
        if (existing) {
            return { cart: state.cart.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i) };
        }
        return { cart: [...state.cart, { ...product, quantity: 1 }] };
    }),
    updateQuantity: (id, delta) => set((state) => ({
        cart: state.cart.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i).filter(i => i.quantity > 0)
    })),
    removeFromCart: (id) => set((state) => ({
        cart: state.cart.filter(i => i.id !== id)
    })),
    clearCart: () => set({ cart: [] })
}));
