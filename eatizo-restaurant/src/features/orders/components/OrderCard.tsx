import { motion } from 'framer-motion';
import { Phone, Package, FileText, Timer, CheckCircle2 } from 'lucide-react';
import Button from '../../../shared/Button';

interface Order {
    id: string;
    orderNumber?: string;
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

interface OrderCardProps {
    order: Order;
    index: number;
    onStatusChange: (orderId: string, newStatus: string) => void;
}

const OrderCard = ({ order, index, onStatusChange }: OrderCardProps) => {
    const getStatusConfig = (status: string) => {
        const configs: Record<string, { label: string; color: string }> = {
            pending: { label: 'New Order', color: 'bg-orange-100 text-orange-700' },
            preparing: { label: 'In Kitchen', color: 'bg-blue-100 text-blue-700' },
            ready: { label: 'Ready', color: 'bg-emerald-100 text-emerald-700' },
            completed: { label: 'Completed', color: 'bg-slate-100 text-slate-600' }
        };
        return configs[status] || configs.pending;
    };

    const statusConfig = getStatusConfig(order.status);

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.95, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ y: -8 }}
            className="bg-white rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all group flex flex-col h-full"
        >
            {/* Order Header */}
            <div className="p-6 md:p-8 border-b border-slate-100 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-slate-50 to-transparent rounded-bl-[100%]"></div>

                {/* Top Row: Order ID, Status, Price */}
                <div className="flex items-start justify-between gap-4 relative z-10 mb-4">
                    <div className="flex items-center gap-3 flex-wrap">
                        <h3 className="font-semibold text-slate-900 text-xl md:text-2xl tracking-tight uppercase">
                            #{order.orderNumber || order.id}
                        </h3>
                        <span className={`px-3 py-1.5 rounded-xl text-[9px] font-semibold uppercase tracking-widest ${statusConfig.color}`}>
                            {statusConfig.label}
                        </span>
                    </div>
                    <div className="text-right shrink-0">
                        <p className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight">
                            ₹{order.total}
                        </p>
                        <p className="text-slate-400 text-[9px] font-semibold uppercase tracking-widest mt-1">
                            {order.paymentMethod}
                        </p>
                    </div>
                </div>

                {/* Time Info */}
                <div className="flex items-center gap-4 text-slate-500 text-[10px] font-semibold uppercase tracking-widest">
                    <span className="flex items-center gap-2">
                        <Timer size={12} className="text-primary" />
                        {order.time}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                    <span className="text-slate-400">{order.orderTime}</span>
                </div>
            </div>

            {/* Customer Info */}
            <div className="px-6 md:px-8 py-4 bg-slate-50/50 border-b border-slate-100 flex items-center gap-4">
                <div className="w-10 h-10 bg-slate-900 text-white rounded-xl flex items-center justify-center font-semibold text-sm shadow-md group-hover:bg-primary transition-colors shrink-0">
                    {order.customer.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-slate-900 text-sm uppercase tracking-tight">
                        {order.customer.name}
                    </h4>
                    <p className="text-slate-500 text-[10px] font-medium truncate">
                        {order.customer.address}
                    </p>
                </div>
                <button className="w-9 h-9 bg-white text-primary rounded-lg flex items-center justify-center border border-slate-200 hover:bg-primary hover:text-white hover:border-primary transition-all shadow-sm">
                    <Phone size={16} />
                </button>
            </div>

            {/* Order Items */}
            <div className="p-6 md:p-8 flex-1">
                <div className="space-y-3">
                    {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-center">
                            <span className="text-[11px] font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-3">
                                <span className="w-7 h-7 flex items-center justify-center bg-slate-100 text-slate-900 rounded-lg font-semibold text-xs">
                                    {item.qty}
                                </span>
                                {item.name}
                            </span>
                            <span className="text-slate-900 font-semibold text-sm">
                                ₹{item.price}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Actions */}
            {order.status === 'completed' && (
                <div className="p-8 md:p-10 pt-0 shrink-0">
                    <Button
                        variant="secondary"
                        fullWidth
                        className="h-14 rounded-2xl font-semibold text-[9px] uppercase tracking-widest border-slate-100 flex items-center justify-center gap-2"
                    >
                        <FileText size={16} />
                        View Digital Invoice
                    </Button>
                </div>
            )}

            {order.status !== 'completed' && (
                <div className="p-8 md:p-10 pt-0 shrink-0 flex flex-col sm:flex-row gap-3">
                    {order.status === 'pending' && (
                        <>
                            <Button
                                variant="secondary"
                                className="flex-1 h-14 rounded-2xl font-semibold text-[9px] uppercase tracking-widest border-slate-100 text-rose-500 hover:bg-rose-50 hover:border-rose-100"
                                onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                                    e?.stopPropagation();
                                    onStatusChange(order.id, 'cancelled');
                                }}
                            >
                                Reject
                            </Button>
                            <Button
                                variant="primary"
                                className="flex-[2] h-14 rounded-2xl font-semibold text-[9px] uppercase tracking-widest shadow-lg shadow-primary/20"
                                onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                                    e?.stopPropagation();
                                    onStatusChange(order.id, 'preparing');
                                }}
                            >
                                Accept Order
                            </Button>
                        </>
                    )}
                    {order.status === 'preparing' && (
                        <Button
                            variant="primary"
                            fullWidth
                            className="h-16 rounded-2xl font-semibold text-[10px] uppercase tracking-widest shadow-xl shadow-emerald-500/20 bg-emerald-600 hover:bg-emerald-700 border-none flex items-center justify-center gap-3"
                            onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                                e?.stopPropagation();
                                onStatusChange(order.id, 'ready');
                            }}
                        >
                            <Package size={20} />
                            Mark as Ready
                        </Button>
                    )}
                    {order.status === 'ready' && (
                        <Button
                            variant="secondary"
                            fullWidth
                            className="h-16 rounded-2xl font-semibold text-[10px] uppercase tracking-widest border-slate-100 shadow-sm flex items-center justify-center gap-3"
                            onClick={(e?: React.MouseEvent<HTMLButtonElement>) => {
                                e?.stopPropagation();
                                onStatusChange(order.id, 'completed');
                            }}
                        >
                            <CheckCircle2 size={20} />
                            Confirm Handover
                        </Button>
                    )}
                </div>
            )}
        </motion.div>
    );
};

export default OrderCard;
