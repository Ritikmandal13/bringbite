import { useState, useEffect } from 'react';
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
import api from '../../services/api';

const Dashboard = () => {
    const { restaurant } = useAppSelector(state => state.auth);
    const { info: restaurantInfo, stats: restaurantStats } = useAppSelector(state => state.restaurant);
    const { activeOrders } = useAppSelector(state => state.orders);
    const dispatch = useAppDispatch();
    const [timeRange, setTimeRange] = useState('today');

    const [dashboardData, setDashboardData] = useState({
        stats: { totalOrders: 0, todayOrders: 0, totalRevenue: 0, activeMenuItems: 0 },
        recentOrders: [],
        bestSellers: []
    });

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [statsRes, recentRes, bestRes] = await Promise.all([
                    api.get(`/restaurant/dashboard/stats?range=${timeRange}`),
                    api.get('/restaurant/dashboard/recent-orders'),
                    api.get('/restaurant/dashboard/best-sellers')
                ]);
                
                setDashboardData({
                    stats: statsRes.data.data,
                    recentOrders: recentRes.data.data,
                    bestSellers: bestRes.data.data
                });
            } catch (error) {
                console.error('Error fetching dashboard data:', error);
            }
        };

        fetchDashboardData();
    }, [timeRange]);

    const handleToggleStatus = async () => {
        dispatch(toggleRestaurantStatus());
        try {
            await api.put('/restaurant/settings/status', {
                isOpen: !restaurantInfo?.isOpen
            });
        } catch (error) {
            // Revert on failure
            dispatch(toggleRestaurantStatus());
            console.error('Failed to update store status:', error);
        }
    };

    // Stats aligned with Backend DB
    const stats = [
        {
            label: 'Live Orders',
            value: String(activeOrders.length || dashboardData.stats.todayOrders),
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
            value: `₹${(restaurantStats.todayRevenue || dashboardData.stats.totalRevenue).toLocaleString()}`,
            change: '+2.4%',
            trend: 'up' as const,
            icon: IndianRupee,
            color: 'emerald',
            bg: 'bg-emerald-50',
            bgColor: 'bg-emerald-50',
            textColor: 'text-emerald-600'
        },
        {
            label: 'Total Orders',
            value: String(dashboardData.stats.totalOrders),
            change: 'All Time',
            trend: 'up' as const,
            icon: Clock,
            color: 'blue',
            bg: 'bg-blue-50',
            bgColor: 'bg-blue-50',
            textColor: 'text-blue-600'
        },
        {
            label: 'Active Menu Items',
            value: String(dashboardData.stats.activeMenuItems),
            change: 'Live',
            trend: 'stable' as const,
            icon: Star,
            color: 'amber',
            bg: 'bg-amber-50',
            bgColor: 'bg-amber-50',
            textColor: 'text-amber-600'
        }
    ];

    const recentOrders = dashboardData.recentOrders.length > 0 ? dashboardData.recentOrders.map((o: any) => ({
        id: o.orderNumber || o.id.slice(-6),
        customer: o.customerName || 'Walk-in',
        items: o.items ? o.items.reduce((acc: number, item: any) => acc + item.qty, 0) : 0,
        total: o.total,
        time: new Date(o.orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: o.status.toLowerCase()
    })) : [
        // Fallback or empty state styling
    ];

    const topItems = dashboardData.bestSellers.length > 0 ? dashboardData.bestSellers.map((item: any) => ({
        name: item.name,
        orders: item.totalSold,
        revenue: item.totalSold * 150, // Approximation for revenue scale
        trend: 'up' as const
    })) : [
        // Fallback or empty state styling
    ];

    return (
        <div className="space-y-6 md:space-y-10">
            {/* Header */}
            <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-8">
                <div className="space-y-3">
                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-slate-900 tracking-tight uppercase leading-tight">
                        Welcome back, <br className="sm:hidden" />
                        <span className="text-primary">
                            {(restaurant?.ownerName?.toLowerCase().startsWith('the ') ? restaurant.ownerName.split(' ')[1] : restaurant?.ownerName?.split(' ')[0]) || 'Chef'}.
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
