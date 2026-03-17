import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Address, Order, User } from '../../types';

interface UserState {
    user: User | null;
    orders: Order[];
    showAuthModal: boolean;
}

// Initial state based on the demo user from context
const defaultUser: User = {
    name: 'Ritik',
    email: 'ritik@example.com',
    phone: '+91 9876543210',
    addresses: [
        { id: 1, type: 'Home', address: 'Sector 45, Residency Heights, Building 4B, Room 302', isDefault: true },
        { id: 2, type: 'Work', address: 'Tech Park, Block C, 5th Floor, Studio 501', isDefault: false }
    ]
};

const defaultOrders: Order[] = [
    {
        id: 'ORD12345',
        date: '2026-01-10T14:30:00',
        restaurant: 'Burger King',
        items: [
            { id: 1, name: 'Double Whopper', qty: 1, price: 299 },
            { id: 3, name: 'Cheesy Fries', qty: 1, price: 129 }
        ],
        total: 428,
        status: 'Delivered'
    }
];

const loadUser = (): User | null => {
    const savedUser = localStorage.getItem('bringbite_user');
    if (savedUser) {
        try {
            const parsed = JSON.parse(savedUser) as User;
            if (parsed.name === 'Arjun Malhotra') {
                localStorage.removeItem('bringbite_user');
                return null;
            }
            return parsed;
        } catch (e) {
            console.error('Error parsing saved user:', e);
        }
    }
    return null;
};

const loadOrders = (): Order[] => {
    const savedOrders = localStorage.getItem('bringbite_orders');
    return savedOrders ? JSON.parse(savedOrders) : defaultOrders;
};

const initialState: UserState = {
    user: loadUser(),
    orders: loadOrders(),
    showAuthModal: false,
};

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUser: (state, action: PayloadAction<User>) => {
            state.user = action.payload;
            localStorage.setItem('bringbite_user', JSON.stringify(state.user));
        },
        login: (state, action: PayloadAction<Partial<User> & { token?: string }>) => {
            const { token, ...userData } = action.payload;
            state.user = {
                ...defaultUser,
                name: userData.name || '',
                email: userData.email || '',
                phone: userData.phone || '',
                ...userData
            };
            localStorage.setItem('bringbite_user', JSON.stringify(state.user));
            if (token) {
                localStorage.setItem('token', token);
            }
        },
        addAddress: (state, action: PayloadAction<Omit<Address, 'id'>>) => {
            if (state.user) {
                state.user.addresses.push({ ...action.payload, id: Date.now() });
                localStorage.setItem('bringbite_user', JSON.stringify(state.user));
            }
        },
        placeOrder: (state, action: PayloadAction<Omit<Order, 'id' | 'date' | 'status'> & { assignedId: string }>) => {
            const { assignedId, ...orderDetails } = action.payload;
            const newOrder: Order = {
                ...orderDetails,
                id: assignedId,
                date: new Date().toISOString(),
                status: 'Placed'
            };
            state.orders.unshift(newOrder); // unshift to put at top
            localStorage.setItem('bringbite_orders', JSON.stringify(state.orders));
        },
        updateOrderStatus: (state, action: PayloadAction<{ orderId: string, status: string }>) => {
            const order = state.orders.find(o => o.id === action.payload.orderId);
            if (order) {
                order.status = action.payload.status;
                localStorage.setItem('bringbite_orders', JSON.stringify(state.orders));
            }
        },
        logout: (state) => {
            state.user = null;
            state.orders = [];
            localStorage.removeItem('bringbite_user');
            localStorage.removeItem('bringbite_orders');
            localStorage.removeItem('token');
        },
        openAuthModal: (state) => {
            state.showAuthModal = true;
        },
        closeAuthModal: (state) => {
            state.showAuthModal = false;
        }
    }
});

export const { setUser, login, addAddress, placeOrder, updateOrderStatus, logout, openAuthModal, closeAuthModal } = userSlice.actions;
export default userSlice.reducer;
