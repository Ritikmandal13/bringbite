import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, Clock, IndianRupee, Navigation, Phone,
    Package, CheckCircle2, XCircle, AlertCircle
} from 'lucide-react';
import Button from '../../shared/Button';
import SuccessModal from '../../shared/SuccessModal';

const DeliveryTasks = () => {
    const [activeTab, setActiveTab] = useState('available'); // available, active, completed
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [lastEarnedAmount, setLastEarnedAmount] = useState<number | undefined>(undefined);

    const [availableTasks, setAvailableTasks] = useState([
        {
            id: 1,
            restaurant: 'KFC City Center',
            restaurantAddress: 'Sector 23, Main Market',
            customer: 'Rohan Sharma',
            customerAddress: 'Flat 402, Tower B, DLF Phase 2',
            distance: 2.4,
            earning: 85,
            estimatedTime: '25 mins',
            orderValue: 450
        },
        {
            id: 2,
            restaurant: 'Pizza Hut',
            restaurantAddress: 'Mall Road, Ground Floor',
            customer: 'Priya Mehta',
            customerAddress: 'House 45, Sector 15',
            distance: 1.8,
            earning: 65,
            estimatedTime: '18 mins',
            orderValue: 890
        },
        {
            id: 3,
            restaurant: 'Burger King',
            restaurantAddress: 'Metro Station, Gate 2',
            customer: 'Amit Kumar',
            customerAddress: 'Office 12, Cyber Hub',
            distance: 3.2,
            earning: 95,
            estimatedTime: '30 mins',
            orderValue: 320
        }
    ]);

    const [activeTasks, setActiveTasks] = useState([]);
    const [completedTasks] = useState([
        {
            id: 101,
            restaurant: 'McDonald\'s',
            customer: 'Sneha R.',
            earning: 75,
            completedAt: '2 hours ago'
        },
        {
            id: 102,
            restaurant: 'Domino\'s',
            customer: 'Rajesh K.',
            earning: 85,
            completedAt: '3 hours ago'
        }
    ]);

    const handleAccept = (task) => {
        setAvailableTasks(availableTasks.filter(t => t.id !== task.id));
        setActiveTasks([...activeTasks, { ...task, status: 'pickup', acceptedAt: new Date() }]);
        setActiveTab('active');
    };

    const handleUpdateStatus = (taskId, newStatus) => {
        setActiveTasks(activeTasks.map(t =>
            t.id === taskId ? { ...t, status: newStatus } : t
        ));
    };

    const handleComplete = (taskId) => {
        const task = activeTasks.find(t => t.id === taskId);
        setActiveTasks(activeTasks.filter(t => t.id !== taskId));
        // Add to completed (simulated)
        setLastEarnedAmount(task.earning);
        setShowSuccessModal(true);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-semibold text-slate-900 mb-1">Delivery Tasks</h1>
                <p className="text-slate-500 text-sm">Manage your pickups and deliveries</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1.5 sm:gap-2 bg-white p-1.5 rounded-xl border border-slate-200">
                {[
                    { id: 'available', label: 'Available', count: availableTasks.length },
                    { id: 'active', label: 'Active', count: activeTasks.length },
                    { id: 'completed', label: 'Completed', count: completedTasks.length }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg text-[11px] sm:text-sm font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 ${activeTab === tab.id
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'text-slate-500 hover:text-slate-900'
                            }`}
                    >
                        <span>{tab.label}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${activeTab === tab.id ? 'bg-white/20' : 'bg-slate-100'
                            }`}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* Available Tasks */}
            {activeTab === 'available' && (
                <div className="space-y-4">
                    <AnimatePresence mode="popLayout">
                        {availableTasks.length > 0 ? (
                            availableTasks.map((task, index) => (
                                <motion.div
                                    key={task.id}
                                    layout
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: index * 0.1 }}
                                    className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow"
                                >
                                    {/* Header */}
                                    <div className="p-5 border-b border-slate-100">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                                                    <Package className="text-emerald-600" size={24} />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-slate-900">{task.restaurant}</h3>
                                                    <p className="text-slate-500 text-xs">{task.restaurantAddress}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-black text-emerald-600">₹{task.earning}</p>
                                                <p className="text-slate-400 text-xs">Earnings</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 text-xs">
                                            <div className="flex items-center gap-1 text-slate-600">
                                                <Navigation size={14} />
                                                <span className="font-medium">{task.distance} km</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-slate-600">
                                                <Clock size={14} />
                                                <span className="font-medium">{task.estimatedTime}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-slate-600">
                                                <IndianRupee size={14} />
                                                <span className="font-medium">₹{task.orderValue}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Customer Info */}
                                    <div className="p-5 bg-slate-50">
                                        <div className="flex items-center gap-3 mb-3">
                                            <MapPin className="text-primary" size={18} />
                                            <div className="flex-1">
                                                <p className="font-semibold text-slate-900 text-sm">{task.customer}</p>
                                                <p className="text-slate-600 text-xs">{task.customerAddress}</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="primary"
                                            fullWidth
                                            className="py-3 rounded-xl font-bold"
                                            onClick={() => handleAccept(task)}
                                        >
                                            Accept Task
                                        </Button>
                                    </div>
                                </motion.div>
                            ))
                        ) : (
                            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                                <Package className="mx-auto mb-4 text-slate-300" size={48} />
                                <h3 className="text-xl font-semibold text-slate-900 mb-2">No tasks available</h3>
                                <p className="text-slate-500">Check back soon for new delivery opportunities</p>
                            </div>
                        )}
                    </AnimatePresence>
                </div>
            )}

            {/* Active Tasks */}
            {activeTab === 'active' && (
                <div className="space-y-4">
                    {activeTasks.length > 0 ? (
                        activeTasks.map((task) => (
                            <motion.div
                                key={task.id}
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className={`rounded-3xl border-2 p-6 transition-all shadow-lg ${task.status === 'pickup'
                                    ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-orange-200 shadow-orange-100'
                                    : 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 shadow-emerald-100'
                                    }`}
                            >
                                <div className="flex items-center gap-4 mb-6">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${task.status === 'pickup' ? 'bg-orange-500 shadow-orange-200' : 'bg-emerald-500 shadow-emerald-200'
                                        }`}>
                                        <Package className="text-white" size={28} />
                                    </div>
                                    <div className="flex-1">
                                        <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${task.status === 'pickup' ? 'text-orange-700' : 'text-emerald-700'
                                            }`}>
                                            {task.status === 'pickup' ? 'Heading to Restaurant' : 'On the way to Customer'}
                                        </p>
                                        <h3 className="text-xl font-semibold text-slate-900">{task.restaurant}</h3>
                                    </div>
                                    <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${task.status === 'pickup' ? 'bg-orange-500 text-white border-orange-400' : 'bg-emerald-500 text-white border-emerald-400'
                                        }`}>
                                        {task.status === 'pickup' ? 'Arriving' : 'Active'}
                                    </div>
                                </div>

                                <div className="space-y-4 mb-6">
                                    <div className="flex items-center gap-3">
                                        <MapPin className="text-slate-400" size={18} />
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                {task.status === 'pickup' ? 'Pickup At' : 'Deliver To'}
                                            </p>
                                            <p className="text-sm font-medium text-slate-900">
                                                {task.status === 'pickup' ? task.restaurantAddress : task.customerAddress}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3 mb-4">
                                    <Button variant="secondary" className="py-4 rounded-2xl bg-white border-slate-100 shadow-sm flex items-center justify-center gap-2">
                                        <Phone size={18} />
                                        <span className="text-xs font-black uppercase">Call</span>
                                    </Button>
                                    <Button variant="secondary" className="py-4 rounded-2xl bg-white border-slate-100 shadow-sm flex items-center justify-center gap-2">
                                        <Navigation size={18} />
                                        <span className="text-xs font-black uppercase">Guide</span>
                                    </Button>
                                </div>

                                {task.status === 'pickup' ? (
                                    <Button
                                        variant="primary"
                                        fullWidth
                                        className="py-4 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-orange-200"
                                        onClick={() => handleUpdateStatus(task.id, 'delivering')}
                                    >
                                        Pick Up Order
                                    </Button>
                                ) : (
                                    <Button
                                        variant="primary"
                                        fullWidth
                                        className="py-4 rounded-2xl font-black uppercase tracking-[0.2em] bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-200"
                                        onClick={() => handleComplete(task.id)}
                                    >
                                        Confirm Delivery
                                    </Button>
                                )}
                            </motion.div>
                        ))
                    ) : (
                        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                            <AlertCircle className="mx-auto mb-4 text-slate-300" size={48} />
                            <h3 className="text-xl font-semibold text-slate-900 mb-2">No active deliveries</h3>
                            <p className="text-slate-500">Accept a task to start delivering</p>
                        </div>
                    )}
                </div>
            )}

            {/* Completed Tasks */}
            {activeTab === 'completed' && (
                <div className="space-y-3">
                    {completedTasks.map((task) => (
                        <div
                            key={task.id}
                            className="bg-white rounded-2xl p-4 border border-slate-200 flex items-center justify-between"
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                                    <CheckCircle2 className="text-emerald-600" size={20} />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-slate-900 text-sm">{task.restaurant}</h4>
                                    <p className="text-slate-500 text-xs">To: {task.customer}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-emerald-600 text-sm">+₹{task.earning}</p>
                                <p className="text-slate-400 text-xs">{task.completedAt}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <SuccessModal
                isOpen={showSuccessModal}
                onClose={() => setShowSuccessModal(false)}
                title="Delivery Success"
                message="Your earnings have been added to your balance."
                amount={lastEarnedAmount}
            />
        </div>
    );
};

export default DeliveryTasks;
