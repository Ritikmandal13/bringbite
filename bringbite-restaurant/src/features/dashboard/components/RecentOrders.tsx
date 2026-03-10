import { motion } from 'framer-motion';
import Button from '../../../shared/Button';

interface Order {
    id: string;
    customer: string;
    items: number;
    total: number;
    time: string;
    status: string;
}

interface RecentOrdersProps {
    orders: Order[];
}

const RecentOrders = ({ orders }: RecentOrdersProps) => {
    const getStatusConfig = (status: string) => {
        const configs: Record<string, { label: string; color: string; dot: string }> = {
            pending: { label: 'New Order', color: 'bg-rose-100 text-rose-700', dot: 'bg-rose-500' },
            accepted: { label: 'Accepted', color: 'bg-blue-100 text-blue-700', dot: 'bg-blue-500' },
            preparing: { label: 'Preparing', color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
            ready: { label: 'Ready', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
            picked_up: { label: 'Picked Up', color: 'bg-indigo-100 text-indigo-700', dot: 'bg-indigo-500' },
            delivered: { label: 'Delivered', color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' }
        };
        return configs[status] || configs.preparing;
    };

    return (
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="p-10 md:p-12 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
                <div>
                    <h3 className="font-semibold text-slate-900 text-2xl tracking-tighter uppercase">Recent Orders</h3>
                    <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-[0.3em] mt-1.5 opacity-60">Live feed • real-time updates</p>
                </div>
                <Button variant="ghost" className="text-[10px] font-semibold uppercase tracking-widest hover:text-primary hover:bg-primary/5 px-6 py-3 rounded-xl transition-all">View All →</Button>
            </div>
            <div className="divide-y divide-slate-50 flex-1">
                {orders.map((order, idx) => {
                    const statusConfig = getStatusConfig(order.status);
                    return (
                        <motion.div
                            key={order.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 * idx }}
                            className="p-10 md:p-12 hover:bg-slate-50/50 transition-all cursor-pointer group"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8">
                                <div className="flex items-center gap-8">
                                    <div className="w-16 h-16 bg-slate-900 text-white rounded-[1.5rem] flex items-center justify-center font-semibold text-[11px] tracking-widest shadow-xl group-hover:bg-primary group-hover:rotate-6 transition-all duration-500 shrink-0">
                                        #{order.id.slice(-3)}
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-900 text-xl uppercase tracking-tighter mb-1.5 group-hover:text-primary transition-colors">
                                            {order.customer}
                                        </h4>
                                        <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-[0.3em] opacity-60">
                                            {order.items} items • {order.time}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between sm:justify-end gap-10 pt-6 sm:pt-0 border-t sm:border-t-0 border-slate-50">
                                    <p className="font-semibold text-slate-900 text-3xl tracking-tighter">₹{order.total}</p>
                                    <div className={`px-5 py-2.5 rounded-2xl text-[10px] font-semibold uppercase tracking-widest ${statusConfig.color} flex items-center gap-2.5 ring-1 ring-inset ring-current/10 shadow-sm`}>
                                        <span className={`w-2 h-2 rounded-full ${statusConfig.dot} animate-pulse shadow-[0_0_8px_currentColor]`}></span>
                                        {statusConfig.label}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

export default RecentOrders;
