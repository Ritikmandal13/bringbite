import { motion } from 'framer-motion';

interface MenuStat {
    label: string;
    value: number;
    color: string;
    bg: string;
}

interface MenuStatsProps {
    stats: MenuStat[];
}

const MenuStats = ({ stats }: MenuStatsProps) => {
    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {stats.map((stat, idx) => (
                <motion.div
                    key={idx}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className={`${stat.bg} rounded-2xl p-4 md:p-5 border border-slate-100 shadow-sm transition-all hover:shadow-md group`}
                >
                    <p className="text-slate-500 text-[8px] font-semibold uppercase tracking-widest mb-2 opacity-70">
                        {stat.label}
                    </p>
                    <p className={`text-2xl md:text-3xl font-semibold tracking-tight ${stat.color}`}>
                        {stat.value}
                    </p>
                </motion.div>
            ))}
        </div>
    );
};

export default MenuStats;
