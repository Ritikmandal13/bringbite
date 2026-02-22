import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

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
        <div className="bg-white rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
            <div className="p-10 md:p-12 border-b border-slate-50 bg-slate-50/20">
                <h3 className="font-semibold text-slate-900 text-2xl tracking-tighter uppercase">Best Sellers</h3>
                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-[0.3em] mt-1.5 opacity-60">Top performers</p>
            </div>
            <div className="p-10 md:p-12 space-y-10 flex-1">
                {items.map((item, index) => (
                    <motion.div
                        key={item.name}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 * index }}
                        className="flex items-center gap-6 group cursor-pointer"
                    >
                        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center font-semibold text-slate-400 text-xs border border-slate-100 group-hover:bg-primary group-hover:text-white group-hover:border-primary group-hover:rotate-12 transition-all duration-300">
                            0{index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-slate-900 text-[13px] sm:text-sm uppercase tracking-tighter truncate group-hover:text-primary transition-colors">{item.name}</h4>
                            <p className="text-slate-400 text-[9px] font-semibold uppercase tracking-widest">{item.orders} orders this week</p>
                        </div>
                        <div className="text-right">
                            <p className="font-semibold text-slate-900 text-lg tracking-tighter">₹{item.revenue}</p>
                            <div className={`text-[10px] font-semibold flex items-center gap-1 sm:justify-end ${item.trend === 'up' ? 'text-emerald-600' : 'text-red-600'}`}>
                                {item.trend === 'up' ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
            <div className="p-8 mt-auto border-t border-slate-50 text-center">
                <button className="text-[11px] font-semibold text-primary uppercase tracking-[0.3em] hover:tracking-[0.4em] transition-all">View All Sales →</button>
            </div>
        </div>
    );
};

export default BestSellers;
