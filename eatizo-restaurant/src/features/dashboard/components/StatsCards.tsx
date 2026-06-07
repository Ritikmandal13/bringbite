import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StatCard {
    label: string;
    value: string;
    sub?: string;
    change: string;
    trend: 'up' | 'down' | 'stable';
    icon: React.ComponentType<{ size?: number; className?: string }>;
    color: string;
    bg: string;
    bgColor: string;
    textColor: string;
}

interface StatsCardsProps {
    stats: StatCard[];
}

const StatsCards = ({ stats }: StatsCardsProps) => {
    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {stats.map((stat, i) => (
                <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1, duration: 0.6 }}
                    whileHover={{ y: -8, transition: { duration: 0.2 } }}
                    className="group bg-white p-6 md:p-10 rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-all relative overflow-hidden"
                >
                    {/* Decorative Background Glow */}
                    <div className={`absolute -right-8 -top-8 w-24 h-24 rounded-full blur-3xl opacity-0 group-hover:opacity-20 transition-opacity ${stat.label === 'Net Sales' ? 'bg-primary' : 'bg-emerald-500'}`} />

                    <div className="flex items-center justify-between mb-8 md:mb-10 relative z-10">
                        <div className={`w-14 h-14 md:w-16 md:h-16 ${stat.bg} rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center relative shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-all duration-300`}>
                            <stat.icon className={`${stat.textColor}`} size={28} />
                            {stat.label === 'Live Orders' && (
                                <span className="absolute -top-1 -right-1 flex h-4 w-4">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-4 w-4 bg-primary text-[8px] font-semibold text-white items-center justify-center">!</span>
                                </span>
                            )}
                        </div>
                        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-semibold uppercase tracking-tighter ${stat.trend === 'up' ? 'bg-emerald-50 text-emerald-600' : stat.trend === 'down' ? 'bg-rose-50 text-rose-600' : 'bg-slate-50 text-slate-400'
                            }`}>
                            {stat.trend === 'up' && <TrendingUp size={14} />}
                            {stat.trend === 'down' && <TrendingDown size={14} />}
                            {stat.change}
                        </div>
                    </div>
                    <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-[0.2em] mb-2 relative z-10 opacity-70 group-hover:text-primary transition-colors">{stat.label}</p>
                    <p className="text-3xl md:text-5xl font-semibold text-slate-900 tracking-tighter relative z-10">{stat.value}</p>

                    <div className="flex items-center justify-between mt-6 md:mt-8 pt-4 border-t border-slate-50 relative z-10">
                        <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{stat.sub || 'Past 24 hours'}</p>
                        <span className="text-[8px] font-semibold text-primary uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 transition-opacity">Full Report →</span>
                    </div>
                </motion.div>
            ))}
        </div>
    );
};

export default StatsCards;
