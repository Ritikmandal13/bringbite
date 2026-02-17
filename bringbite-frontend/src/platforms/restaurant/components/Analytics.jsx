import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    TrendingUp, IndianRupee, ShoppingBag, Users,
    Calendar, Download, ArrowUp, ArrowDown
} from 'lucide-react';
import Button from '../../../components/Button';

const Analytics = () => {
    const [timeRange, setTimeRange] = useState('week');

    const stats = [
        { label: 'Total Revenue', value: '₹1,24,500', change: '+12.5%', trend: 'up', icon: IndianRupee },
        { label: 'Total Orders', value: '342', change: '+8.2%', trend: 'up', icon: ShoppingBag },
        { label: 'New Customers', value: '89', change: '+15.3%', trend: 'up', icon: Users },
        { label: 'Avg Order Value', value: '₹364', change: '-2.1%', trend: 'down', icon: TrendingUp }
    ];

    const topItems = [
        { name: 'Cheese Burger', orders: 124, revenue: 22320, percentage: 18 },
        { name: 'Margherita Pizza', orders: 98, revenue: 44100, percentage: 35 },
        { name: 'Chicken Biryani', orders: 76, revenue: 22800, percentage: 18 },
        { name: 'Paneer Tikka', orders: 44, revenue: 14080, percentage: 11 }
    ];

    const revenueData = [
        { day: 'Mon', revenue: 12500 },
        { day: 'Tue', revenue: 15800 },
        { day: 'Wed', revenue: 18200 },
        { day: 'Thu', revenue: 16500 },
        { day: 'Fri', revenue: 21000 },
        { day: 'Sat', revenue: 24500 },
        { day: 'Sun', revenue: 16000 }
    ];

    const maxRevenue = Math.max(...revenueData.map(d => d.revenue));

    return (
        <div className="space-y-6 md:space-y-8">
            {/* Header */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                <div className="space-y-1">
                    <h1 className="text-3xl md:text-5xl font-semibold text-slate-900 tracking-tight">Analytics</h1>
                    <p className="text-slate-500 text-xs md:text-sm font-semibold uppercase tracking-widest">Performance Insights</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                    <div className="flex flex-1 sm:flex-none gap-1 bg-white p-1 rounded-2xl border border-slate-100 shadow-sm overflow-hidden min-w-[200px]">
                        {['week', 'month', 'year'].map((range) => (
                            <button
                                key={range}
                                onClick={() => setTimeRange(range)}
                                className={`flex-1 px-4 py-2.5 rounded-xl text-[10px] font-semibold uppercase tracking-widest transition-all ${timeRange === range
                                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-200'
                                    : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                                    }`}
                            >
                                {range}
                            </button>
                        ))}
                    </div>
                    <Button variant="secondary" className="flex-1 sm:flex-none h-12 px-6 rounded-2xl border-slate-100 shadow-sm group">
                        <Download size={18} className="group-hover:scale-110 transition-transform" />
                        <span className="ml-2 font-semibold text-[10px] uppercase tracking-widest">Export</span>
                    </Button>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {stats.map((stat, index) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="bg-white rounded-3xl p-5 md:p-6 border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
                    >
                        <div className="flex items-start justify-between mb-4">
                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-50 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <stat.icon className="text-slate-600" size={20} />
                            </div>
                            <div className={`flex items-center gap-1 text-[10px] font-semibold uppercase tracking-tighter ${stat.trend === 'up' ? 'text-emerald-600' : 'text-red-600'
                                }`}>
                                {stat.trend === 'up' ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                                {stat.change}
                            </div>
                        </div>
                        <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-[0.2em] mb-1">{stat.label}</p>
                        <p className="text-xl md:text-3xl font-semibold text-slate-900 tracking-tight">{stat.value}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                {/* Revenue Chart */}
                <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-6 md:p-10">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
                        <div>
                            <h3 className="font-semibold text-slate-900 text-xl uppercase tracking-tight">Revenue Overview</h3>
                            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mt-1">Weekly performance tracking</p>
                        </div>
                        <div className="sm:text-right bg-slate-50 px-6 py-4 rounded-3xl border border-slate-100 w-full sm:w-auto">
                            <p className="text-3xl font-semibold text-slate-900 tracking-tight">₹1,24,500</p>
                            <p className="text-emerald-600 text-[10px] font-semibold uppercase tracking-widest flex items-center gap-1 sm:justify-end mt-1">
                                <ArrowUp size={12} />
                                +12.5% vs last week
                            </p>
                        </div>
                    </div>

                    {/* Simple Bar Chart */}
                    <div className="space-y-5">
                        {revenueData.map((data) => (
                            <div key={data.day} className="flex items-center gap-4 group">
                                <span className="text-[10px] font-semibold text-slate-400 w-10 uppercase tracking-widest">{data.day}</span>
                                <div className="flex-1 bg-slate-50 rounded-2xl h-10 relative overflow-hidden ring-1 ring-slate-100">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${(data.revenue / maxRevenue) * 100}%` }}
                                        transition={{ duration: 1, delay: 0.2 }}
                                        className="h-full bg-gradient-to-r from-primary to-orange-400 rounded-2xl flex items-center justify-end pr-4"
                                    >
                                        <span className="text-white text-[10px] font-semibold uppercase tracking-widest">₹{data.revenue.toLocaleString()}</span>
                                    </motion.div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Top Selling Items */}
                <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm p-6 md:p-10">
                    <h3 className="font-semibold text-slate-900 text-xl uppercase tracking-tight mb-8">Top Performance</h3>
                    <div className="space-y-8">
                        {topItems.map((item, index) => (
                            <div key={item.name} className="group">
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 bg-slate-50 rounded-2xl flex items-center justify-center font-semibold text-slate-400 text-xs border border-slate-100 group-hover:bg-primary group-hover:text-white group-hover:border-primary transition-all">
                                            {index + 1}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-900 text-xs uppercase tracking-tight">{item.name}</h4>
                                            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest">{item.orders} orders</p>
                                        </div>
                                    </div>
                                    <p className="font-semibold text-slate-900 text-xs">₹{item.revenue.toLocaleString()}</p>
                                </div>
                                <div className="w-full bg-slate-50 rounded-full h-2.5 overflow-hidden ring-1 ring-slate-100">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${item.percentage}%` }}
                                        transition={{ duration: 1, delay: 0.3 + index * 0.1 }}
                                        className="h-full bg-primary rounded-full shadow-[0_0_10px_rgba(255,107,0,0.3)]"
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Additional Insights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h3 className="font-semibold text-slate-900 mb-4">Peak Hours</h3>
                    <div className="space-y-3">
                        {[
                            { time: '12:00 PM - 2:00 PM', orders: 89, percentage: 90 },
                            { time: '7:00 PM - 9:00 PM', orders: 124, percentage: 100 },
                            { time: '9:00 PM - 11:00 PM', orders: 67, percentage: 70 }
                        ].map((slot) => (
                            <div key={slot.time}>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-slate-600 font-medium">{slot.time}</span>
                                    <span className="text-slate-900 font-semibold">{slot.orders} orders</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div
                                        className="h-full bg-emerald-500 rounded-full"
                                        style={{ width: `${slot.percentage}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h3 className="font-semibold text-slate-900 mb-4">Customer Ratings</h3>
                    <div className="text-center mb-6">
                        <p className="text-5xl font-semibold text-slate-900 mb-2">4.8</p>
                        <div className="flex justify-center gap-1 mb-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <span key={star} className="text-amber-400 text-xl">★</span>
                            ))}
                        </div>
                        <p className="text-slate-500 text-sm font-medium">Based on 1,234 reviews</p>
                    </div>
                    <div className="space-y-2">
                        {[5, 4, 3, 2, 1].map((rating) => (
                            <div key={rating} className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-slate-600 w-8">{rating}★</span>
                                <div className="flex-1 bg-slate-100 rounded-full h-2">
                                    <div
                                        className="h-full bg-amber-400 rounded-full"
                                        style={{ width: `${rating === 5 ? 75 : rating === 4 ? 15 : rating === 3 ? 7 : rating === 2 ? 2 : 1}%` }}
                                    />
                                </div>
                                <span className="text-xs font-semibold text-slate-500 w-10 text-right">
                                    {rating === 5 ? '75%' : rating === 4 ? '15%' : rating === 3 ? '7%' : rating === 2 ? '2%' : '1%'}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                    <h3 className="font-semibold text-slate-900 mb-4">Order Sources</h3>
                    <div className="space-y-4">
                        {[
                            { source: 'Mobile App', orders: 234, percentage: 68, color: 'bg-primary' },
                            { source: 'Website', orders: 89, percentage: 26, color: 'bg-emerald-500' },
                            { source: 'Phone', orders: 19, percentage: 6, color: 'bg-amber-500' }
                        ].map((source) => (
                            <div key={source.source}>
                                <div className="flex justify-between text-sm mb-2">
                                    <span className="text-slate-600 font-medium">{source.source}</span>
                                    <span className="text-slate-900 font-semibold">{source.percentage}%</span>
                                </div>
                                <div className="w-full bg-slate-100 rounded-full h-2">
                                    <div
                                        className={`h-full ${source.color} rounded-full`}
                                        style={{ width: `${source.percentage}%` }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
