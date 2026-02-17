import React from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp, Star, MapPin, Clock,
    Zap, Award, ArrowUpRight, ArrowDownRight,
    BarChart3, Target, CheckCircle2
} from 'lucide-react';
import Button from '../../components/Button';

const DeliveryStats = () => {
    const performanceMetrics = [
        { label: 'Completion Rate', value: '98.5%', change: '+2.1%', trend: 'up', icon: CheckCircle2, color: 'emerald' },
        { label: 'On-Time Delivery', value: '94.2%', change: '+1.5%', trend: 'up', icon: Clock, color: 'blue' },
        { label: 'Customer Rating', value: '4.92', change: '+0.05', trend: 'up', icon: Star, color: 'amber' },
        { label: 'Acceptance Rate', value: '88.0%', change: '-3.2%', trend: 'down', icon: Zap, color: 'purple' }
    ];

    const weeklyStats = [
        { day: 'Mon', count: 12 },
        { day: 'Tue', count: 15 },
        { day: 'Wed', count: 18 },
        { day: 'Thu', count: 14 },
        { day: 'Fri', count: 22 },
        { day: 'Sat', count: 25 },
        { day: 'Sun', count: 10 }
    ];

    const maxOrders = Math.max(...weeklyStats.map(s => s.count));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-semibold text-slate-900 mb-1">Performance Stats</h1>
                <p className="text-slate-500 text-sm">Analyze your efficiency and growth</p>
            </div>

            {/* Performance Level */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-900 rounded-[2rem] sm:rounded-3xl p-5 sm:p-6 text-white relative overflow-hidden"
            >
                <div className="relative z-10 flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-2 text-primary mb-2">
                            <Award size={18} sm={20} />
                            <span className="text-[10px] font-bold uppercase tracking-widest">Elite Partner Status</span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-semibold mb-1">Gold Tier</h2>
                        <p className="text-slate-400 text-xs sm:text-sm">Top 5% riders in Gurugram</p>
                    </div>
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/10">
                        <TrendingUp size={28} className="text-primary sm:hidden" />
                        <TrendingUp size={32} className="text-primary hidden sm:block" />
                    </div>
                </div>
                {/* Progress to next tier */}
                <div className="mt-6 sm:mt-8 space-y-2 relative z-10">
                    <div className="flex justify-between text-[10px] sm:text-xs font-bold uppercase tracking-widest">
                        <span className="text-slate-400">Progress to Platinum</span>
                        <span className="text-white">850 / 1000 Pts</span>
                    </div>
                    <div className="h-1.5 sm:h-2 bg-white/10 rounded-full overflow-hidden">
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '85%' }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            className="h-full bg-primary"
                        />
                    </div>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 blur-[100px] rounded-full -mr-32 -mt-32" />
            </motion.div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {performanceMetrics.map((metric, idx) => (
                    <motion.div
                        key={metric.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`w-8 h-8 sm:w-10 sm:h-10 bg-${metric.color}-100 rounded-xl flex items-center justify-center`}>
                                <metric.icon className={`text-${metric.color}-600`} size={18} />
                            </div>
                            <div className={`flex items-center gap-0.5 text-[10px] sm:text-xs font-bold ${metric.trend === 'up' ? 'text-emerald-600' : 'text-rose-500'}`}>
                                {metric.trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                                {metric.change}
                            </div>
                        </div>
                        <p className="text-slate-500 text-[8px] sm:text-[10px] font-bold uppercase tracking-widest mb-1">{metric.label}</p>
                        <p className="text-xl sm:text-2xl font-semibold text-slate-900">{metric.value}</p>
                    </motion.div>
                ))}
            </div>

            {/* Orders Chart */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="font-semibold text-slate-900 text-lg">Orders Completed</h3>
                        <p className="text-slate-500 text-xs mt-0.5">Last 7 days performance</p>
                    </div>
                    <div className="px-3 py-1.5 bg-slate-100 rounded-lg text-[10px] font-bold uppercase tracking-wider text-slate-600">
                        Total: 105
                    </div>
                </div>

                <div className="flex items-end justify-between h-48 gap-2 px-2">
                    {weeklyStats.map((stat, idx) => (
                        <div key={stat.day} className="flex-1 flex flex-col items-center gap-3">
                            <div className="relative group w-full flex justify-center">
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${(stat.count / maxOrders) * 100}%` }}
                                    transition={{ duration: 1, delay: 0.5 + idx * 0.1 }}
                                    className={`w-full max-w-[32px] rounded-t-xl transition-all ${idx === 5 ? 'bg-primary' : 'bg-slate-200 group-hover:bg-slate-300'
                                        }`}
                                />
                                {/* Tooltip */}
                                <div className="absolute -top-8 bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                                    {stat.count}
                                </div>
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase">{stat.day}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Achievement/Milestone */}
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl p-6 text-white">
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/10">
                        <Target size={28} />
                    </div>
                    <div>
                        <h4 className="font-semibold text-lg mb-1">Monthly Goal</h4>
                        <p className="text-sm opacity-90 text-blue-100">You're 15 deliveries away from a ₹2,000 bonus!</p>
                    </div>
                </div>
                <Button
                    variant="secondary"
                    fullWidth
                    className="mt-6 py-3 rounded-xl bg-white text-blue-600 font-bold hover:bg-blue-50"
                >
                    View Goals
                </Button>
            </div>
        </div>
    );
};

export default DeliveryStats;
