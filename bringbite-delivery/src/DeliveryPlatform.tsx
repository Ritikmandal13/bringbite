import React, { useEffect } from 'react';
import Navbar from './shared/Navbar';
import { motion } from 'framer-motion';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import {
    Home, Package, IndianRupee, User, BarChart3, HelpCircle
} from 'lucide-react';

// Components
import DeliveryDashboard from './features/dashboard/DeliveryDashboard';
import DeliveryTasks from './features/tasks/DeliveryTasks';
import DeliveryEarnings from './features/earnings/DeliveryEarnings';
import DeliveryStats from './features/stats/DeliveryStats';
import DeliveryProfile from './features/profile/DeliveryProfile';
import SupportCenter from './features/support/SupportCenter';

import { useAppDispatch, useAppSelector } from './store/hooks';
import { getMe } from './store/slices/authSlice';

const DeliveryPlatform = () => {
    const location = useLocation();
    const dispatch = useAppDispatch();
    const { isAuthenticated, isLoading, user } = useAppSelector(state => state.auth);

    useEffect(() => {
        if (!user && localStorage.getItem('token')) {
            dispatch(getMe());
        }
    }, [dispatch, user]);

    if (!isAuthenticated && !localStorage.getItem('token')) {
        return <Navigate to="/auth" replace />;
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="w-10 h-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!isAuthenticated) return null;

    const navItems = [
        { name: 'Home', path: '/delivery', icon: Home },
        { name: 'Tasks', path: '/delivery/tasks', icon: Package },
        { name: 'Earnings', path: '/delivery/earnings', icon: IndianRupee },
        { name: 'Stats', path: '/delivery/stats', icon: BarChart3 },
        { name: 'Profile', path: '/delivery/profile', icon: User }
    ];

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            <Navbar platform="delivery" hideLoginButton={true} />

            <main className="flex-1 max-w-2xl mx-auto w-full p-6 pb-32">
                <Routes>
                    <Route path="/" element={<DeliveryDashboard />} />
                    <Route path="/tasks" element={<DeliveryTasks />} />
                    <Route path="/earnings" element={<DeliveryEarnings />} />
                    <Route path="/stats" element={<DeliveryStats />} />
                    <Route path="/profile" element={<DeliveryProfile />} />
                    <Route path="/support" element={<SupportCenter />} />
                </Routes>
            </main>

            {/* Bottom Navigation for Mobile */}
            <div className="fixed bottom-0 left-0 right-0 p-4 pb-6 md:pb-4 flex justify-center z-50 pointer-events-none">
                <nav className="bg-white/90 backdrop-blur-xl border border-slate-200 flex justify-around items-center h-16 sm:h-20 px-4 rounded-[2rem] shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] w-full max-w-2xl pointer-events-auto transition-all">
                    {navItems.map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.name}
                                to={item.path}
                                className="relative flex flex-col items-center gap-1 transition-all group px-2 sm:px-4"
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary rounded-full hidden sm:block"
                                    />
                                )}
                                <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center transition-all ${isActive
                                    ? 'bg-[#FF8A00] shadow-lg shadow-orange-500/30'
                                    : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200 group-hover:text-slate-600'
                                    }`}>
                                    <item.icon
                                        size={isActive ? 20 : 18}
                                        strokeWidth={2.5}
                                        className={isActive ? 'text-white' : ''}
                                        style={isActive ? { color: '#FFFFFF' } : {}}
                                    />
                                </div>
                                <span className={`text-[8px] sm:text-[10px] font-bold uppercase tracking-wider sm:tracking-widest transition-colors ${isActive ? 'text-primary' : 'text-slate-400'
                                    } hidden xs:block`}>
                                    {item.name}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
};

// Placeholders removed as components are now implemented

export default DeliveryPlatform;
