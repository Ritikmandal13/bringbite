export interface MenuItem {
    id: string | number;
    name: string;
    price: number;
    originalPrice?: number;
    description: string;
    image: string;
    isVeg: boolean;
    isBestseller?: boolean;
    customizable?: boolean;
    category?: string;
    instructions?: string;
    qty?: number;
    restaurantId?: string | number;
}

export interface Restaurant {
    id: number;
    name: string;
    logo: string;
    bgColor: string;
    rating: number;
    reviews: string;
    deliveryTime: string;
    time: string;
    minOrder: string;
    price: string;
    cuisines?: string[];
    priceLabel: string;
    featuredMeal: string;
    bannerImage: string;
}

export interface Category {
    id: string | number;
    name: string;
    image: string;
    restaurants: string | number;
    bgColor: string;
}

export interface Deal {
    id: number;
    restaurantId: string;
    title: string;
    image: string;
    category: string;
    discount: number;
    rating: number;
    deliveryTime: string;
}

export interface Address {
    id: number | string;
    type: string;
    address: string;
    area?: string;
    deliveryInstructions?: string;
    isDefault?: boolean;
}

export interface User {
    name: string;
    email: string;
    phone?: string;
    addresses: Address[];
    orders?: Order[];
}

export interface OrderItem {
    id: number;
    name: string;
    qty: number;
    price: number;
}

export interface Order {
    id: string;
    date: string;
    restaurant: string;
    restaurantId?: string;
    items: OrderItem[];
    total: number;
    status: string;
    paymentMethod?: string;
    address?: string;
    deliveryInstructions?: string;
}
