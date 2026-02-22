import { useState, useEffect } from 'react';
import Navbar from '../shared/Navbar';
import Button from '../shared/Button';
import { motion, AnimatePresence } from 'framer-motion';
import { Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom';
import {
    LayoutDashboard, ShoppingBag, Utensils, Settings as SettingsIcon,
    BarChart3, HelpCircle, Menu, X, Wallet, LogOut
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logout } from '../store/slices/authSlice';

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
    const { isAuthenticated } = useAppSelector(state => state.auth);
    const { info: restaurantInfo } = useAppSelector(state => state.restaurant);
    const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

    useEffect(() => {
        if (!isAuthenticated) {
            navigate('/auth');
        }
    }, [isAuthenticated, navigate]);

    const handleLogout = () => {
        dispatch(logout());
        navigate('/auth');
    };

    const menuItems = [
        { name: 'Dashboard', path: '/manage', icon: LayoutDashboard },
        { name: 'Orders', path: '/manage/orders', icon: ShoppingBag },
        { name: 'Menu Editor', path: '/manage/menu', icon: Utensils },
        { name: 'Earnings', path: '/manage/earnings', icon: Wallet },
        { name: 'Analytics', path: '/manage/analytics', icon: BarChart3 },
        { name: 'Settings', path: '/manage/settings', icon: SettingsIcon },
    ];

    const SidebarContent = () => (
        <div className="p-6 md:p-8 flex flex-col h-full uppercase tracking-tighter">
            {/* Restaurant Info */}
            <div className="mb-4 pb-4 border-b border-slate-700/50">
                <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-primary/20">
                    <Utensils size={32} className="text-white" />
                </div>
                <h3 className="font-semibold text-xl text-white mb-1">{restaurantInfo?.name || 'Restaurant'}</h3>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Restaurant Dashboard</p>
            </div>

            {/* Navigation */}
            <div className="mb-4 flex-1">
                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-[0.2em] mb-4">Management</p>
                <nav className="space-y-2">
                    {menuItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                to={item.path}
                                key={item.name}
                                onClick={() => setIsMobileSidebarOpen(false)}
                                className={`flex items-center gap-4 p-4 rounded-2xl cursor-pointer transition-all relative group overflow-hidden ${isActive
                                    ? 'bg-primary text-white shadow-xl shadow-primary/30'
                                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                                    }`}
                            >
                                <item.icon size={20} className={`relative z-10 ${isActive ? '' : 'group-hover:scale-110 transition-transform group-hover:text-primary'}`} />
                                <span className="relative z-10 font-semibold text-[11px] uppercase tracking-[0.2em]">{item.name}</span>
                                {isActive && (
                                    <motion.div
                                        layoutId="sidebar-bubble"
                                        className="absolute inset-0 bg-primary shadow-inner"
                                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* Help Section */}
            <div className="p-6 bg-white/5 rounded-3xl border border-white/10 backdrop-blur-sm">
                <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center mb-4">
                    <HelpCircle className="text-primary" size={20} />
                </div>
                <h4 className="font-semibold text-white mb-2 text-xs uppercase tracking-tight">Support Center</h4>
                <p className="text-slate-400 text-[10px] font-bold mb-4 leading-relaxed uppercase tracking-wider">
                    Access priority partner support 24/7.
                </p>
                <Button variant="primary" className="w-full py-3 text-[10px] font-semibold uppercase tracking-[0.2em] h-10 rounded-xl">
                    Get Support
                </Button>
            </div>
            {/* Bottom Actions - Logout */}
            <div className="mt-auto pt-6 border-t border-slate-700/50 space-y-3">
                <button
                    onClick={() => {
                        handleLogout();
                        setIsMobileSidebarOpen(false);
                    }}
                    className="w-full flex items-center gap-3 p-4 rounded-2xl bg-rose-500/10 text-rose-400 hover:text-white hover:bg-rose-500 transition-all font-bold text-[10px] uppercase tracking-widest group"
                >
                    <LogOut size={18} className="group-hover:-translate-x-1 transition-transform" />
                    Logout Account
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#FDFCFB] flex flex-col">
            <Navbar platform="restaurant" hideLoginButton={true} />

            <div className="flex flex-1 relative">
                {/* Mobile Menu Trigger - Floating on MD/SM */}
                <button
                    onClick={() => setIsMobileSidebarOpen(true)}
                    className="lg:hidden fixed bottom-6 right-6 z-40 w-14 h-14 bg-slate-900 text-white rounded-full flex items-center justify-center shadow-2xl shadow-slate-900/40 border border-white/10 active:scale-95 transition-transform"
                >
                    <Menu size={24} />
                </button>

                {/* Sidebar - Desktop */}
                <aside className="w-80 bg-slate-900 text-white hidden lg:flex flex-col sticky top-[49px] h-[calc(100vh-49px)] overflow-y-auto no-scrollbar scroll-smooth">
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
                <main className="flex-1 overflow-x-hidden">
                    <div className="p-4 md:p-6 lg:p-8 max-w-[1600px] mx-auto min-h-full">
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
