import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp, Star, Clock,
    Zap, Award, ArrowUpRight, ArrowDownRight,
    BarChart3, CheckCircle2, Package, IndianRupee
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchStats } from '../../store/slices/riderSlice';

// Tier color config
const TIER_CONFIG: Record<string, { bg: string; text: string; badge: string; glow: string }> = {
    Bronze:   { bg: 'from-amber-700 to-amber-800',   text: 'text-amber-300',   badge: 'bg-amber-600',   glow: 'bg-amber-600/10' },
    Silver:   { bg: 'from-slate-500 to-slate-700',   text: 'text-slate-300',   badge: 'bg-slate-500',   glow: 'bg-slate-400/10' },
    Gold:     { bg: 'from-yellow-500 to-amber-600',  text: 'text-yellow-200',  badge: 'bg-yellow-500',  glow: 'bg-yellow-400/10' },
    Platinum: { bg: 'from-cyan-500 to-indigo-600',   text: 'text-cyan-200',    badge: 'bg-cyan-500',    glow: 'bg-cyan-400/10'   },
};

const DeliveryStats = () => {
    const dispatch = useAppDispatch();
    const { performanceStats, statsLoading } = useAppSelector(s => s.rider);

    useEffect(() => {
        dispatch(fetchStats());
    }, [dispatch]);

    // ─── Loading State ────────────────────────────────────────────────────────
    if (statsLoading || !performanceStats) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 mb-1">Performance Stats</h1>
                    <p className="text-slate-500 text-sm">Analyze your efficiency and growth</p>
                </div>
                <div className="flex flex-col items-center justify-center py-24 gap-4">
                    <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                    <p className="text-slate-400 text-sm font-medium">Loading your stats...</p>
                </div>
            </div>
        );
    }

    const { overview, performance, tier, chart } = performanceStats;
    const tierStyle = TIER_CONFIG[tier.current] || TIER_CONFIG['Bronze'];

    // ─── Metrics cards data ───────────────────────────────────────────────────
    const metrics = [
        {
            label: 'Completion Rate',
            value: `${performance.completionRate}%`,
            sub: `${performance.deliveredCount} delivered`,
            trend: performance.completionRate >= 95 ? 'up' : 'down',
            icon: CheckCircle2,
            color: 'emerald',
        },
        {
            label: 'Total Deliveries',
            value: overview.totalDeliveries,
            sub: `${performance.weekDeliveries} this week`,
            trend: 'up',
            icon: Package,
            color: 'blue',
        },
        {
            label: 'Avg per Delivery',
            value: `₹${overview.avgPerDelivery}`,
            sub: `₹${Math.round(overview.totalEarnings).toLocaleString('en-IN')} total`,
            trend: 'up',
            icon: IndianRupee,
            color: 'orange',
        },
        {
            label: 'Customer Rating',
            value: overview.rating > 0 ? overview.rating.toFixed(2) : 'N/A',
            sub: `${overview.totalRatings} ratings`,
            trend: overview.rating >= 4.5 ? 'up' : 'down',
            icon: Star,
            color: 'amber',
        },
    ];

    const maxCount = Math.max(...chart.last7Days.map((d: any) => d.count), 1);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-semibold text-slate-900 mb-1">Performance Stats</h1>
                <p className="text-slate-500 text-sm">Analyze your efficiency and growth</p>
            </div>

            {/* ─── Tier / Level Card ──────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`bg-gradient-to-br ${tierStyle.bg} rounded-[2rem] p-6 text-white relative overflow-hidden shadow-xl`}
            >
                <div className="relative z-10">
                    <div className="flex items-start justify-between mb-6">
                        <div>
                            <div className={`flex items-center gap-2 ${tierStyle.text} mb-2`}>
                                <Award size={16} />
                                <span className="text-[10px] font-bold uppercase tracking-widest">Elite Partner Status</span>
                            </div>
                            <h2 className="text-3xl font-bold mb-1">{tier.current} Tier</h2>
                            <p className="text-white/70 text-sm">
                                {tier.current === 'Platinum'
                                    ? 'You have reached the highest tier!'
                                    : `${tier.target - overview.totalDeliveries} more deliveries to ${tier.next}`
                                }
                            </p>
                        </div>
                        <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20">
                            <TrendingUp size={28} className="text-white" />
                        </div>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-2">
                        <div className="flex justify-between text-[11px] font-bold uppercase tracking-wider text-white/70">
                            <span>Progress to {tier.next}</span>
                            <span>{overview.totalDeliveries} / {tier.target} deliveries</span>
                        </div>
                        <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${Math.min(tier.progress, 100)}%` }}
                                transition={{ duration: 1.2, ease: 'easeOut' }}
                                className="h-full bg-white rounded-full"
                            />
                        </div>
                    </div>

                    {/* Quick stats row */}
                    <div className="grid grid-cols-3 gap-4 mt-6 pt-4 border-t border-white/20">
                        <div className="text-center">
                            <p className="text-white/60 text-[10px] uppercase tracking-wider mb-0.5">This Week</p>
                            <p className="text-white font-black text-lg">{performance.weekDeliveries}</p>
                        </div>
                        <div className="text-center">
                            <p className="text-white/60 text-[10px] uppercase tracking-wider mb-0.5">Completion</p>
                            <p className="text-white font-black text-lg">{performance.completionRate}%</p>
                        </div>
                        <div className="text-center">
                            <p className="text-white/60 text-[10px] uppercase tracking-wider mb-0.5">Rating</p>
                            <p className="text-white font-black text-lg flex items-center justify-center gap-0.5">
                                <Star size={14} fill="white" />
                                {overview.rating > 0 ? overview.rating.toFixed(1) : '—'}
                            </p>
                        </div>
                    </div>
                </div>
                <div className={`absolute top-0 right-0 w-64 h-64 ${tierStyle.glow} blur-[80px] rounded-full -mr-20 -mt-20`} />
            </motion.div>

            {/* ─── Metrics Grid ──────────────────────────────────────────────── */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {metrics.map((metric, idx) => (
                    <motion.div
                        key={metric.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.08 }}
                        className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm"
                    >
                        <div className="flex justify-between items-start mb-3">
                            <div className={`w-9 h-9 bg-${metric.color}-100 rounded-xl flex items-center justify-center`}>
                                <metric.icon className={`text-${metric.color}-600`} size={18} />
                            </div>
                            <div className={`flex items-center gap-0.5 text-[10px] font-bold ${metric.trend === 'up' ? 'text-emerald-600' : 'text-rose-500'}`}>
                                {metric.trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                            </div>
                        </div>
                        <p className="text-slate-500 text-[8px] sm:text-[10px] font-bold uppercase tracking-widest mb-0.5">{metric.label}</p>
                        <p className="text-xl sm:text-2xl font-semibold text-slate-900">{metric.value}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{metric.sub}</p>
                    </motion.div>
                ))}
            </div>

            {/* ─── Last 7 Days Orders Chart (real data) ─────────────────────── */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="font-semibold text-slate-900 text-lg">Orders Completed</h3>
                        <p className="text-slate-500 text-xs mt-0.5">Last 7 days performance</p>
                    </div>
                    <div className="px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-700">
                        <BarChart3 size={12} className="inline mr-1" />
                        Total: {chart.weekTotal}
                    </div>
                </div>

                {chart.weekTotal === 0 ? (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <Package className="text-slate-200 mb-3" size={40} />
                        <p className="text-sm font-bold text-slate-400">No deliveries in the last 7 days</p>
                    </div>
                ) : (
                    <div className="flex items-end justify-between h-44 gap-2 px-1">
                        {chart.last7Days.map((stat: any, idx: number) => {
                            const heightPct = maxCount > 0 ? (stat.count / maxCount) * 100 : 0;
                            const isToday = stat.day === 'Today';
                            return (
                                <div key={stat.day} className="flex-1 flex flex-col items-center gap-2">
                                    <div className="relative group w-full flex justify-center" style={{ height: '140px', alignItems: 'flex-end', display: 'flex' }}>
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${Math.max(heightPct, stat.count > 0 ? 6 : 0)}%` }}
                                            transition={{ duration: 0.9, delay: 0.2 + idx * 0.08, ease: 'easeOut' }}
                                            className={`w-full max-w-[36px] rounded-t-xl transition-all ${
                                                isToday ? 'bg-primary shadow-lg shadow-orange-200' : 'bg-slate-200 group-hover:bg-slate-300'
                                            }`}
                                        />
                                        {/* Tooltip */}
                                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                            {stat.count} orders
                                        </div>
                                    </div>
                                    <span className={`text-[9px] sm:text-[10px] font-bold uppercase ${isToday ? 'text-primary' : 'text-slate-400'}`}>
                                        {stat.day}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ─── Member Since ──────────────────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 text-white"
            >
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center border border-white/10">
                        <Zap size={26} className="text-primary" />
                    </div>
                    <div className="flex-1">
                        <p className="text-slate-400 text-xs uppercase tracking-widest mb-1">Partner Since</p>
                        <h4 className="font-bold text-lg">
                            {new Date(overview.memberSince).toLocaleDateString('en-IN', {
                                day: 'numeric', month: 'long', year: 'numeric'
                            })}
                        </h4>
                    </div>
                    <div className="text-right">
                        <p className="text-slate-400 text-xs uppercase tracking-widest mb-1">All Time</p>
                        <p className="text-xl font-black text-emerald-400">
                            ₹{Math.round(overview.totalEarnings).toLocaleString('en-IN')}
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default DeliveryStats;
