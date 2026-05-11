import { motion } from 'framer-motion';
import { ChefHat, Check, Package, X } from 'lucide-react';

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
        const configs: Record<string, { label: string; color: string; dot: string; icon: any }> = {
            pending: { label: 'New Order', color: 'bg-rose-50 text-rose-600', dot: 'bg-rose-500', icon: BellIcon },
            accepted: { label: 'Accepted', color: 'bg-blue-50 text-blue-600', dot: 'bg-blue-500', icon: ChefHat },
            preparing: { label: 'Preparing', color: 'bg-orange-50 text-orange-600', dot: 'bg-orange-500', icon: ChefHat },
            ready: { label: 'Ready', color: 'bg-emerald-50 text-emerald-600', dot: 'bg-emerald-500', icon: Package },
            picked_up: { label: 'Picked Up', color: 'bg-indigo-50 text-indigo-600', dot: 'bg-indigo-500', icon: Package },
            delivered: { label: 'Delivered', color: 'bg-slate-100 text-slate-500', dot: 'bg-slate-400', icon: Check }
        };
        return configs[status] || configs.preparing;
    };

    return (
        <div className="lg:col-span-2 bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                <div>
                    <h3 className="font-black text-slate-900 text-xl tracking-tight uppercase">Incoming stream</h3>
                    <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.4em] mt-1 opacity-50 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        Real-time order throughput
                    </p>
                </div>
                <button className="text-[9px] font-black uppercase tracking-[0.2em] text-primary hover:bg-primary/5 px-6 py-3 rounded-xl transition-all border border-primary/10">Full View →</button>
            </div>
            <div className="divide-y divide-slate-50 flex-1">
                {orders.length === 0 ? (
                    <div className="p-20 text-center">
                         <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">No active orders in current stream</p>
                    </div>
                ) : orders.map((order, idx) => {
                    const statusConfig = getStatusConfig(order.status);
                    return (
                        <motion.div
                            key={order.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.1 * idx }}
                            className="p-8 hover:bg-slate-50/50 transition-all group"
                        >
                            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                                <div className="flex items-center gap-6">
                                    <div className="w-14 h-14 bg-slate-900 text-white rounded-[1.2rem] flex items-center justify-center font-black text-[10px] tracking-widest shadow-xl group-hover:bg-primary group-hover:rotate-3 transition-all duration-500 shrink-0 border-4 border-white">
                                        #{order.id}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-3 mb-1">
                                            <h4 className="font-black text-slate-900 text-lg uppercase tracking-tight group-hover:text-primary transition-colors">
                                                {order.customer}
                                            </h4>
                                            <div className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${statusConfig.color} flex items-center gap-2 ring-1 ring-inset ring-current/10`}>
                                                {statusConfig.label}
                                            </div>
                                        </div>
                                        <p className="text-slate-400 text-[9px] font-bold uppercase tracking-[0.2em]">
                                            {order.items} ITEMS • RECEIVED AT {order.time}
                                        </p>
                                    </div>
                                </div>
                                
                                <div className="flex items-center justify-between xl:justify-end gap-8 pt-4 xl:pt-0 border-t xl:border-t-0 border-slate-50">
                                    <p className="font-black text-slate-900 text-2xl tracking-tighter shrink-0">₹{order.total}</p>
                                    
                                    <div className="flex gap-2">
                                        {order.status === 'pending' && (
                                            <>
                                                <button className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all">
                                                    <X size={16} />
                                                </button>
                                                <button className="h-10 px-6 rounded-xl bg-primary text-white text-[9px] font-black uppercase tracking-widest hover:shadow-lg hover:shadow-primary/20 transition-all">
                                                    ACCEPT
                                                </button>
                                            </>
                                        )}
                                        {order.status === 'preparing' && (
                                            <button className="h-10 px-6 rounded-xl bg-emerald-500 text-white text-[9px] font-black uppercase tracking-widest hover:shadow-lg hover:shadow-emerald-500/20 transition-all flex items-center gap-2">
                                                <Package size={14} /> MARK READY
                                            </button>
                                        )}
                                        {['ready', 'delivered', 'accepted'].includes(order.status) && (
                                             <button className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center border border-slate-100 hover:bg-slate-900 hover:text-white transition-all">
                                                  <Check size={16} />
                                             </button>
                                        )}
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

const BellIcon = ({ size, className }: any) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
    </svg>
);

export default RecentOrders;

