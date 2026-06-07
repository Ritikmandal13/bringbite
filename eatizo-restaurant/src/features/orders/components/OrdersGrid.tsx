import { AnimatePresence } from 'framer-motion';
import { Package } from 'lucide-react';
import OrderCard from './OrderCard';

interface Order {
    id: string;
    status: string;
    time: string;
    orderTime: string;
    total: number;
    paymentMethod: string;
    customer: {
        name: string;
        phone: string;
        address: string;
    };
    items: Array<{
        name: string;
        qty: number;
        price: number;
    }>;
}

interface OrdersGridProps {
    orders: Order[];
    onStatusChange: (orderId: string, newStatus: string) => void;
}

const OrdersGrid = ({ orders, onStatusChange }: OrdersGridProps) => {
    if (orders.length === 0) {
        return (
            <div className="bg-white rounded-[3rem] p-16 text-center border border-slate-100 shadow-sm">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <Package className="text-slate-300" size={32} />
                </div>
                <h3 className="text-2xl font-semibold text-slate-900 uppercase tracking-tight mb-2">
                    No active orders
                </h3>
                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest max-w-xs mx-auto">
                    New orders will appear here as they are placed by customers.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 md:gap-10">
            <AnimatePresence mode="popLayout">
                {orders.map((order, idx) => (
                    <OrderCard
                        key={order.id}
                        order={order}
                        index={idx}
                        onStatusChange={onStatusChange}
                    />
                ))}
            </AnimatePresence>
        </div>
    );
};

export default OrdersGrid;
