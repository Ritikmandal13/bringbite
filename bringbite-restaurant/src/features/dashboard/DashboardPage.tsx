import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
    IndianRupee, ShoppingBag,
    Clock, Star,
    Settings as SettingsIcon
} from 'lucide-react';
import Button from '../../shared/Button';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { toggleRestaurantStatus } from '../../store/slices/restaurantSlice';
import StatsCards from './components/StatsCards';
import RecentOrders from './components/RecentOrders';
import BestSellers from './components/BestSellers';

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
            trend: 'up' as const,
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
            trend: 'up' as const,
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
            trend: 'up' as const,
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
            trend: 'stable' as const,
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
        { name: 'Cheese Burger', orders: 24, revenue: 5760, trend: 'up' as const },
        { name: 'Margherita Pizza', orders: 18, revenue: 8100, trend: 'up' as const },
        { name: 'Chicken Tikka', orders: 15, revenue: 4500, trend: 'down' as const },
        { name: 'Garlic Bread', orders: 12, revenue: 1440, trend: 'up' as const }
    ];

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
            <StatsCards stats={stats} />

            {/* Recent Orders & Best Sellers */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <RecentOrders orders={recentOrders} />
                <BestSellers items={topItems} />
            </div>
        </div>
    );
};

export default Dashboard;
