import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    IndianRupee, TrendingUp, Calendar,
    ArrowUpRight, Package, Star, CheckCircle2, Clock, Wallet
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchSummary, fetchEarningsHistory, fetchPayoutBalance, fetchPayoutHistory, requestPayout, cancelPayout } from '../../store/slices/riderSlice';
import PayoutRequestModal from './components/PayoutRequestModal';
import PayoutHistoryTable from './components/PayoutHistoryTable';
import CashManagementCard from './components/CashManagementCard';
import Button from '../../shared/Button';

// ─── Helper: Last 7 days labels ───────────────────────────────────────────────
const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        days.push({
            label: i === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short' }),
            date: d.toISOString().split('T')[0], // YYYY-MM-DD
        });
    }
    return days;
};

const DeliveryEarnings = () => {
    const dispatch = useAppDispatch();
    const { earnings, stats, earningsHistory, earningsLoading, payouts } = useAppSelector(s => s.rider);
    const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('week');
    const [showPayoutModal, setShowPayoutModal] = useState(false);
    const [showCashDeposit, setShowCashDeposit] = useState(false);

    // Mock cash data - in real app, fetch from API
    const cashData = {
        cashInHand: 3500,
        todayCashCollected: 1200,
        cashLimit: 5000,
    };

    const handleCashDeposit = () => {
        alert('Cash deposit feature will be implemented soon. Visit nearest BringBite hub to deposit cash.');
    };

    useEffect(() => {
        dispatch(fetchSummary());
        dispatch(fetchEarningsHistory());
        dispatch(fetchPayoutBalance());
        dispatch(fetchPayoutHistory());
    }, [dispatch]);

    const handleRequestPayout = async (amount: number) => {
        await dispatch(requestPayout(amount)).unwrap();
        dispatch(fetchPayoutBalance());
        dispatch(fetchPayoutHistory());
    };

    const handleCancelPayout = async (payoutId: string) => {
        if (confirm('Are you sure you want to cancel this payout request?')) {
            await dispatch(cancelPayout(payoutId)).unwrap();
            dispatch(fetchPayoutBalance());
            dispatch(fetchPayoutHistory());
        }
    };

    // ─── Weekly chart data from earningsHistory ────────────────────────────
    const last7Days = getLast7Days();

    const weeklyData = last7Days.map(({ label, date }) => {
        const dayEarnings = earningsHistory
            .filter((e: any) => {
                const eDate = new Date(e.createdAt).toISOString().split('T')[0];
                return eDate === date;
            })
            .reduce((sum: number, e: any) => sum + (e.totalAmount || 0), 0);
        return { day: label, earning: dayEarnings };
    });

    const maxEarning = Math.max(...weeklyData.map(d => d.earning), 1);

    // ─── Avg per delivery ─────────────────────────────────────────────────
    const avgPerDelivery = stats.totalDeliveries > 0
        ? Math.round(stats.totalEarnings / stats.totalDeliveries)
        : 0;

    // ─── Summary card amount based on tab ─────────────────────────────────
    const summaryAmount =
        timeRange === 'today' ? earnings.today :
        timeRange === 'week' ? earnings.week :
        earnings.month;

    const summaryDeliveries =
        timeRange === 'today' ? earnings.todayDeliveries :
        timeRange === 'week' ? earnings.weekDeliveries :
        earnings.monthDeliveries;

    // ─── Status badge helper ───────────────────────────────────────────────
    const statusColor = (status: string) => {
        if (status === 'SETTLED') return 'bg-emerald-100 text-emerald-700';
        if (status === 'PROCESSING') return 'bg-blue-100 text-blue-700';
        if (status === 'FAILED') return 'bg-red-100 text-red-700';
        return 'bg-amber-100 text-amber-700'; // PENDING
    };

    return (
        <div className="space-y-6">
            {/* Payout Request Modal */}
            <PayoutRequestModal
                isOpen={showPayoutModal}
                onClose={() => setShowPayoutModal(false)}
                availableBalance={payouts.availableBalance}
                onSubmit={handleRequestPayout}
            />

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-slate-900 mb-1">Earnings</h1>
                    <p className="text-slate-500 text-sm">Track your income and performance</p>
                </div>
                <Button
                    variant="primary"
                    onClick={() => setShowPayoutModal(true)}
                    className="flex items-center gap-2"
                >
                    <Wallet size={18} />
                    Request Payout
                </Button>
            </div>

            {/* Time Range Selector */}
            <div className="flex gap-2 bg-white p-1.5 rounded-xl border border-slate-200">
                {(['today', 'week', 'month'] as const).map((range) => (
                    <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        className={`flex-1 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                            timeRange === range
                                ? 'bg-slate-900 text-white shadow-sm'
                                : 'text-slate-400 hover:text-slate-900'
                        }`}
                    >
                        {range}
                    </button>
                ))}
            </div>

            {/* ─── Total Balance Card ─────────────────────────────────────── */}
            <motion.div
                key={timeRange}
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-3xl p-6 sm:p-8 shadow-xl shadow-emerald-200 text-white"
            >
                <div className="flex items-start justify-between mb-4">
                    <div>
                        <p className="text-emerald-100 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-2">
                            {timeRange === 'today' ? "Today's Earnings" : timeRange === 'week' ? 'This Week' : 'This Month'}
                        </p>
                        <h2 className="text-4xl sm:text-5xl font-semibold">
                            ₹{summaryAmount.toLocaleString('en-IN')}
                        </h2>
                        <p className="text-emerald-100 text-sm mt-2">
                            {summaryDeliveries} {summaryDeliveries === 1 ? 'delivery' : 'deliveries'}
                        </p>
                    </div>
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                        <IndianRupee size={28} className="sm:hidden" />
                        <IndianRupee size={32} className="hidden sm:block" />
                    </div>
                </div>

                <div className="h-px bg-white/20 mb-4" />

                <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                        <p className="text-emerald-100 text-[10px] uppercase tracking-wider mb-1">All Time</p>
                        <p className="text-white font-black text-base">₹{stats.totalEarnings.toLocaleString('en-IN')}</p>
                    </div>
                    <div>
                        <p className="text-emerald-100 text-[10px] uppercase tracking-wider mb-1">Deliveries</p>
                        <p className="text-white font-black text-base">{stats.totalDeliveries}</p>
                    </div>
                    <div>
                        <p className="text-emerald-100 text-[10px] uppercase tracking-wider mb-1">Rating</p>
                        <p className="text-white font-black text-base flex items-center justify-center gap-1">
                            <Star size={12} fill="white" /> {stats.rating > 0 ? stats.rating.toFixed(1) : 'N/A'}
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* ─── Stats Grid ──────────────────────────────────────────────── */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {[
                    { label: 'Total Deliveries', value: stats.totalDeliveries, icon: Package, color: 'blue' },
                    { label: 'Avg per Delivery', value: `₹${avgPerDelivery}`, icon: IndianRupee, color: 'emerald' },
                    { label: 'All Time Earned', value: `₹${stats.totalEarnings.toLocaleString('en-IN')}`, icon: TrendingUp, color: 'orange' },
                    { label: 'Ride Rating', value: stats.rating > 0 ? `${stats.rating.toFixed(1)} ★` : 'N/A', icon: Star, color: 'purple' }
                ].map((stat, index) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.08 }}
                        className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-sm"
                    >
                        <div className={`w-8 h-8 sm:w-10 sm:h-10 bg-${stat.color}-100 rounded-xl flex items-center justify-center mb-3`}>
                            <stat.icon className={`text-${stat.color}-600`} size={18} />
                        </div>
                        <p className="text-slate-500 text-[8px] sm:text-[10px] font-bold uppercase tracking-widest mb-1">{stat.label}</p>
                        <p className="text-xl sm:text-2xl font-semibold text-slate-900">{stat.value}</p>
                    </motion.div>
                ))}
            </div>

            {/* ─── Cash Management Card ─────────────────────────────────────── */}
            <CashManagementCard
                cashInHand={cashData.cashInHand}
                todayCashCollected={cashData.todayCashCollected}
                cashLimit={cashData.cashLimit}
                onDeposit={handleCashDeposit}
            />

            {/* ─── Weekly Chart (real data) ─────────────────────────────────── */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="font-semibold text-slate-900 text-lg">Last 7 Days</h3>
                        <p className="text-slate-500 text-xs mt-0.5">Daily earnings breakdown</p>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-slate-400">Peak Day</p>
                        <p className="text-sm font-black text-emerald-600">
                            ₹{Math.max(...weeklyData.map(d => d.earning)).toLocaleString('en-IN')}
                        </p>
                    </div>
                </div>

                <div className="space-y-3">
                    {weeklyData.map((data, index) => (
                        <div key={data.day} className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-500 w-12 shrink-0">{data.day}</span>
                            <div className="flex-1 bg-slate-100 rounded-lg h-9 relative overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(data.earning / maxEarning) * 100}%` }}
                                    transition={{ duration: 0.8, delay: 0.1 + index * 0.08, ease: 'easeOut' }}
                                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-end pr-3 min-w-0"
                                >
                                    {data.earning > 0 && (
                                        <span className="text-white text-xs font-bold whitespace-nowrap">
                                            ₹{data.earning.toLocaleString('en-IN')}
                                        </span>
                                    )}
                                </motion.div>
                                {data.earning === 0 && (
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-medium">₹0</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* ─── Transaction History (real data) ─────────────────────────── */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900 text-lg">Transaction History</h3>
                    <span className="text-xs text-slate-400 font-medium">{earningsHistory.length} records</span>
                </div>

                {earningsLoading ? (
                    <div className="flex justify-center py-10">
                        <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                    </div>
                ) : earningsHistory.length > 0 ? (
                    <div className="space-y-3">
                        <AnimatePresence>
                            {earningsHistory.map((item: any, index: number) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.04 }}
                                    className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-11 h-11 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                                                <CheckCircle2 className="text-emerald-600" size={20} />
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="font-semibold text-slate-900 text-sm truncate">
                                                    {item.order?.restaurant?.businessName || 'Delivery'}
                                                </h4>
                                                <p className="text-slate-500 text-xs truncate">
                                                    {item.order?.customerName || '—'}
                                                    {item.order?.deliveryAddress ? ` · ${item.order.deliveryAddress}` : ''}
                                                </p>
                                                <p className="text-slate-400 text-xs mt-0.5 flex items-center gap-1">
                                                    <Clock size={10} />
                                                    {new Date(item.createdAt).toLocaleString('en-IN', {
                                                        day: 'numeric', month: 'short', year: 'numeric',
                                                        hour: '2-digit', minute: '2-digit'
                                                    })}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0 ml-2">
                                            <p className="text-lg font-black text-emerald-600 flex items-center justify-end gap-0.5">
                                                <ArrowUpRight size={14} />
                                                ₹{item.totalAmount}
                                            </p>
                                            {item.bonusAmount > 0 && (
                                                <p className="text-xs text-amber-600 font-bold">+₹{item.bonusAmount} bonus</p>
                                            )}
                                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full mt-1 inline-block ${statusColor(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                ) : (
                    <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Calendar className="text-slate-300" size={32} />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-900 mb-2">No transactions yet</h3>
                        <p className="text-slate-500 text-sm">Complete deliveries to see your earnings here</p>
                    </div>
                )}
            </div>

            {/* ─── Payout History ─────────────────────────────────────────── */}
            <div>
                <PayoutHistoryTable
                    payouts={payouts.history}
                    isLoading={payouts.isLoading}
                    onCancel={handleCancelPayout}
                />
            </div>
        </div>
    );
};

export default DeliveryEarnings;
