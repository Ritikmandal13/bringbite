import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    TrendingUp, TrendingDown, IndianRupee, ShoppingBag,
    Clock, Star,
    Settings as SettingsIcon
} from 'lucide-react';
import Button from '../shared/Button';
import { useAppSelector, useAppDispatch } from '../store/hooks';
import { toggleRestaurantStatus } from '../store/slices/restaurantSlice';

const Dashboard = () => {
    const { user } = useAppSelector(state => state.auth);
    const { info: restaurantInfo, stats: restaurantStats } = useAppSelector(state => state.restaurant);
    const { activeOrders } = useAppSelector(state => state.orders);
    const dispatch = useAppDispatch();
    const [timeRange, setTimeRange] = useState('today');

    const handleToggleStatus = () => {
        dispatch(toggleRestaurantStatus());
    };

    // Stats from Redux
    const stats = [
        {
            label: 'Live Orders',
            value: String(restaurantStats.activeOrders),
            sub: `${activeOrders.filter(o => o.status === 'pending').length} New / ${activeOrders.filter(o => o.status === 'preparing').length} Prep`,
            change: '+3',
            trend: 'up',
            icon: ShoppingBag,
            color: 'primary',
            bg: 'bg-primary/5',
            bgColor: 'bg-primary/5',
            textColor: 'text-primary'
        },
        {
            label: "Today's Revenue",
            value: `₹${restaurantStats.todayRevenue.toLocaleString()}`,
            change: '+8.4%',
            trend: 'up',
            icon: IndianRupee,
            color: 'emerald',
            bg: 'bg-emerald-50',
            bgColor: 'bg-emerald-50',
            textColor: 'text-emerald-600'
        },
        {
            label: 'Avg Prep Time',
            value: '18 min',
            change: '-2m',
            trend: 'up',
            icon: Clock,
            color: 'blue',
            bg: 'bg-blue-50',
            bgColor: 'bg-blue-50',
            textColor: 'text-blue-600'
        },
        {
            label: 'Avg Rating',
            value: '4.8',
            change: 'Stable',
            trend: 'stable',
            icon: Star,
            color: 'amber',
            bg: 'bg-amber-50',
            bgColor: 'bg-amber-50',
            textColor: 'text-amber-600'
        }
    ];

    const recentOrders = [
        { id: 'ORD1023', customer: 'Rohan S.', items: 2, total: 450, time: '5 min ago', status: 'preparing' },
        { id: 'ORD1024', customer: 'Priya M.', items: 3, total: 890, time: '12 min ago', status: 'ready' },
        { id: 'ORD1025', customer: 'Amit K.', items: 1, total: 320, time: '18 min ago', status: 'ready' },
        { id: 'ORD1026', customer: 'Sneha R.', items: 4, total: 1240, time: '25 min ago', status: 'delivered' }
    ];

    const topItems = [
        { name: 'Cheese Burger', orders: 24, revenue: 5760, trend: 'up' },
        { name: 'Margherita Pizza', orders: 18, revenue: 8100, trend: 'up' },
        { name: 'Chicken Tikka', orders: 15, revenue: 4500, trend: 'down' },
        { name: 'Garlic Bread', orders: 12, revenue: 1440, trend: 'up' }
    ];

    const getStatusConfig = (status: string) => {
        const configs: Record<string, { label: string; color: string; dot: string }> = {
            preparing: { label: 'Preparing', color: 'bg-orange-100 text-orange-700', dot: 'bg-orange-500' },
            ready: { label: 'Ready', color: 'bg-emerald-100 text-emerald-700', dot: 'bg-emerald-500' },
            delivered: { label: 'Delivered', color: 'bg-slate-100 text-slate-600', dot: 'bg-slate-400' }
        };
        return configs[status] || configs.preparing;
    };

    return (
        <div className="space-y-6 md:space-y-10">
            {/* Header */}
            <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                <div className="space-y-3">
                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-slate-900 tracking-tight uppercase leading-tight">
                        Welcome back, <br className="sm:hidden" />
                        <span className="text-primary">
                            {(user?.name?.toLowerCase().startsWith('the ') ? user.name.split(' ')[1] : user?.name?.split(' ')[0]) || 'Chef'}.
                        </span>
                    </h1>
                    <p className="text-slate-500 text-[10px] md:text-xs font-semibold uppercase tracking-widest border-l-2 border-primary pl-4">Monitor your store's performance and analytics</p>
                </div>
                <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                    <button
                        onClick={handleToggleStatus}
                        className={`flex-1 lg:flex-none flex items-center justify-center gap-3 px-8 py-5 rounded-3xl font-semibold text-[10px] uppercase tracking-widest border transition-all shadow-sm ${restaurantInfo?.isOpen
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                            : 'bg-rose-50 text-rose-700 border-rose-100 grayscale-[0.5]'
                            }`}
                    >
                        <span className={`w-2.5 h-2.5 rounded-full transition-all ${restaurantInfo?.isOpen ? 'bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-rose-500'
                            }`}></span>
                        {restaurantInfo?.isOpen ? 'LIVE & ACCEPTING' : 'OFFLINE / BUSY'}
                    </button>
                    <Link to="/restaurant/settings" className="flex-1 lg:flex-none">
                        <Button variant="secondary" className="w-full h-14 md:h-16 px-10 text-[10px] font-semibold uppercase tracking-widest rounded-2xl border-slate-100 shadow-sm group">
                            <SettingsIcon size={18} className="group-hover:rotate-90 transition-transform" />
                            <span className="ml-3">MANAGE OPERATIONS</span>
                        </Button>
                    </Link>
                </div>
            </header>

            {/* Time Range Selector */}
            <div className="flex gap-2 bg-white p-2 rounded-2xl border border-slate-100 w-full sm:w-fit shadow-sm overflow-x-auto no-scrollbar scroll-smooth">
                {['today', 'week', 'month'].map((range) => (
                    <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        className={`flex-1 sm:flex-none px-10 py-3.5 rounded-xl text-[10px] font-semibold uppercase tracking-widest transition-all ${timeRange === range
                            ? 'bg-slate-900 text-white shadow-xl shadow-slate-200'
                            : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                            }`}
                    >
                        {range}
                    </button>
                ))}
            </div>

            {/* Dashboard Stats */}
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

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Orders */}
                <div className="lg:col-span-2 bg-white rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-10 md:p-12 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
                        <div>
                            <h3 className="font-semibold text-slate-900 text-2xl tracking-tighter uppercase">Recent Orders</h3>
                            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-[0.3em] mt-1.5 opacity-60">Live feed • real-time updates</p>
                        </div>
                        <Button variant="ghost" className="text-[10px] font-semibold uppercase tracking-widest hover:text-primary hover:bg-primary/5 px-6 py-3 rounded-xl transition-all">View All →</Button>
                    </div>
                    <div className="divide-y divide-slate-50 flex-1">
                        {recentOrders.map((order, idx) => {
                            const statusConfig = getStatusConfig(order.status);
                            return (
                                <motion.div
                                    key={order.id}
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: 0.1 * idx }}
                                    className="p-10 md:p-12 hover:bg-slate-50/50 transition-all cursor-pointer group"
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-8">
                                        <div className="flex items-center gap-8">
                                            <div className="w-16 h-16 bg-slate-900 text-white rounded-[1.5rem] flex items-center justify-center font-semibold text-[11px] tracking-widest shadow-xl group-hover:bg-primary group-hover:rotate-6 transition-all duration-500 shrink-0">
                                                #{order.id.slice(-3)}
                                            </div>
                                            <div>
                                                <h4 className="font-semibold text-slate-900 text-xl uppercase tracking-tighter mb-1.5 group-hover:text-primary transition-colors">
                                                    {order.customer}
                                                </h4>
                                                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-[0.3em] opacity-60">
                                                    {order.items} items • {order.time}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between sm:justify-end gap-10 pt-6 sm:pt-0 border-t sm:border-t-0 border-slate-50">
                                            <p className="font-semibold text-slate-900 text-3xl tracking-tighter">₹{order.total}</p>
                                            <div className={`px-5 py-2.5 rounded-2xl text-[10px] font-semibold uppercase tracking-widest ${statusConfig.color} flex items-center gap-2.5 ring-1 ring-inset ring-current/10 shadow-sm`}>
                                                <span className={`w-2 h-2 rounded-full ${statusConfig.dot} animate-pulse shadow-[0_0_8px_currentColor]`}></span>
                                                {statusConfig.label}
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>

                {/* Top Selling Items */}
                <div className="bg-white rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                    <div className="p-10 md:p-12 border-b border-slate-50 bg-slate-50/20">
                        <h3 className="font-semibold text-slate-900 text-2xl tracking-tighter uppercase">Best Sellers</h3>
                        <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-[0.3em] mt-1.5 opacity-60">Top performers</p>
                    </div>
                    <div className="p-10 md:p-12 space-y-10 flex-1">
                        {topItems.map((item, index) => (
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
            </div>
        </div>
    );
};

export default Dashboard;
