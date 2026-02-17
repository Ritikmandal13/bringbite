import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    IndianRupee, TrendingUp, Calendar, Download,
    ArrowUpRight, Clock, Package, Wallet
} from 'lucide-react';
import Button from '../../components/Button';

const DeliveryEarnings = () => {
    const [timeRange, setTimeRange] = useState('week');

    const earnings = {
        today: 1240,
        week: 5090,
        month: 18450,
        total: 45230
    };

    const stats = {
        deliveries: 342,
        avgPerDelivery: 85,
        peakEarning: 2100,
        hours: 156
    };

    const historicalData = [
        { date: 'Today', day: 'Jan 12', orders: 14, earning: 1240, hours: 6.5 },
        { date: 'Yesterday', day: 'Jan 11', orders: 18, earning: 1650, hours: 8 },
        { date: 'Thursday', day: 'Jan 10', orders: 12, earning: 1100, hours: 5.5 },
        { date: 'Wednesday', day: 'Jan 09', orders: 22, earning: 2100, hours: 9 },
        { date: 'Tuesday', day: 'Jan 08', orders: 16, earning: 1480, hours: 7 },
        { date: 'Monday', day: 'Jan 07', earning: 1520, orders: 17, hours: 7.5 }
    ];

    const weeklyData = [
        { day: 'Mon', earning: 1520 },
        { day: 'Tue', earning: 1480 },
        { day: 'Wed', earning: 2100 },
        { day: 'Thu', earning: 1100 },
        { day: 'Fri', earning: 1650 },
        { day: 'Sat', earning: 1240 },
        { day: 'Sun', earning: 0 }
    ];

    const maxEarning = Math.max(...weeklyData.map(d => d.earning));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-semibold text-slate-900 mb-1">Earnings</h1>
                <p className="text-slate-500 text-sm">Track your income and performance</p>
            </div>

            {/* Time Range Selector */}
            <div className="flex gap-2 bg-white p-1.5 rounded-xl border border-slate-200">
                {['today', 'week', 'month'].map((range) => (
                    <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        className={`flex-1 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${timeRange === range
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-900'
                            }`}
                    >
                        {range}
                    </button>
                ))}
            </div>

            {/* Total Balance Card */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-3xl p-6 sm:p-8 shadow-xl text-white"
            >
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <p className="text-emerald-100 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-2">
                            {timeRange === 'today' ? "Today's Earnings" : timeRange === 'week' ? 'This Week' : 'This Month'}
                        </p>
                        <h2 className="text-4xl sm:text-5xl font-semibold">
                            ₹{timeRange === 'today' ? earnings.today : timeRange === 'week' ? earnings.week : earnings.month}
                        </h2>
                    </div>
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                        <IndianRupee size={28} className="sm:hidden" />
                        <IndianRupee size={32} className="hidden sm:block" />
                    </div>
                </div>

                <div className="flex items-center gap-2 text-emerald-100 text-xs sm:text-sm mb-6">
                    <TrendingUp size={16} />
                    <span className="font-bold">+12.5% from last {timeRange}</span>
                </div>

                <Button
                    variant="secondary"
                    fullWidth
                    className="py-3.5 sm:py-4 rounded-2xl font-bold bg-white text-emerald-600 hover:bg-emerald-50 text-sm"
                >
                    <Wallet size={18} className="inline mr-2" />
                    Withdraw to Bank
                </Button>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {[
                    { label: 'Total Deliveries', value: stats.deliveries, icon: Package, color: 'blue' },
                    { label: 'Avg per Delivery', value: `₹${stats.avgPerDelivery}`, icon: IndianRupee, color: 'emerald' },
                    { label: 'Peak Earning', value: `₹${stats.peakEarning}`, icon: TrendingUp, color: 'orange' },
                    { label: 'Hours Worked', value: `${stats.hours}h`, icon: Clock, color: 'purple' }
                ].map((stat, index) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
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

            {/* Weekly Chart */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h3 className="font-semibold text-slate-900 text-lg">Weekly Overview</h3>
                        <p className="text-slate-500 text-xs mt-0.5">Daily earnings breakdown</p>
                    </div>
                    <button className="text-primary text-xs font-bold hover:underline flex items-center gap-1">
                        <Download size={14} />
                        Export
                    </button>
                </div>

                <div className="space-y-3">
                    {weeklyData.map((data, index) => (
                        <div key={data.day} className="flex items-center gap-3">
                            <span className="text-xs font-bold text-slate-500 w-10">{data.day}</span>
                            <div className="flex-1 bg-slate-100 rounded-lg h-10 relative overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${(data.earning / maxEarning) * 100}%` }}
                                    transition={{ duration: 1, delay: 0.2 + index * 0.1 }}
                                    className="h-full bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-end pr-3"
                                >
                                    {data.earning > 0 && (
                                        <span className="text-white text-xs font-bold">₹{data.earning}</span>
                                    )}
                                </motion.div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Transaction History */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-900 text-lg">Recent History</h3>
                    <button className="text-primary text-xs font-bold hover:underline">View All →</button>
                </div>
                <div className="space-y-3">
                    {historicalData.map((data, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                                        <Calendar className="text-emerald-600" size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-900 text-sm">{data.date}</h4>
                                        <p className="text-slate-500 text-xs">{data.orders} orders • {data.hours}h</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-xl font-semibold text-emerald-600">₹{data.earning}</p>
                                    <div className="flex items-center gap-1 text-emerald-600 text-xs font-bold">
                                        <ArrowUpRight size={12} />
                                        Paid
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DeliveryEarnings;
