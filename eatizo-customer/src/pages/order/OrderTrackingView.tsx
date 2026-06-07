import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ChevronLeft, Phone, MessageSquare,
    ShieldCheck, Clock, Bike, Package, CheckCircle2, ShoppingBag, AlertCircle
} from 'lucide-react';
import Navbar from "../../components/layout/component/Navbar";
import { useAppSelector } from "../../store/hooks";
import api from '../../services/api';

interface OrderDetail {
    id: string;
    orderNumber: string;
    status: string;
    totalAmount: number;
    subtotal: number;
    deliveryCharge: number;
    tax: number;
    paymentMethod: string;
    deliveryAddress: string;
    createdAt: string;
    restaurant?: { businessName: string; address?: string; phone?: string };
    order_items: { id: string; name: string; quantity: number; price: number; subtotal: number }[];
    delivery_partner?: {
        fullName: string;
        phone: string;
        avatar?: string | null;
    } | null;
}

// Map backend order status to tracking steps
const STATUS_MAP: Record<string, number> = {
    'PENDING': 0,
    'CONFIRMED': 0,
    'ACCEPTED': 0,
    'PREPARING': 1,
    'READY': 2,
    'OUT_FOR_DELIVERY': 2,
    'DELIVERED': 3,
};

const OrderTrackingView = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { user } = useAppSelector(state => state.user);
    const [order, setOrder] = useState<OrderDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch real order data
    useEffect(() => {
        if (!orderId) return;
        const fetchOrder = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await api.get(`/customer/orders/${orderId}`);
                setOrder(res.data.data);
            } catch (e: any) {
                setError(e?.response?.data?.message || 'Failed to load order');
            } finally {
                setLoading(false);
            }
        };
        fetchOrder();
        // Poll every 15s for status updates
        const interval = setInterval(fetchOrder, 15000);
        return () => clearInterval(interval);
    }, [orderId]);

    const handleCancelOrder = async () => {
        if (!orderId) return;
        if (!window.confirm('Are you sure you want to cancel this order?')) return;
        try {
            await api.patch(`/customer/orders/${orderId}/cancel`);
            setOrder(prev => prev ? { ...prev, status: 'CANCELLED' } : null);
        } catch (e: any) {
            alert(e?.response?.data?.message || 'Failed to cancel order');
        }
    };

    useEffect(() => {
        if (!user) {
            navigate('/auth');
        }
    }, [user, navigate]);

    if (!user) return null;

    const currentStep = order ? (STATUS_MAP[order.status] ?? 0) : 0;
    const isDelivered = order?.status === 'DELIVERED';
    const isCancelled = order?.status === 'CANCELLED';
    const canCancel = order?.status === 'PENDING' || order?.status === 'PLACED';
    const restaurantName = order?.restaurant?.businessName || 'Restaurant';
    const displayId = order?.orderNumber || orderId;

    const steps = [
        { id: 1, label: 'Order Confirmed', icon: ShieldCheck, done: currentStep >= 0 },
        { id: 2, label: 'Preparing Food', icon: Package, done: currentStep >= 1 },
        { id: 3, label: 'Out for Delivery', icon: Bike, done: currentStep >= 2 },
        { id: 4, label: 'Delivered', icon: CheckCircle2, done: isDelivered }
    ];

    const getEtaLabel = () => {
        if (isCancelled) return 'Cancelled';
        if (isDelivered) return 'Delivered';
        if (currentStep >= 2) return 'Arriving Soon';
        if (currentStep >= 1) return 'Arriving in ~20 mins';
        return 'Arriving in ~35 mins';
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
            <div className="hidden md:block">
                <Navbar />
            </div>

            {/* Mobile Header */}
            <header className="md:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-4 sticky top-0 z-50 shrink-0">
                <button
                    onClick={() => navigate('/profile')}
                    className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center -ml-2 transition-colors"
                >
                    <ChevronLeft size={24} className="text-[#03081F]" />
                </button>
                <h1 className="text-lg font-black text-[#03081F]">Track Order</h1>
            </header>

            {loading ? (
                <main className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-slate-200 border-t-[#FF8A00] rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-slate-400 font-bold text-sm">Loading order details...</p>
                    </div>
                </main>
            ) : error ? (
                <main className="flex-1 flex items-center justify-center p-6">
                    <div className="text-center max-w-sm">
                        <div className="w-16 h-16 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <AlertCircle size={32} className="text-red-400" />
                        </div>
                        <h2 className="text-xl font-black text-[#03081F] mb-2">Order Not Found</h2>
                        <p className="text-slate-400 text-sm mb-6">{error}</p>
                        <button onClick={() => navigate('/profile')} className="bg-[#03081F] text-white px-6 py-3 rounded-xl font-bold text-sm">
                            Back to My Orders
                        </button>
                    </div>
                </main>
            ) : (
                <main className="flex-1 flex flex-col md:flex-row md:h-[calc(100vh-80px)] overflow-hidden">
                    {/* Left side: Map placeholder */}
                    <div className="h-[250px] md:h-full md:flex-1 bg-slate-200 relative overflow-hidden shrink-0">
                        <img
                            src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1200"
                            className="w-full h-full object-cover grayscale opacity-50"
                            alt="Map"
                        />

                        {/* Animated Delivery Dot - only show when not delivered and not cancelled */}
                        {!isDelivered && !isCancelled && (
                            <motion.div
                                animate={{
                                    x: [0, 50, 100, 50, 0],
                                    y: [0, -20, 30, -10, 0]
                                }}
                                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                                className="absolute top-1/2 left-1/2 w-12 h-12 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
                            >
                                <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white shadow-xl relative z-10 border-2 border-white">
                                    <Bike size={16} />
                                </div>
                            </motion.div>
                        )}

                        {isDelivered && (
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                                <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-xl border-4 border-white">
                                    <CheckCircle2 size={32} />
                                </div>
                            </div>
                        )}

                        {isCancelled && (
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
                                <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-white shadow-xl border-4 border-white">
                                    <AlertCircle size={32} />
                                </div>
                            </div>
                        )}

                        <button
                            onClick={() => navigate('/profile')}
                            className="hidden md:flex absolute top-6 left-6 w-12 h-12 bg-white rounded-2xl shadow-xl items-center justify-center hover:bg-slate-50 transition-all border border-slate-100"
                        >
                            <ChevronLeft size={24} className="text-slate-600" />
                        </button>
                    </div>

                    {/* Right side: Tracking Details */}
                    <aside className="flex-1 md:w-[450px] md:flex-none bg-white md:shadow-2xl z-10 flex flex-col overflow-y-auto no-scrollbar">
                        <div className="p-6 md:p-8 flex-1">
                            <header className="mb-8 md:mb-10">
                                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 border ${
                                    isCancelled
                                        ? 'bg-red-50 text-red-600 border-red-100'
                                        : isDelivered
                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                        : 'bg-orange-50 text-[#FF8A00] border-orange-100'
                                }`}>
                                    <Clock size={12} /> {getEtaLabel()}
                                </div>
                                <h1 className="text-2xl md:text-3xl font-black text-[#03081F] tracking-tight mb-2 uppercase">Tracking Order</h1>
                                <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">#{displayId} from {restaurantName}</p>
                            </header>

                            {/* Status Steps */}
                            <div className="space-y-8 relative mb-12">
                                <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-gray-100" />
                                {steps.map((step, idx) => {
                                    const isStepDone = step.done && !isCancelled;
                                    const isStepCurrent = idx === currentStep && !isDelivered && !isCancelled;
                                    
                                    return (
                                        <div key={step.id} className="flex gap-6 relative z-10">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${isStepDone ? 'bg-[#028643] text-white shadow-lg shadow-green-500/20 scale-105' : isCancelled ? 'bg-red-50 text-red-300' : 'bg-gray-50 text-gray-300'}`}>
                                                <step.icon size={20} />
                                            </div>
                                            <div className="flex flex-col justify-center">
                                                <p className={`font-black text-sm uppercase tracking-wide ${isStepDone ? 'text-[#03081F]' : isCancelled ? 'text-red-300' : 'text-gray-300'}`}>{step.label}</p>
                                                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                                    {isCancelled ? 'Cancelled' : isStepDone ? (isStepCurrent ? 'In Progress' : 'Completed') : 'Pending'}
                                                </p>
                                            </div>
                                            {isStepCurrent && (
                                                <div className="absolute -right-2 top-1/2 -translate-y-1/2">
                                                    <div className="w-2 h-2 bg-[#028643] rounded-full animate-ping" />
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Order Items Summary */}
                            {order && order.order_items.length > 0 && (
                                <div className="bg-slate-50 rounded-2xl p-5 mb-6 border border-slate-100">
                                    <div className="flex items-center gap-2 mb-4">
                                        <ShoppingBag size={14} className="text-slate-400" />
                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Order Items</h4>
                                    </div>
                                    <div className="space-y-2">
                                        {order.order_items.map(item => (
                                            <div key={item.id} className="flex justify-between items-center">
                                                <span className="text-xs font-bold text-slate-700">{item.quantity}x {item.name}</span>
                                                <span className="text-xs font-black text-slate-900">₹{item.subtotal || item.price * item.quantity}</span>
                                            </div>
                                        ))}
                                        <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between">
                                            <span className="text-xs font-black text-slate-500 uppercase">Total</span>
                                            <span className="text-sm font-black text-[#03081F]">₹{order.totalAmount}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Rider Card - only show when order is active, not cancelled, and rider is assigned */}
                            {!isDelivered && !isCancelled && order?.delivery_partner && (
                                <div className="bg-[#03081F] rounded-[2rem] p-6 text-white mb-6 shadow-xl relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 transition-transform group-hover:scale-110" />

                                    <div className="flex items-center gap-4 mb-6 relative">
                                        <div className="w-14 h-14 bg-white/10 rounded-2xl overflow-hidden border border-white/10 ring-4 ring-white/5">
                                            <img 
                                                src={order.delivery_partner.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(order.delivery_partner.fullName)}&background=FF8A00&color=fff`} 
                                                className="w-full h-full object-cover" 
                                                alt={order.delivery_partner.fullName}
                                            />
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#FF8A00] mb-0.5">Your Delivery Hero</p>
                                            <h4 className="text-lg font-black tracking-tight">{order.delivery_partner.fullName}</h4>
                                        </div>
                                        <div className="flex gap-2">
                                            {order.delivery_partner.phone ? (
                                                <a 
                                                    href={`tel:${order.delivery_partner.phone}`} 
                                                    className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-all active:scale-95"
                                                    title="Call Rider"
                                                >
                                                    <Phone size={18} className="text-white" />
                                                </a>
                                            ) : (
                                                <button className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-all active:scale-95">
                                                    <Phone size={18} className="text-white" />
                                                </button>
                                            )}
                                            <button className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-all active:scale-95">
                                                <MessageSquare size={18} className="text-white" />
                                            </button>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                                        <ShieldCheck className="text-green-400 shrink-0 mt-0.5" size={16} />
                                        <p className="text-[10px] font-bold text-white/60 leading-relaxed uppercase tracking-wider">{order.delivery_partner.fullName} is following all BringBite safety protocols for your delivery.</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-6 md:p-8 bg-gray-50 border-t border-gray-100 md:mt-auto space-y-3">
                            {canCancel && (
                                <button
                                    onClick={handleCancelOrder}
                                    className="w-full bg-red-50 text-red-500 py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] border-2 border-red-100 hover:border-red-200 transition-all active:scale-[0.98]"
                                >
                                    Cancel Order
                                </button>
                            )}
                            <button
                                onClick={() => navigate('/profile')}
                                className="w-full bg-white text-[#03081F] py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] border-2 border-gray-100 hover:border-gray-200 transition-all active:scale-[0.98]"
                            >
                                {isDelivered || isCancelled ? 'Back to My Orders' : 'Need Help?'}
                            </button>
                        </div>
                    </aside>
                </main>
            )}
        </div>
    );
};

export default OrderTrackingView;
