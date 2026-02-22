// Core cart logic. 
// Standard platform rule: You can only order from one restaurant at a time.
// If someone tries to mix, we return false and let the UI handle the 'Clear Cart?' prompt.

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

<<<<<<< HEAD
const CartContext = createContext<any>(null);
=======
interface CartItem {
    id: string | number;
    name: string;
    price: number;
    qty: number;
    note: string;
    restaurantId?: string | number;
    [key: string]: any;
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (item: CartItem, restaurantId?: string | number) => boolean;
    updateQty: (itemId: string | number, delta: number) => void;
    removeItem: (itemId: string | number) => void;
    updateNote: (itemId: string | number, note: string) => void;
    clearCart: () => void;
    cartTotal: number;
    cartCount: number;
    currentRestaurantId: string | null;
    amountToFreeDelivery: number;
    freeDeliveryThreshold: number;
    isCartOpen: boolean;
    setIsCartOpen: (isOpen: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
>>>>>>> 6c427034444b819aba0b8eb79c82df5f9dc35504

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider'); // Should basically never happen if App.jsx is right
    }
    return context;
};

export const CartProvider = ({ children }: { children: ReactNode }) => {
    // Stick cart in localStorage so refreshing doesn't wipe out the user's hard work
    const [cart, setCart] = useState<CartItem[]>(() => {
        const savedCart = localStorage.getItem('bringbite_cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    // Need to track this to prevent 'multi-restaurant' orders which would be a logistics nightmare
    const [currentRestaurantId, setCurrentRestaurantId] = useState<string | null>(() => {
        return localStorage.getItem('bringbite_restaurant_id') || null;
    });

    const [isCartOpen, setIsCartOpen] = useState(false);

    // Syncing state to storage on every change. 
    useEffect(() => {
        localStorage.setItem('bringbite_cart', JSON.stringify(cart));
        localStorage.setItem('bringbite_restaurant_id', currentRestaurantId || '');

        // Auto-reset if the cart is empty
        if (cart.length === 0 && currentRestaurantId) {
            setCurrentRestaurantId(null);
        }
    }, [cart, currentRestaurantId]);

    const addToCart = (item: CartItem, restaurantId?: string | number): boolean => {
        const rid = String(restaurantId || item.restaurantId || '');

        // The locking logic: Check if we're already locked to a different shop
        if (cart.length > 0 && currentRestaurantId && rid && currentRestaurantId !== rid) {
            return false; // UI should catch this and show the "Clear cart?" modal
        }

        setCart((prev: CartItem[]) => {
            const existing = prev.find((i: CartItem) => i.id === item.id);
            if (existing) {
                // Just bump the quantity
                return prev.map((i: CartItem) => i.id === item.id ? { ...i, qty: i.qty + (item.qty || 1) } : i);
            }
            if (!currentRestaurantId && rid) {
                setCurrentRestaurantId(rid);
            }
            return [...prev, { ...item, qty: item.qty || 1, note: '' }];
        });
        return true;
    };

    const updateQty = (itemId: string | number, delta: number) => {
        setCart((prev: CartItem[]) => {
            return prev.map((i: CartItem) => {
                if (i.id === itemId) {
                    const newQty = Math.max(0, i.qty + delta);
                    return { ...i, qty: newQty };
                }
                return i;
            }).filter((i: CartItem) => i.qty > 0); // If qty hits 0, it's gone
        });
    };

    const removeItem = (itemId: string | number) => {
        setCart((prev: CartItem[]) => prev.filter((i: CartItem) => i.id !== itemId));
    };

    const updateNote = (itemId: string | number, note: string) => {
        setCart((prev: CartItem[]) => prev.map((i: CartItem) => i.id === itemId ? { ...i, note } : i));
    };

    const clearCart = () => {
        setCart([]);
        setCurrentRestaurantId(null);
    };

    // Derived stats for the UI
    const cartTotal = cart.reduce((acc: number, item: CartItem) => acc + (item.price * item.qty), 0);
    const cartCount = cart.reduce((acc: number, item: CartItem) => acc + item.qty, 0);

    // Tweak these values based on business rules or promotions
    const freeDeliveryThreshold = 500;
    const amountToFreeDelivery = Math.max(0, freeDeliveryThreshold - cartTotal);

    return (
        <CartContext.Provider value={{
            cart,
            addToCart,
            updateQty,
            removeItem,
            updateNote,
            clearCart,
            cartTotal,
            cartCount,
            currentRestaurantId,
            amountToFreeDelivery,
            freeDeliveryThreshold,
            isCartOpen,
            setIsCartOpen
        }}>
            {children}
        </CartContext.Provider>
    );
};
