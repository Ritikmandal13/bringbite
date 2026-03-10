import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart as _addToCart, updateQty as _updateQty, removeItem as _removeItem, updateNote as _updateNote, clearCart as _clearCart, setIsCartOpen as _setIsCartOpen, closeErrorModal, CartItem } from '../store/slices/cartSlice';
import { useUser } from './useUser';

export const useCart = () => {
    const dispatch = useAppDispatch();
    const cartState = useAppSelector(state => state.cart);
    const { user, openAuthModal } = useUser();

    // Derived stats for the UI
    const cartTotal = cartState.cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const cartCount = cartState.cart.reduce((acc, item) => acc + item.qty, 0);

    const freeDeliveryThreshold = 500;
    const amountToFreeDelivery = Math.max(0, freeDeliveryThreshold - cartTotal);

    return {
        cart: cartState.cart,
        currentRestaurantId: cartState.currentRestaurantId,
        isCartOpen: cartState.isCartOpen,
        errorModalOpen: cartState.errorModalOpen,
        cartTotal,
        cartCount,
        freeDeliveryThreshold,
        amountToFreeDelivery,

        addToCart: (item: CartItem, restaurantId?: string | number) => {
            if (!user) {
                openAuthModal();
                return false;
            }
            dispatch(_addToCart({ item, restaurantId }));
            // We can return whether it succeeded based on whether error modal was triggered
            // However, since it's dispatched synchronously and reducers are sync, 
            // a better way in a generic hook is to just dispatch. The UI should react 
            // to errorModalOpen state. For backwards compatibility where it expects boolean:
            const rid = String(restaurantId || item.restaurantId || '');
            if (cartState.cart.length > 0 && cartState.currentRestaurantId && rid && cartState.currentRestaurantId !== rid) {
                return false;
            }
            return true;
        },
        updateQty: (itemId: string | number, delta: number) => {
            dispatch(_updateQty({ itemId, delta }));
        },
        removeItem: (itemId: string | number) => {
            dispatch(_removeItem(itemId));
        },
        updateNote: (itemId: string | number, note: string) => {
            dispatch(_updateNote({ itemId, note }));
        },
        clearCart: () => {
            dispatch(_clearCart());
        },
        setIsCartOpen: (isOpen: boolean) => {
            if (isOpen && !user) {
                openAuthModal();
                return;
            }
            dispatch(_setIsCartOpen(isOpen));
        },
        closeErrorModal: () => {
            dispatch(closeErrorModal());
        }
    };
};
