import { motion } from 'framer-motion';
import { Calendar, ArrowUpRight } from 'lucide-react';

interface SummaryStat {
    label: string;
    value: string;
    change: string;
    trend: 'up' | 'neutral';
}

interface EarningsSummaryProps {
    stats: SummaryStat[];
}

const EarningsSummary = ({ stats }: EarningsSummaryProps) => {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
                <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
                >
                    <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-[0.2em] mb-1 group-hover:text-primary transition-colors">
                        {stat.label}
                    </p>
                    <h3 className="text-3xl font-semibold text-slate-900 mb-2 tracking-tight">
                        {stat.value}
                    </h3>
                    <div className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-tight ${
                        stat.trend === 'up' ? 'text-emerald-600' : 'text-slate-500'
                    }`}>
                        {stat.trend === 'up' ? <ArrowUpRight size={14} /> : <Calendar size={14} />}
                        {stat.change}
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default EarningsSummary;
