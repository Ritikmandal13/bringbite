export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  restaurant: string;
  date: string;
  total: number;
  items: number;
  status: 'Delivered' | 'Cancelled' | 'Active';
  image: string | null;
  itemDetails: OrderItem[];
  billing: {
    subtotal: number;
    delivery: number;
    taxes: number;
    total: number;
  };
}

export const mockOrders: Order[] = [
  {
    id: 'OR-88542',
    restaurant: "Haldiram's",
    date: '12 Mar 2026',
    total: 549,
    items: 3,
    status: 'Delivered',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&q=80',
    itemDetails: [
      { name: 'Dal Makhani', quantity: 1, price: 180 },
      { name: 'Butter Naan', quantity: 2, price: 80 },
      { name: 'Raita', quantity: 1, price: 49 }
    ],
    billing: { subtotal: 309, delivery: 40, taxes: 200, total: 549 }
  },
  {
    id: 'OR-88531',
    restaurant: 'Wow! Momo',
    date: '10 Mar 2026',
    total: 220,
    items: 1,
    status: 'Delivered',
    image: null,
    itemDetails: [
      { name: 'Chicken Pan Fried Momo', quantity: 1, price: 160 }
    ],
    billing: { subtotal: 160, delivery: 30, taxes: 30, total: 220 }
  },
  {
    id: 'OR-88499',
    restaurant: 'Paradise Biryani',
    date: '05 Mar 2026',
    total: 890,
    items: 4,
    status: 'Cancelled',
    image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&q=80',
    itemDetails: [
      { name: 'Chicken Biryani', quantity: 2, price: 320 },
      { name: 'Tandoori Roti', quantity: 4, price: 60 },
      { name: 'Coke', quantity: 2, price: 60 }
    ],
    billing: { subtotal: 760, delivery: 50, taxes: 80, total: 890 }
  },
  {
    id: 'OR-88498',
    restaurant: 'KFC',
    date: '02 Mar 2026',
    total: 450,
    items: 2,
    status: 'Active',
    image: 'https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?w=800&q=80',
    itemDetails: [
      { name: 'Zinger Burger', quantity: 1, price: 190 },
      { name: 'Popcorn Chicken', quantity: 1, price: 180 }
    ],
    billing: { subtotal: 370, delivery: 40, taxes: 40, total: 450 }
  }
];
