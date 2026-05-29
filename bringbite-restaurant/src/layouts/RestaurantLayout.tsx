import { useState, useEffect } from 'react';
import Navbar from '../shared/Navbar';
import Button from '../shared/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom';
import {
    LayoutDashboard, ShoppingBag, Utensils, Settings as SettingsIcon,
    BarChart3, HelpCircle, X, Wallet, LogOut, Bell,
    Clock, Smartphone
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/slices/authSlice';
import api from '../services/api';

// Components
import DashboardPage from '../features/dashboard/DashboardPage';
import MenuPage from '../features/menu/MenuPage';
import OrdersPage from '../features/orders/OrdersPage';
import AnalyticsPage from '../features/analytics/AnalyticsPage';
import SettingsPage from '../features/settings/SettingsPage';
import EarningsPage from '../features/earnings/EarningsPage';

const RestaurantLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { restaurant, isAuthenticated } = useAppSelector(state => state.auth);
    const { info: restaurantInfo } = useAppSelector(state => state.restaurant);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
    const [hasNewNotifications, setHasNewNotifications] = useState(true);
    const [acceptingOrders, setAcceptingOrders] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const res = await api.get('/restaurant/settings');
                setAcceptingOrders(res.data.data.acceptingOrders);
            } catch (err) {
                console.error(err);
            }
        };
        if (isAuthenticated) {
            fetchStatus();
        }
    }, [isAuthenticated]);

    const handleToggleStatus = async () => {
        try {
            const res = await api.patch('/restaurant/settings/toggle-status');
            setAcceptingOrders(res.data.data.isActive);
        } catch (err) {
            alert('Failed to toggle status');
        }
    };

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/auth');
        }
    }, [isAuthenticated, navigate]);

    if (!isAuthenticated) {
        return null;
    }

    const handleLogout = () => {
        dispatch(logout());
        navigate('/auth');
    };

    const menuItems = [
        { name: 'Dashboard', path: '/manage', icon: LayoutDashboard },
        { name: 'Active Orders', path: '/manage/orders', icon: ShoppingBag, count: 3 },
        { name: 'Menu Editor', path: '/manage/menu', icon: Utensils },
        { name: 'Earnings', path: '/manage/earnings', icon: Wallet },
        { name: 'Analytics', path: '/manage/analytics', icon: BarChart3 },
        { name: 'Settings', path: '/manage/settings', icon: SettingsIcon },
    ];

    const SidebarContent = () => (
        <div className="flex flex-col h-full uppercase tracking-tighter">
            {/* Brand Logo Section */}
            <div className="p-8 pb-10">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-tr from-primary to-primary-dark rounded-[1.2rem] flex items-center justify-center shadow-xl shadow-primary/20 animate-pulse-soft">
                        <Utensils size={24} className="text-white" />
                    </div>
                    <div>
                        <h3 className="font-bold text-xl text-white tracking-tighter leading-none mb-1">BRINGBITE</h3>
                        <div className="flex items-center gap-2 mt-1">
                            <span className={`flex h-2 w-2 rounded-full ${acceptingOrders ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
                            <button 
                                onClick={handleToggleStatus}
                                className={`text-[10px] font-black uppercase tracking-widest transition-colors ${acceptingOrders ? 'text-emerald-400 hover:text-emerald-300' : 'text-rose-400 hover:text-rose-300'}`}
                            >
                                {acceptingOrders ? 'Accepting Orders' : 'Offline'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Navigation Management */}
            <div className="flex-1 px-4 space-y-8">
                <div>
                    <p className="px-5 text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em] mb-6 opacity-50">Operational Hub</p>
                    <nav className="space-y-1.5">
                        {menuItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    to={item.path}
                                    key={item.name}
                                    onClick={() => setIsMobileSidebarOpen(false)}
                                    className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all relative group ${isActive
                                        ? 'bg-primary text-white shadow-xl shadow-primary/30 ring-1 ring-white/10'
                                        : 'text-slate-400 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    <div className="flex items-center gap-4 relative z-10">
                                        <item.icon size={19} className={`${isActive ? '' : 'group-hover:scale-110 transition-transform group-hover:text-primary'}`} />
                                        <span className="font-bold text-[11px] uppercase tracking-[0.15em]">{item.name}</span>
                                    </div>
                                    
                                    {(item.count ?? 0) > 0 && (
                                        <span className={`relative z-10 px-2 py-0.5 rounded-lg text-[9px] font-black ${isActive ? 'bg-white text-primary' : 'bg-primary/20 text-primary'}`}>
                                            {item.count}
                                        </span>
                                    )}

                                    {isActive && (
                                        <motion.div
                                            layoutId="sidebar-active-pill"
                                            className="absolute inset-0 bg-primary rounded-2xl shadow-inner"
                                            transition={{ type: 'spring', bounce: 0.15, duration: 0.5 }}
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Quick Shortcuts */}
                <div className="px-5 pt-4">
                     <p className="text-slate-500 text-[10px] font-bold uppercase tracking-[0.3em] mb-6 opacity-50">Quick Actions</p>
                     <div className="grid grid-cols-2 gap-3">
                         <button className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all gap-2 group">
                             <Bell size={18} className="text-slate-400 group-hover:text-primary transition-colors" />
                             <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Alerts</span>
                         </button>
                         <button className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 hover:bg-white/10 transition-all gap-2 group">
                             <Smartphone size={18} className="text-slate-400 group-hover:text-primary transition-colors" />
                             <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">App</span>
                         </button>
                     </div>
                </div>
            </div>

            {/* Bottom Actions - Logout & Profile */}
            <div className="p-6 mt-auto">
                <div className="p-5 bg-white/5 rounded-[2rem] border border-white/5 backdrop-blur-md mb-4 flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-800 rounded-xl flex items-center justify-center font-bold text-primary border border-white/10">
                        {restaurant?.businessName?.charAt(0) || 'R'}
                    </div>
                    <div className="flex-1 min-w-0">
                         <h4 className="text-xs font-bold text-white truncate">{restaurant?.businessName || 'Store Profile'}</h4>
                         <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest truncate">Manage ID: #{restaurant?.id?.slice(-4) || '7721'}</p>
                    </div>
                </div>
                
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl bg-rose-500/10 text-rose-400 hover:text-white hover:bg-rose-500 transition-all font-bold text-[10px] uppercase tracking-widest group border border-rose-500/10"
                >
                    <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Sign Out
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#FDFCFB] flex flex-col font-sans selection:bg-primary/20">
            {/* Notification Banner - Premium Feature */}
            <AnimatePresence>
                {hasNewNotifications && (
                    <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        className="bg-primary text-white overflow-hidden relative z-[70]"
                    >
                        <div className="max-w-[1600px] mx-auto px-8 py-3 flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
                                <p className="text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-3">
                                    <Clock size={12} strokeWidth={3} />
                                    Live Order Stream Connected - 3 New Submissions Received
                                </p>
                            </div>
                            <button onClick={() => setHasNewNotifications(false)} className="hover:bg-white/10 p-1.5 rounded-lg transition-colors">
                                <X size={14} strokeWidth={3} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Navbar platform="restaurant" hideLoginButton={true} onMenuClick={() => setIsMobileSidebarOpen(true)} />

            <div className="flex flex-1 relative">
                {/* Sidebar - Desktop */}
                <aside className="w-80 bg-slate-900 text-white hidden lg:flex flex-col sticky top-[49px] h-[calc(100vh-49px)] overflow-y-auto no-scrollbar scroll-smooth border-r border-white/5">
                    <SidebarContent />
                </aside>

                {/* Mobile Sidebar Overlay */}
                <AnimatePresence>
                    {isMobileSidebarOpen && (
                        <>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                onClick={() => setIsMobileSidebarOpen(false)}
                                className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[55] lg:hidden"
                            />
                            <motion.aside
                                initial={{ x: '-100%' }}
                                animate={{ x: 0 }}
                                exit={{ x: '-100%' }}
                                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                                className="fixed inset-y-0 left-0 w-80 bg-slate-900 text-white z-[60] lg:hidden shadow-2xl overflow-y-auto no-scrollbar"
                            >
                                <div className="absolute top-6 right-6">
                                    <button
                                        onClick={() => setIsMobileSidebarOpen(false)}
                                        className="p-2 text-slate-400 hover:text-white transition-colors"
                                    >
                                        <X size={24} />
                                    </button>
                                </div>
                                <SidebarContent />
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>

                {/* Main Content */}
                <main className="flex-1 overflow-x-hidden pt-4 md:pt-8">
                    <div className="px-4 md:px-8 lg:px-12 max-w-[1600px] mx-auto pb-20">
                        <Routes>
                            <Route path="/" element={<DashboardPage />} />
                            <Route path="/menu" element={<MenuPage />} />
                            <Route path="/orders" element={<OrdersPage />} />
                            <Route path="/earnings" element={<EarningsPage />} />
                            <Route path="/analytics" element={<AnalyticsPage />} />
                            <Route path="/settings" element={<SettingsPage />} />
                        </Routes>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default RestaurantLayout;

