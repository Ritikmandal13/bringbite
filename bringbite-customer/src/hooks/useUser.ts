import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setUser as _setUser, login as _login, addAddress as _addAddress, placeOrder as _placeOrder, updateOrderStatus as _updateOrderStatus, logout as _logout, openAuthModal as _openAuthModal, closeAuthModal as _closeAuthModal, setOrders as _setOrders } from '../store/slices/userSlice';
import { openLocationModal as _openLocationModal } from '../store/slices/locationSlice';
import { clearCart as _clearCart } from '../store/slices/cartSlice';
import { User, Address, Order } from '../types';

export const useUser = () => {
    const dispatch = useAppDispatch();
    const { user, orders, showAuthModal } = useAppSelector(state => state.user);
    const locationState = useAppSelector(state => state.location);

    return {
        user,
        orders,
        showAuthModal,
        setUser: (newUser: User) => dispatch(_setUser(newUser)),
        login: (userData: Partial<User>) => {
            dispatch(_login(userData));
            if (!locationState.address) {
                dispatch(_openLocationModal());
            }
        },
        addAddress: (newAddress: Omit<Address, 'id'>) => dispatch(_addAddress(newAddress)),
        placeOrder: (orderDetails: Omit<Order, 'id' | 'date' | 'status'>) => {
            const assignedId = `ORD${Math.floor(Math.random() * 90000) + 10000}`;
            dispatch(_placeOrder({ ...orderDetails, assignedId }));
            return assignedId;
        },
        updateOrderStatus: (orderId: string, status: string) => dispatch(_updateOrderStatus({ orderId, status })),
        logout: () => {
            dispatch(_logout());
            dispatch(_clearCart());
        },
        openAuthModal: () => dispatch(_openAuthModal()),
        closeAuthModal: () => dispatch(_closeAuthModal()),
        setOrders: (orders: Order[]) => dispatch(_setOrders(orders))
    };
};
