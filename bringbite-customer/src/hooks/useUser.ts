import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setUser as _setUser, login as _login, addAddress as _addAddress, placeOrder as _placeOrder, updateOrderStatus as _updateOrderStatus, logout as _logout } from '../store/slices/userSlice';
import { User, Address, Order } from '../types';

export const useUser = () => {
    const dispatch = useAppDispatch();
    const { user, orders } = useAppSelector(state => state.user);

    return {
        user,
        orders,
        setUser: (newUser: User) => dispatch(_setUser(newUser)),
        login: (userData: Partial<User>) => dispatch(_login(userData)),
        addAddress: (newAddress: Omit<Address, 'id'>) => dispatch(_addAddress(newAddress)),
        placeOrder: (orderDetails: Omit<Order, 'id' | 'date' | 'status'>) => {
            const assignedId = `ORD${Math.floor(Math.random() * 90000) + 10000}`;
            dispatch(_placeOrder({ ...orderDetails, assignedId }));
            return assignedId;
        },
        updateOrderStatus: (orderId: string, status: string) => dispatch(_updateOrderStatus({ orderId, status })),
        logout: () => dispatch(_logout())
    };
};
