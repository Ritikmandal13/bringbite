import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Power, PowerOff, TrendingUp, Package, Clock,
    MapPin, Star, IndianRupee, Zap, Award, Navigation
} from 'lucide-react';
import Button from '../../../components/Button';
import { Link } from 'react-router-dom';

const DeliveryDashboard = () => {
    const [isOnline, setIsOnline] = useState(true);
    const [activeMission, setActiveMission] = useState({
        restaurant: 'Burger King',
        customer: 'Rohan Sharma',
        distance: '1.2 km',
        timeLeft: '8:45',
        status: 'pickup'
    });

    const todayStats = {
        earnings: 1240,
        deliveries: 14,
        hours: 6.5,
        rating: 4.9
    };

    const recentDeliveries = [
        { id: 'DEL1234', restaurant: 'Burger King', customer: 'Rohan S.', amount: 85, time: '12 mins ago', status: 'completed' },
        { id: 'DEL1235', restaurant: 'Pizza Hut', customer: 'Priya M.', amount: 95, time: '28 mins ago', status: 'completed' },
        { id: 'DEL1236', restaurant: 'KFC', customer: 'Amit K.', amount: 75, time: '45 mins ago', status: 'completed' }
    ];

    return (
        <div className="space-y-6">
            {/* Online/Offline Toggle */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className={`rounded-3xl p-8 shadow-lg border-2 transition-all ${isOnline
                    ? 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200'
                    : 'bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200'
                    }`}
            >
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isOnline ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}>
                            {isOnline ? <Power className="text-white" size={24} /> : <PowerOff className="text-white" size={24} />}
                        </div>
                        <div>
                            <p className={`text-xs font-bold uppercase tracking-widest ${isOnline ? 'text-emerald-700' : 'text-slate-600'
                                }`}>
                                Status
                            </p>
                            <h3 className={`text-2xl font-semibold ${isOnline ? 'text-emerald-900' : 'text-slate-700'
                                }`}>
                                {isOnline ? 'Online' : 'Offline'}
                            </h3>
                        </div>
                    </div>
                    {isOnline && (
                        <div className="flex items-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-xl">
                            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                            <span className="text-xs font-bold">Ready for orders</span>
                        </div>
                    )}
                </div>

                <Button
                    variant={isOnline ? 'secondary' : 'primary'}
                    fullWidth
                    className="py-4 text-base font-bold rounded-2xl"
                    onClick={() => setIsOnline(!isOnline)}
                >
                    {isOnline ? 'Go Offline' : 'Go Online'}
                </Button>
            </motion.div>

            {/* Active Mission Card - Visible only when a task is active */}
            {activeMission && (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative overflow-hidden bg-[#03081F] rounded-3xl p-6 text-white shadow-2xl border border-white/10"
                >
                    <div className="absolute top-0 right-0 p-4">
                        <div className="flex items-center gap-2 bg-primary/20 text-primary px-3 py-1 rounded-full border border-primary/30">
                            <Clock size={14} className="animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest">{activeMission.timeLeft}</span>
                        </div>
                    </div>

                    <div className="flex items-center gap-4 mb-6">
                        <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                            <Navigation className="text-white" size={20} />
                        </div>
                        <div>
                            <p className="text-primary text-[10px] font-black uppercase tracking-widest mb-1">Active Mission</p>
                            <h3 className="text-xl font-semibold">{activeMission.restaurant}</h3>
                        </div>
                    </div>

                    <div className="space-y-4 mb-6 p-4 bg-white/5 rounded-2xl border border-white/5">
                        <div className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full bg-primary mt-1.5" />
                            <div>
                                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Pickup Location</p>
                                <p className="text-sm font-medium">{activeMission.restaurant}</p>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5" />
                            <div>
                                <p className="text-slate-400 text-[10px) font-bold uppercase tracking-widest">Delivery To</p>
                                <p className="text-sm font-medium">{activeMission.customer}</p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Button variant="secondary" fullWidth className="bg-white/10 text-white border-white/10 hover:bg-white/20 py-4 rounded-xl">
                            Navigate
                        </Button>
                        <Button variant="primary" fullWidth className="py-4 rounded-xl shadow-lg shadow-primary/20">
                            Confirm Pickup
                        </Button>
                    </div>

                    {/* Animated Mesh Background */}
                    <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-primary/20 blur-[80px] rounded-full pointer-events-none" />
                </motion.div>
            )}

            {/* Today's Stats */}
            <div>
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Today's Performance</h3>
                <div className="grid grid-cols-2 gap-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm"
                    >
                        <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center mb-3">
                            <IndianRupee className="text-emerald-600" size={20} />
                        </div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Earnings</p>
                        <p className="text-3xl font-semibold text-slate-900">₹{todayStats.earnings}</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.2 }}
                        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm"
                    >
                        <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center mb-3">
                            <Package className="text-blue-600" size={20} />
                        </div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Deliveries</p>
                        <p className="text-3xl font-semibold text-slate-900">{todayStats.deliveries}</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm"
                    >
                        <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center mb-3">
                            <Clock className="text-orange-600" size={20} />
                        </div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Hours</p>
                        <p className="text-3xl font-semibold text-slate-900">{todayStats.hours}h</p>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.4 }}
                        className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm"
                    >
                        <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center mb-3">
                            <Star className="text-amber-600" size={20} />
                        </div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-1">Rating</p>
                        <p className="text-3xl font-semibold text-slate-900">{todayStats.rating}</p>
                    </motion.div>
                </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
                <Link to="/delivery/tasks">
                    <Button
                        variant="primary"
                        fullWidth
                        className="py-6 rounded-3xl flex flex-col items-center gap-2 relative overflow-hidden group shadow-xl shadow-primary/10"
                    >
                        <div className="absolute top-3 right-3">
                            <div className="w-2 h-2 bg-white rounded-full">
                                <div className="absolute inset-0 bg-white rounded-full animate-ping opacity-75" />
                            </div>
                        </div>
                        <Package size={28} className="group-hover:scale-110 transition-transform" />
                        <span className="text-xs font-black uppercase tracking-widest">New Tasks</span>
                    </Button>
                </Link>
                <Link to="/delivery/earnings">
                    <Button
                        variant="secondary"
                        fullWidth
                        className="py-6 rounded-3xl flex flex-col items-center gap-2 bg-white border-2 border-slate-100 hover:bg-slate-50 transition-all shadow-xl shadow-black/5"
                    >
                        <IndianRupee size={28} className="text-emerald-600" />
                        <span className="text-xs font-black uppercase tracking-widest text-slate-900">Earnings</span>
                    </Button>
                </Link>
            </div>

            {/* Recent Deliveries */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-900">Recent Deliveries</h3>
                    <Link to="/delivery/tasks" className="text-primary text-xs font-bold hover:underline">
                        View All →
                    </Link>
                </div>
                <div className="space-y-3">
                    {recentDeliveries.map((delivery, index) => (
                        <motion.div
                            key={delivery.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.5 + index * 0.1 }}
                            className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                                        <Package className="text-emerald-600" size={18} />
                                    </div>
                                    <div>
                                        <h4 className="font-semibold text-slate-900 text-sm">{delivery.restaurant}</h4>
                                        <p className="text-slate-500 text-xs">To: {delivery.customer}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-bold text-emerald-600 text-sm">+₹{delivery.amount}</p>
                                    <p className="text-slate-400 text-xs">{delivery.time}</p>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Achievement Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
                className="bg-gradient-to-r from-amber-400 to-orange-500 rounded-2xl p-6 text-white"
            >
                <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                        <Award size={28} />
                    </div>
                    <div className="flex-1">
                        <h4 className="font-semibold text-lg mb-1">Great Work!</h4>
                        <p className="text-sm opacity-90">You're in the top 10% of riders this week</p>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default DeliveryDashboard;
