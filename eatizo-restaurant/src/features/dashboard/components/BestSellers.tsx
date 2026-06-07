import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Award } from 'lucide-react';

interface TopItem {
    name: string;
    orders: number;
    revenue: number;
    trend: 'up' | 'down';
}

interface BestSellersProps {
    items: TopItem[];
}

const BestSellers = ({ items }: BestSellersProps) => {
    return (
        <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="p-10 border-b border-slate-50 bg-slate-50/30 flex items-center justify-between">
                <div>
                    <h3 className="font-black text-slate-900 text-xl tracking-tight uppercase leading-none">Yield Analysis</h3>
                    <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.4em] mt-1.5 opacity-50">High-volume inventory</p>
                </div>
                <Award className="text-amber-500" size={24} />
            </div>
            <div className="p-10 space-y-8 flex-1">
                {items.length === 0 ? (
                    <div className="py-10 text-center opacity-30">
                        <p className="text-[10px] font-black uppercase tracking-widest">No data processed</p>
                    </div>
                ) : items.map((item, index) => (
                    <motion.div
                        key={item.name}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * index }}
                        className="flex items-center gap-6 group cursor-pointer"
                    >
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center font-black text-slate-900 text-xs border border-slate-100 group-hover:bg-slate-900 group-hover:text-white group-hover:border-slate-900 group-hover:-rotate-6 transition-all duration-300 shadow-sm">
                            {(index + 1).toString().padStart(2, '0')}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-black text-slate-900 text-[11px] uppercase tracking-[0.05em] truncate group-hover:text-primary transition-colors mb-0.5">{item.name}</h4>
                            <div className="w-full bg-slate-50 h-1 rounded-full overflow-hidden mt-2">
                                <motion.div 
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.max(30, 100 - (index * 15))}%` }}
                                    className="h-full bg-primary"
                                />
                            </div>
                            <p className="text-slate-400 text-[8px] font-black uppercase tracking-widest mt-2">Utilization: {item.orders} units</p>
                        </div>
                        <div className="text-right">
                            <p className="font-black text-slate-900 text-sm tracking-tighter">₹{item.revenue}</p>
                            <div className={`text-[9px] font-black flex items-center gap-1 sm:justify-end mt-1 ${item.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
                                {item.trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                                {item.trend === 'up' ? '+12%' : '-4%'}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
            <div className="p-8 mt-auto border-t border-slate-50">
                <button className="w-full py-4 text-[9px] font-black text-slate-500 bg-slate-50 rounded-2xl uppercase tracking-[0.3em] hover:bg-slate-900 hover:text-white transition-all border border-slate-100">
                    Full Inventory Report
                </button>
            </div>
        </div>
    );
};

export default BestSellers;

