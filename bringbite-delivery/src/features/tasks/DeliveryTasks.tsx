import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, Clock, IndianRupee, Navigation, Phone,
    Package, CheckCircle2, XCircle, AlertCircle
} from 'lucide-react';
import Button from '../../shared/Button';
import SuccessModal from '../../shared/SuccessModal';
import OrderDetailsModal from './components/OrderDetailsModal';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { 
    fetchAvailableTasks, 
    fetchActiveTask, 
    acceptTask, 
    confirmStartup, 
    confirmDelivery,
    fetchOrderHistory
} from '../../store/slices/riderSlice';

const DeliveryTasks = () => {
    const dispatch = useAppDispatch();
    const { availableTasks, currentTask, orderHistory, isLoading } = useAppSelector(state => state.rider);
    
    const [activeTab, setActiveTab] = useState('available');
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [lastEarnedAmount, setLastEarnedAmount] = useState<number | undefined>(undefined);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [showOrderModal, setShowOrderModal] = useState(false);

    useEffect(() => {
        dispatch(fetchAvailableTasks());
        dispatch(fetchActiveTask());
        dispatch(fetchOrderHistory());
    }, [dispatch]);

    const handleAccept = async (orderId: string) => {
        const resultAction = await dispatch(acceptTask(orderId));
        if (acceptTask.fulfilled.match(resultAction)) {
            setActiveTab('active');
            setShowOrderModal(false);
        }
    };

    const handlePickup = async (orderId: string) => {
        await dispatch(confirmStartup(orderId));
        setShowOrderModal(false);
    };

    const handleComplete = async (orderId: string) => {
        const resultAction: any = await dispatch(confirmDelivery(orderId));
        if (confirmDelivery.fulfilled.match(resultAction)) {
            const earnedAmount = resultAction.payload?.earning?.amount || 40;
            setLastEarnedAmount(earnedAmount);
            setShowSuccessModal(true);
            setShowOrderModal(false);
            dispatch(fetchAvailableTasks());
            dispatch(fetchOrderHistory());
        }
    };

    const handleViewDetails = (order: any) => {
        setSelectedOrder(order);
        setShowOrderModal(true);
    };

    const handleReportIssue = (orderId: string) => {
        // TODO: Implement issue reporting
        console.log('Report issue for order:', orderId);
        alert('Issue reporting will be implemented soon');
    };

    const handleNavigation = (lat: number | null, lng: number | null) => {
        if (!lat || !lng) {
            alert('Location coordinates not available for this task');
            return;
        }
        window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
    };

    return (
        <div className="space-y-6">
            {/* Order Details Modal */}
            <OrderDetailsModal
                isOpen={showOrderModal}
                onClose={() => setShowOrderModal(false)}
                order={selectedOrder}
                onAccept={handleAccept}
                onPickup={handlePickup}
                onDeliver={handleComplete}
                onReportIssue={handleReportIssue}
                isLoading={isLoading}
            />

            {/* Header */}
            <div>
                <h1 className="text-2xl font-semibold text-slate-900 mb-1">Delivery Tasks</h1>
                <p className="text-slate-500 text-sm">Manage your pickups and deliveries</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1.5 sm:gap-2 bg-white p-1.5 rounded-xl border border-slate-200">
                {[
                    { id: 'available', label: 'Available', count: availableTasks.length },
                    { id: 'active', label: 'Active', count: currentTask ? 1 : 0 },
                    { id: 'completed', label: 'Completed', count: orderHistory.length }
                ].map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex-1 px-2 sm:px-4 py-2 sm:py-2.5 rounded-lg text-[11px] sm:text-sm font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 ${
                            activeTab === tab.id
                                ? 'bg-slate-900 text-white shadow-sm'
                                : 'text-slate-500 hover:text-slate-900'
                        }`}
                    >
                        <span>{tab.label}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                            activeTab === tab.id ? 'bg-white/20' : 'bg-slate-100'
                        }`}>
                            {tab.count}
                        </span>
                    </button>
                ))}
            </div>

            {/* ─── AVAILABLE TASKS ─────────────────────────── */}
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
                                    onClick={() => handleViewDetails(task)}
                                    className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                                >
                                    <div className="p-5 border-b border-slate-100">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center">
                                                    <Package className="text-emerald-600" size={24} />
                                                </div>
                                                <div>
                                                    <h3 className="font-semibold text-slate-900">{task.restaurant.businessName}</h3>
                                                    <p className="text-slate-500 text-xs">{task.restaurant.address}, {task.restaurant.city}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-2xl font-black text-emerald-600">₹{task.deliveryEarningAmount || 40}</p>
                                                <p className="text-slate-400 text-xs">Earnings</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 text-xs">
                                            <div className="flex items-center gap-1 text-slate-600">
                                                <Navigation size={14} />
                                                <span className="font-medium">Direct Delivery</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-slate-600">
                                                <Clock size={14} />
                                                <span className="font-medium">ASAP</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-slate-600">
                                                <IndianRupee size={14} />
                                                <span className="font-medium">Total: ₹{task.totalAmount}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-5 bg-slate-50">
                                        <div className="flex items-center gap-3 mb-3">
                                            <MapPin className="text-primary" size={18} />
                                            <div className="flex-1">
                                                <p className="font-semibold text-slate-900 text-sm">{task.customerName}</p>
                                                <p className="text-slate-600 text-xs">{task.deliveryAddress}</p>
                                            </div>
                                        </div>
                                        <Button
                                            variant="primary"
                                            fullWidth
                                            className="py-3 rounded-xl font-bold"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleAccept(task.id);
                                            }}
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

            {/* ─── ACTIVE TASK ──────────────────────────────── */}
            {activeTab === 'active' && (
                <div className="space-y-4">
                    {currentTask ? (
                        <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            onClick={() => handleViewDetails(currentTask)}
                            className={`rounded-3xl border-2 p-6 transition-all shadow-lg cursor-pointer ${
                                currentTask.deliveryStatus === 'ASSIGNED'
                                    ? 'bg-gradient-to-br from-amber-50 to-orange-50 border-orange-200 shadow-orange-100'
                                    : 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 shadow-emerald-100'
                            }`}
                        >
                            <div className="flex items-center gap-4 mb-6">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg ${
                                    currentTask?.deliveryStatus === 'ASSIGNED'
                                        ? 'bg-orange-500 shadow-orange-200'
                                        : 'bg-emerald-500 shadow-emerald-200'
                                }`}>
                                    <Package className="text-white" size={28} />
                                </div>
                                <div className="flex-1">
                                    <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${
                                        currentTask?.deliveryStatus === 'ASSIGNED' ? 'text-orange-700' : 'text-emerald-700'
                                    }`}>
                                        {currentTask?.deliveryStatus === 'ASSIGNED' ? 'Heading to Restaurant' : 'On the way to Customer'}
                                    </p>
                                    <h3 className="text-xl font-semibold text-slate-900">{currentTask?.restaurant?.businessName || 'Restaurant'}</h3>
                                </div>
                                <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                                    currentTask?.deliveryStatus === 'ASSIGNED'
                                        ? 'bg-orange-500 text-white border-orange-400'
                                        : 'bg-emerald-500 text-white border-emerald-400'
                                }`}>
                                    {currentTask?.deliveryStatus === 'ASSIGNED' ? 'Arriving' : 'Active'}
                                </div>
                            </div>

                            <div className="space-y-4 mb-6">
                                <div className="flex items-center gap-3">
                                    <MapPin className="text-slate-400" size={18} />
                                    <div>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            {currentTask?.deliveryStatus === 'ASSIGNED' ? 'Pickup At' : 'Deliver To'}
                                        </p>
                                        <p className="text-sm font-medium text-slate-900">
                                            {currentTask?.deliveryStatus === 'ASSIGNED'
                                                ? currentTask?.restaurant?.address
                                                : currentTask?.deliveryAddress}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <Button 
                                    variant="secondary" 
                                    className="py-4 rounded-2xl bg-white border-slate-100 shadow-sm flex items-center justify-center gap-2"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    <Phone size={18} />
                                    <span className="text-xs font-black uppercase">Call</span>
                                </Button>
                                <Button 
                                    variant="secondary" 
                                    className="py-4 rounded-2xl bg-white border-slate-100 shadow-sm flex items-center justify-center gap-2"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (currentTask.deliveryStatus === 'ASSIGNED') {
                                            handleNavigation(currentTask.restaurant.latitude, currentTask.restaurant.longitude);
                                        } else {
                                            handleNavigation(currentTask.deliveryLat, currentTask.deliveryLng);
                                        }
                                    }}
                                >
                                    <Navigation size={18} />
                                    <span className="text-xs font-black uppercase">Guide</span>
                                </Button>
                            </div>

                            {currentTask.deliveryStatus === 'ASSIGNED' ? (
                                <Button
                                    variant="primary"
                                    fullWidth
                                    className="py-4 rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-orange-200"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handlePickup(currentTask.id);
                                    }}
                                >
                                    Pick Up Order
                                </Button>
                            ) : (
                                <Button
                                    variant="primary"
                                    fullWidth
                                    className="py-4 rounded-2xl font-black uppercase tracking-[0.2em] bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-200"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleComplete(currentTask.id);
                                    }}
                                >
                                    Confirm Delivery
                                </Button>
                            )}
                        </motion.div>
                    ) : (
                        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                            <AlertCircle className="mx-auto mb-4 text-slate-300" size={48} />
                            <h3 className="text-xl font-semibold text-slate-900 mb-2">No active deliveries</h3>
                            <p className="text-slate-500">Accept a task to start delivering</p>
                        </div>
                    )}
                </div>
            )}

            {/* ─── COMPLETED TASKS ─────────────────────────── */}
            {activeTab === 'completed' && (
                <div className="space-y-3">
                    {isLoading ? (
                        <div className="flex justify-center py-12">
                            <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                        </div>
                    ) : orderHistory.length > 0 ? (
                        <AnimatePresence>
                            {orderHistory.map((order: any, index: number) => (
                                <motion.div
                                    key={order.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    onClick={() => handleViewDetails(order)}
                                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm cursor-pointer hover:shadow-md transition-shadow"
                                >
                                    <div className="p-4 flex items-center gap-4">
                                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                                            order.deliveryStatus === 'DELIVERED' ? 'bg-emerald-100' : 'bg-red-100'
                                        }`}>
                                            {order.deliveryStatus === 'DELIVERED'
                                                ? <CheckCircle2 size={22} className="text-emerald-600" />
                                                : <XCircle size={22} className="text-red-500" />
                                            }
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-slate-900 text-sm truncate">
                                                {order.restaurant?.businessName || 'Restaurant'}
                                            </p>
                                            <p className="text-xs text-slate-500 truncate">
                                                {order.customerName} · {order.deliveryAddress}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-0.5">
                                                {order.deliveredAt
                                                    ? new Date(order.deliveredAt).toLocaleString('en-IN', {
                                                        day: 'numeric', month: 'short', year: 'numeric',
                                                        hour: '2-digit', minute: '2-digit'
                                                    })
                                                    : 'Time N/A'
                                                }
                                            </p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="font-black text-emerald-600 flex items-center justify-end gap-0.5">
                                                <IndianRupee size={13} />
                                                {order.deliveryEarningAmount || 40}
                                            </p>
                                            <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full mt-1 inline-block ${
                                                order.deliveryStatus === 'DELIVERED'
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : 'bg-red-100 text-red-600'
                                            }`}>
                                                {order.deliveryStatus === 'DELIVERED' ? 'Delivered' : 'Failed'}
                                            </span>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    ) : (
                        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                            <CheckCircle2 className="mx-auto mb-4 text-slate-300" size={48} />
                            <h3 className="text-xl font-semibold text-slate-900 mb-2">No completed deliveries</h3>
                            <p className="text-slate-500">Your completed orders will appear here</p>
                        </div>
                    )}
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
