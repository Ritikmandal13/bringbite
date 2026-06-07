import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    IndianRupee, ShoppingBag,
    Clock, Star,
    Settings as SettingsIcon,
    Zap, Activity, TrendingUp, AlertCircle
} from 'lucide-react';
import { motion } from 'framer-motion';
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
            dispatch(toggleRestaurantStatus());
            console.error('Failed to update store status:', error);
        }
    };

    const stats = [
        {
            label: 'Live Orders',
            value: String(activeOrders.length || dashboardData.stats.todayOrders),
            info: `${activeOrders.filter(o => o.status === 'pending').length} New Pending`,
            icon: Zap,
            trend: 'up',
            colors: { bg: 'bg-orange-50', text: 'text-orange-600', icon: 'bg-orange-100' }
        },
        {
            label: "Today's Revenue",
            value: `₹${(restaurantStats.todayRevenue || dashboardData.stats.totalRevenue).toLocaleString()}`,
            info: '+12% from yesterday',
            icon: IndianRupee,
            trend: 'up',
            colors: { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'bg-emerald-100' }
        },
        {
            label: 'Store Activity',
            value: 'High',
            info: 'Peak hours active',
            icon: Activity,
            trend: 'stable',
            colors: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'bg-blue-100' }
        },
        {
            label: 'Avg. Prep Time',
            value: '18m',
            info: '4m faster than avg',
            icon: Clock,
            trend: 'up',
            colors: { bg: 'bg-indigo-50', text: 'text-indigo-600', icon: 'bg-indigo-100' }
        }
    ];

    const recentOrders = dashboardData.recentOrders.map((o: any) => ({
        id: o.orderNumber || o.id.slice(-6).toUpperCase(),
        customer: o.customerName || 'Customer',
        items: o.items ? o.items.reduce((acc: number, item: any) => acc + item.qty, 0) : 0,
        total: o.total,
        time: new Date(o.orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: o.status.toLowerCase()
    }));

    return (
        <div className="space-y-12">
            {/* Command Header */}
            <header className="relative flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 pb-8 border-b border-slate-100">
                <div className="space-y-4">
                    <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.2em]">Partner Central</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>
                        <span className="text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-none flex items-center gap-2">
                             <TrendingUp size={14} className="text-emerald-500" />
                             Store growth +8.4%
                        </span>
                    </div>
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 tracking-tighter uppercase leading-[0.9]">
                        Operational <br />
                        <span className="text-primary tracking-[-0.05em] flex items-center gap-4 italic">
                            Intelligence
                            <span className="not-italic w-12 h-1 lg:w-20 bg-slate-900 mt-4"></span>
                        </span>
                    </h1>
                </div>

                <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                    <div className="flex-1 lg:flex-none p-2 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-2 pr-6">
                        <button
                            onClick={handleToggleStatus}
                            className={`flex items-center gap-3 px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${restaurantInfo?.isOpen
                                ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30'
                                : 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                                }`}
                        >
                            {restaurantInfo?.isOpen ? 'STORE OPEN' : 'STORE CLOSED'}
                        </button>
                        <div className="hidden sm:block">
                            <p className="text-[9px] font-black text-slate-900 uppercase tracking-widest mb-0.5">Automated Mode</p>
                            <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{restaurantInfo?.isOpen ? 'Online & Syncing' : 'Paused Operations'}</p>
                        </div>
                    </div>
                    
                    <Link to="/manage/settings" className="flex-1 lg:flex-none">
                        <Button variant="secondary" className="w-full h-16 px-10 rounded-[2rem] border-slate-200 group">
                            <SettingsIcon size={18} className="group-hover:rotate-180 transition-transform duration-500" />
                            <span className="ml-3 text-[10px] font-black uppercase tracking-[0.2em]">Config</span>
                        </Button>
                    </Link>
                </div>
            </header>

            {/* Quick Status Bar */}
            <div className="flex flex-wrap items-center gap-4">
                 {[
                      { label: 'Kitchen Hub', status: 'Optimal', icon: Activity, color: 'text-emerald-500' },
                      { label: 'Order Dispatch', status: '3 Near P-Up', icon: ShoppingBag, color: 'text-primary' },
                      { label: 'Rating Stability', status: '4.8 / 5.0', icon: Star, color: 'text-amber-500' }
                 ].map((mod, i) => (
                      <div key={i} className="flex items-center gap-3 px-6 py-4 rounded-[1.5rem] bg-white border border-slate-100 shadow-sm">
                           <mod.icon size={16} className={mod.color} />
                           <div>
                                <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">{mod.label}</p>
                                <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{mod.status}</p>
                           </div>
                      </div>
                 ))}
                 <div className="flex-1"></div>
                 <div className="flex gap-2 p-1.5 bg-slate-100 rounded-2xl">
                    {['today', 'week', 'month'].map((range) => (
                        <button
                            key={range}
                            onClick={() => setTimeRange(range)}
                            className={`px-8 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all ${timeRange === range
                                ? 'bg-white text-slate-900 shadow-md'
                                : 'text-slate-500 hover:text-slate-900'
                                }`}
                        >
                            {range}
                        </button>
                    ))}
                 </div>
            </div>

            {/* Premium Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((s, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`p-8 rounded-[2.5rem] border border-slate-100 relative overflow-hidden group hover:shadow-2xl transition-all h-full ${s.colors.bg}`}
                    >
                         <div className={`absolute top-0 right-0 w-24 h-24 ${s.colors.icon} opacity-20 rounded-bl-full translate-x-12 -translate-y-12 transition-transform group-hover:scale-150`}></div>
                         
                         <div className={`${s.colors.icon} w-12 h-12 rounded-2xl flex items-center justify-center mb-6`}>
                             <s.icon size={24} className={s.colors.text} />
                         </div>
                         
                         <h3 className="text-4xl font-black text-slate-900 tracking-tighter mb-1">{s.value}</h3>
                         <div className="flex items-center justify-between gap-4">
                             <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] leading-none shrink-0">{s.label}</p>
                             <div className="h-px bg-slate-900/5 flex-1"></div>
                             <div className={`flex items-center gap-1 text-[9px] font-black uppercase tracking-tighter px-2 py-0.5 rounded-md ${s.colors.text}`}>
                                  {s.info}
                             </div>
                         </div>
                    </motion.div>
                ))}
            </div>

            {/* Dashboard Operational Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <RecentOrders orders={recentOrders} />
                
                <div className="space-y-8 h-full">
                    <BestSellers items={dashboardData.bestSellers.map(i => ({
                         name: i.name,
                         orders: i.totalSold,
                         revenue: i.totalSold * 150,
                         trend: 'up' as const
                    }))} />
                    
                    {/* Live Support / Quick Help Card */}
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
                        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl group-hover:bg-primary/40 transition-all"></div>
                        <AlertCircle className="text-primary mb-6" size={32} />
                        <h4 className="text-xl font-bold uppercase tracking-tight mb-2">Partner Support</h4>
                        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-[0.2em] leading-relaxed mb-6">Need help with busy hour management? Our support team is live.</p>
                        <Button variant="primary" fullWidth className="h-14 rounded-2xl text-[9px] font-black uppercase tracking-[0.3em]">Launch Support Chat</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;

