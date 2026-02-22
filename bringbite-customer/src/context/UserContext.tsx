// User Context - manages user authentication and profile
// Currently uses mock data - needs backend integration for real auth

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

import { Address, Order, User } from '../types';

interface UserContextType {
    user: User;
    orders: Order[];
    setUser: (user: User) => void;
    login: (userData: Partial<User>) => void;
    addAddress: (newAddress: Omit<Address, 'id'>) => void;
    placeOrder: (orderDetails: Omit<Order, 'id' | 'date' | 'status'>) => string;
    updateOrderStatus: (orderId: string, status: string) => void;
    logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const useUser = () => {
    const context = useContext(UserContext);
    if (!context) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};

interface UserProviderProps {
    children: ReactNode;
}

export const UserProvider = ({ children }: UserProviderProps) => {
    // Load user from localStorage (demo mode - always has default user)
    const [user, setUser] = useState<User>(() => {
        const savedUser = localStorage.getItem('bringbite_user');
        if (savedUser) {
            try {
                const parsed = JSON.parse(savedUser) as User;
                if (parsed.name === 'John Doe') {
                    localStorage.removeItem('bringbite_user');
                    return {
                        name: 'Arjun Malhotra',
                        email: 'arjun@example.com',
                        phone: '+91 9876543210',
                        addresses: [
                            { id: 1, type: 'Home', address: 'Sector 45, Residency Heights, Building 4B, Room 302', isDefault: true },
                            { id: 2, type: 'Work', address: 'Tech Park, Block C, 5th Floor, Studio 501', isDefault: false }
                        ]
                    };
                }
                return parsed;
            } catch (e) {
                console.error('Error parsing saved user:', e);
            }
        }
        // Default demo user
        return {
            name: 'Arjun Malhotra',
            email: 'arjun@example.com',
            phone: '+91 9876543210',
            addresses: [
                { id: 1, type: 'Home', address: 'Sector 45, Residency Heights, Building 4B, Room 302', isDefault: true },
                { id: 2, type: 'Work', address: 'Tech Park, Block C, 5th Floor, Studio 501', isDefault: false }
            ]
        };
    });

    // Load order history
    const [orders, setOrders] = useState<Order[]>(() => {
        const savedOrders = localStorage.getItem('bringbite_orders');
        return savedOrders ? JSON.parse(savedOrders) : [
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
    });

    // Save to localStorage
    useEffect(() => {
        localStorage.setItem('bringbite_user', JSON.stringify(user));
    }, [user]);

    useEffect(() => {
        localStorage.setItem('bringbite_orders', JSON.stringify(orders));
    }, [orders]);

    const addAddress = (newAddress: Omit<Address, 'id'>) => {
        setUser(prev => ({
            ...prev,
            addresses: [...prev.addresses, { ...newAddress, id: Date.now() }]
        }));
    };

    const placeOrder = (orderDetails: Omit<Order, 'id' | 'date' | 'status'>) => {
        const newOrder: Order = {
            ...orderDetails,
            id: `ORD${Math.floor(Math.random() * 90000) + 10000}`,
            date: new Date().toISOString(),
            status: 'Placed'
        };
        setOrders(prev => [newOrder, ...prev]);
        return newOrder.id;
    };

    const updateOrderStatus = (orderId: string, status: string) => {
        setOrders(prev => prev.map(order =>
            order.id === orderId ? { ...order, status } : order
        ));
    };

    // TODO: Replace with real logout - clear JWT tokens
    const logout = () => {
        const defaultUser: User = {
            name: 'Arjun Malhotra',
            email: 'arjun@example.com',
            phone: '+91 9876543210',
            addresses: [
                { id: 1, type: 'Home', address: 'Sector 45, Residency Heights, Building 4B, Room 302', isDefault: true },
                { id: 2, type: 'Work', address: 'Tech Park, Block C, 5th Floor, Studio 501', isDefault: false }
            ]
        };
        localStorage.setItem('bringbite_user', JSON.stringify(defaultUser));
        localStorage.removeItem('bringbite_orders');
        setUser(defaultUser);
        setOrders([]);
    };

    // TODO: Replace with real login - call backend API
    const login = (userData: Partial<User>) => {
        const newUser: User = {
            name: userData.name || '',
            email: userData.email || '',
            phone: userData.phone || '',
            addresses: userData.addresses || [
                { id: 1, type: 'Home', address: 'Sector 45, Residency Heights, Building 4B, Room 302', isDefault: true }
            ],
            ...userData
        };
        setUser(newUser);
    };

    return (
        <UserContext.Provider value={{
            user,
            orders,
            setUser,
            login,
            addAddress,
            placeOrder,
            updateOrderStatus,
            logout
        }}>
            {children}
        </UserContext.Provider>
    );
};
