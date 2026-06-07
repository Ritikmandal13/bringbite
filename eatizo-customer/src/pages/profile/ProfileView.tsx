import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, CreditCard, Shield,
    LogOut, Package, Heart,
    Plus, Edit2, ChevronRight,
    ShoppingBag, Bell, HelpCircle,
    Settings, Star, Trash2, X, Calendar, UtensilsCrossed, RotateCcw, Check, User as UserIcon, Mail, Phone, Save
} from 'lucide-react';
import Navbar from "../../components/layout/component/Navbar";
import Button from "../../components/ui/component/Button";
import { useUser } from "../../hooks/useUser";
import api from '../../services/api';
import { useAppDispatch } from '../../store/hooks';
import { clearCart, addToCart } from '../../store/slices/cartSlice';
import { Order } from '../../types';

interface SavedAddress {
    id: string;
    type: string;
    address: string;
    deliveryInstructions?: string;
    isDefault: boolean;
}

const ProfileView = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { user, orders, logout, setOrders } = useUser();
    const [reorderingId, setReorderingId] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState('Orders');
    const [addresses, setAddresses] = useState<SavedAddress[]>([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newAddr, setNewAddr] = useState({ type: 'Home', address: '', deliveryInstructions: '' });
    const [addrLoading, setAddrLoading] = useState(false);
    const [subscriptions, setSubscriptions] = useState<any[]>([]);
    const [subsLoading, setSubsLoading] = useState(false);
    const [ordersLoading, setOrdersLoading] = useState(false);

    // Profile editing state
    const [isEditing, setIsEditing] = useState(false);
    const [profileForm, setProfileForm] = useState({ name: '', email: '', phone: '' });
    const [profileSaving, setProfileSaving] = useState(false);
    const [profileMsg, setProfileMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    useEffect(() => {
        if (!user) navigate('/auth');
        else setProfileForm({ name: user.name, email: user.email, phone: user.phone || '' });
    }, [user, navigate]);

    useEffect(() => {
        if (activeTab === 'Orders' && user) fetchOrders();
        if (activeTab === 'Addresses' && user) fetchAddresses();
        if (activeTab === 'Tiffins' && user) fetchSubscriptions();
    }, [activeTab, user]);

    const fetchOrders = async () => {
        setOrdersLoading(true);
        try {
            const res = await api.get('/customer/orders');
            const rawOrders = res.data.data;
            
            // Map backend data to the Order type expected by frontend
            const mappedOrders = rawOrders.map((o: any) => ({
                id: o.id,
                date: o.createdAt,
                restaurant: o.restaurant?.businessName || 'Unknown Restaurant',
                restaurantId: o.restaurantId,
                items: o.order_items.map((oi: any) => ({
                    id: oi.menuItemId || oi.id,
                    name: oi.name,
                    qty: oi.quantity,
                    price: oi.price
                })),
                total: o.totalAmount,
                status: o.status,
                paymentMethod: o.paymentMethod,
                address: o.deliveryAddress,
                deliveryInstructions: o.deliveryInstructions
            }));
            
            setOrders(mappedOrders);
        } catch (e) {
            console.error('Failed to fetch orders:', e);
        } finally {
            setOrdersLoading(false);
        }
    };

    const fetchAddresses = async () => {
        try {
            const res = await api.get('/customer/addresses');
            setAddresses(res.data.data);
        } catch (e) { console.error(e); }
    };

    const handleAddAddress = async () => {
        if (!newAddr.address.trim()) return;
        setAddrLoading(true);
        try {
            await api.post('/customer/addresses', { 
                type: newAddr.type, 
                address: newAddr.address,
                deliveryInstructions: newAddr.deliveryInstructions 
            });
            setNewAddr({ type: 'Home', address: '', deliveryInstructions: '' });
            setShowAddForm(false);
            fetchAddresses();
        } catch (e) { console.error(e); }
        finally { setAddrLoading(false); }
    };

    const handleDeleteAddress = async (id: string) => {
        try {
            await api.delete(`/customer/addresses/${id}`);
            setAddresses(prev => prev.filter(a => a.id !== id));
        } catch (e) { console.error(e); }
    };

    const fetchSubscriptions = async () => {
        setSubsLoading(true);
        try {
            const res = await api.get('/customer/tiffin/my-subscriptions');
            setSubscriptions(res.data.data);
        } catch (e) { console.error(e); }
        finally { setSubsLoading(false); }
    };

    const handlePauseResume = async (id: string, currentStatus: string) => {
        try {
            if (currentStatus === 'ACTIVE') await api.patch(`/customer/tiffin/subscriptions/${id}/pause`);
            else await api.patch(`/customer/tiffin/subscriptions/${id}/resume`);
            fetchSubscriptions();
        } catch (e) { console.error(e); }
    };

    const handleCancelSub = async (id: string) => {
        try {
            await api.delete(`/customer/tiffin/subscriptions/${id}`);
            fetchSubscriptions();
        } catch (e) { console.error(e); }
    };

    const handleCancelOrder = async (orderId: string) => {
        try {
            await api.patch(`/customer/orders/${orderId}/cancel`);
            fetchOrders();
        } catch (e) { console.error('Failed to cancel order:', e); }
    };

    const handleReorder = async (order: Order) => {
        if (!order.restaurantId || !order.items.length) return;
        setReorderingId(order.id);
        try {
            // Clear existing cart first
            dispatch(clearCart());
            // Add all items from the order back to cart
            for (const item of order.items) {
                dispatch(addToCart({
                    item: {
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        qty: item.qty,
                        restaurantId: order.restaurantId,
                    },
                    restaurantId: order.restaurantId,
                }));
            }
            // Navigate to checkout
            navigate('/checkout');
        } catch (e) {
            console.error('Failed to reorder:', e);
        } finally {
            setReorderingId(null);
        }
    };

    const handleTrackOrder = (orderId: string) => {
        navigate(`/order-tracking/${orderId}`);
    };

    const handleSaveProfile = async () => {
        if (!profileForm.name.trim() || !profileForm.email.trim()) {
            setProfileMsg({ type: 'error', text: 'Name and email are required' });
            return;
        }
        setProfileSaving(true);
        setProfileMsg(null);
        try {
            const res = await api.put('/customer/auth/profile', profileForm);
            const updated = res.data.data;
            setUser({ ...user!, name: updated.name, email: updated.email, phone: updated.phone || '' });
            setProfileMsg({ type: 'success', text: 'Profile updated successfully!' });
            setIsEditing(false);
            setTimeout(() => setProfileMsg(null), 3000);
        } catch (e: any) {
            setProfileMsg({ type: 'error', text: e.response?.data?.message || 'Failed to update profile' });
        } finally {
            setProfileSaving(false);
        }
    };

    const handleCancelEdit = () => {
        if (user) setProfileForm({ name: user.name, email: user.email, phone: user.phone || '' });
        setIsEditing(false);
        setProfileMsg(null);
    };

    if (!user) return null;

    const menuItems = [
        { id: 'Orders', icon: Package, count: orders?.length || 0, label: 'My Orders' },
        { id: 'Tiffins', icon: Calendar, count: subscriptions.length, label: 'My Tiffins' },
        { id: 'Favorites', icon: Heart, count: 8, label: 'Favorites' },
        { id: 'Addresses', icon: MapPin, count: addresses.length, label: 'Addresses' },
        { id: 'Payments', icon: CreditCard, count: 2, label: 'Payments' },
        { id: 'Settings', icon: Settings, count: 0, label: 'Account Settings' },
    ];

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] overflow-x-hidden">
            <Navbar />

            <div className="max-w-[1200px] mx-auto px-4 pt-20 lg:pt-44 pb-20">
                <div className="grid lg:grid-cols-12 gap-4 lg:gap-8">

                    {/* LEFT SIDEBAR - PROFILE OVERVIEW */}
                    <div className="lg:col-span-4 space-y-4 lg:space-y-6 w-full min-w-0">
                        {/* Profile Card */}
                        <div className="bg-white rounded-2xl lg:rounded-3xl p-4 lg:p-8 shadow-sm border border-slate-100 flex flex-row lg:flex-col items-center w-full overflow-hidden">
                            <div className="relative group shrink-0">
                                <div className="w-16 h-16 lg:w-28 lg:h-28 bg-gradient-to-br from-[#03081F] to-[#1e293b] rounded-2xl lg:rounded-3xl flex items-center justify-center shadow-xl shadow-slate-200">
                                    <span className="text-2xl lg:text-4xl font-black text-white italic">
                                        {user.name.split(' ').map((n: string) => n[0]).join('')}
                                    </span>
                                </div>
                                <button className="absolute -bottom-1 -right-1 lg:-bottom-2 lg:-right-2 bg-white w-6 h-6 lg:w-10 lg:h-10 rounded-lg lg:rounded-xl shadow-lg border border-slate-100 flex items-center justify-center text-slate-400 hover:text-[#FF8A00] transition-colors group-hover:scale-110">
                                    <Edit2 size={12} className="lg:hidden" />
                                    <Edit2 size={16} className="hidden lg:block" />
                                </button>
                            </div>

                            <div className="ml-4 lg:ml-0 lg:mt-6 text-left lg:text-center flex-1 min-w-0 px-1 lg:px-2">
                                <h2 className="text-xl lg:text-2xl font-black text-[#03081F] tracking-tight truncate">{user.name}</h2>
                                <p className="text-slate-400 font-bold text-xs lg:text-sm mt-0.5 lg:mt-1 truncate">{user.email}</p>
                                <div className="mt-2 lg:mt-4 inline-flex items-center gap-1.5 lg:gap-2 bg-[#FF8A00]/10 px-3 lg:px-4 py-1.5 rounded-full text-[#FF8A00] font-black text-[9px] lg:text-[10px] uppercase tracking-widest whitespace-nowrap">
                                    <Star size={10} fill="currentColor" /> Premium Member
                                </div>
                            </div>
                        </div>

                        {/* DESKTOP NAVIGATION */}
                        <div className="hidden lg:block bg-white rounded-3xl p-4 shadow-sm border border-slate-100">
                            <div className="space-y-1">
                                {menuItems.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveTab(item.id)}
                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all group ${activeTab === item.id
                                            ? 'bg-[#03081F] text-white'
                                            : 'text-slate-600 hover:bg-slate-50 hover:text-[#03081F]'
                                            }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <item.icon size={20} className={activeTab === item.id ? 'text-white' : 'text-slate-400 group-hover:text-[#FF8A00]'} />
                                            <span className="font-black text-[13px] uppercase tracking-wider">{item.label}</span>
                                        </div>
                                        {item.count > 0 && (
                                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-lg ${activeTab === item.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
                                                }`}>
                                                {item.count}
                                            </span>
                                        )}
                                    </button>
                                ))}
                                <div className="h-px bg-slate-100 my-4 mx-2" />
                                <button
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-4 p-4 rounded-2xl text-red-500 hover:bg-red-50 font-black text-[13px] uppercase tracking-wider transition-all"
                                >
                                    <LogOut size={20} />
                                    <span>Sign Out</span>
                                </button>
                            </div>
                        </div>

                        {/* MOBILE NAVIGATION - SCROLLABLE CHIPS */}
                        <div className="lg:hidden flex overflow-x-auto gap-2 scrollbar-hide w-full -mx-1 px-1">
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full font-black text-[10px] uppercase tracking-widest border transition-all ${activeTab === item.id
                                        ? 'bg-[#03081F] text-white border-[#03081F]'
                                        : 'bg-white text-slate-500 border-slate-200'
                                        }`}
                                >
                                    <item.icon size={12} /> {item.id}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* MAIN CONTENT AREA */}
                    <div className="lg:col-span-8 w-full min-w-0">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                transition={{ duration: 0.3 }}
                                className="space-y-4 lg:space-y-6"
                            >
                                {/* Desktop Section Header */}
                                <div className="hidden lg:flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-[#03081F] rounded-2xl flex items-center justify-center text-white shadow-lg">
                                            {(() => {
                                                const Icon = menuItems.find(m => m.id === activeTab)?.icon;
                                                return Icon ? <Icon size={24} /> : null;
                                            })()}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h1 className="text-3xl font-black text-[#03081F] tracking-tighter uppercase truncate">{activeTab}</h1>
                                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest truncate">Manage your profile & activity</p>
                                        </div>
                                    </div>

                                    {activeTab === 'Addresses' && (
                                        <button onClick={() => setShowAddForm(true)} className="bg-[#FF8A00] text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                                            <Plus size={18} /> Add New
                                        </button>
                                    )}
                                </div>

                                {/* Mobile Section Header - Compact text only */}
                                <div className="lg:hidden flex items-center justify-between pt-1">
                                    <h2 className="text-lg font-black text-[#03081F] uppercase tracking-tight truncate pr-4">{activeTab === 'Orders' ? 'My Orders' : activeTab}</h2>
                                    {activeTab === 'Addresses' && (
                                        <button onClick={() => setShowAddForm(true)} className="bg-[#FF8A00] text-white px-3 py-1.5 rounded-xl font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 shrink-0">
                                            <Plus size={12} /> Add
                                        </button>
                                    )}
                                </div>

                                <div className="grid gap-3 lg:gap-6">
                                    {/* ORDERS TAB */}
                                    {activeTab === 'Orders' && (
                                        <div className="space-y-3 lg:space-y-4">
                                            {ordersLoading ? (
                                                <div className="bg-white rounded-2xl p-10 text-center border border-slate-100">
                                                    <p className="text-slate-400 font-bold text-sm">Loading your orders...</p>
                                                </div>
                                            ) : orders && orders.length > 0 ? orders.map((order) => (
                                                <div key={order.id} className="bg-white rounded-2xl lg:rounded-3xl p-4 lg:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                                    <div className="flex flex-row justify-between items-start lg:items-center gap-4 mb-4 lg:mb-6">
                                                        <div className="flex items-center gap-3 lg:gap-4">
                                                            <div className="w-10 h-10 lg:w-14 lg:h-14 bg-slate-50 rounded-xl lg:rounded-2xl flex items-center justify-center border border-slate-100 shrink-0">
                                                                <ShoppingBag size={18} className="text-[#03081F] lg:w-6 lg:h-6" />
                                                            </div>
                                                            <div>
                                                                <h4 className="text-sm lg:text-base font-black text-[#03081F]">{order.restaurant}</h4>
                                                                <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mt-0.5 lg:mt-1">
                                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">#{order.id}</span>
                                                                    <span className="text-slate-300 hidden sm:inline">•</span>
                                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(order.date).toLocaleDateString()}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className={`shrink-0 px-2 lg:px-4 py-1 lg:py-1.5 rounded-full text-[9px] lg:text-[10px] font-black uppercase tracking-widest ${order.status === 'Delivered' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-[#FF8A00]'
                                                            }`}>
                                                            {order.status}
                                                        </div>
                                                    </div>

                                                    <div className="bg-slate-50/50 rounded-xl lg:rounded-2xl p-3 lg:p-4 flex flex-col sm:flex-row gap-3 lg:gap-4 sm:items-center justify-between border border-slate-50">
                                                        <div className="flex items-center gap-2 text-[11px] lg:text-xs font-bold text-slate-600">
                                                            <span>{order.items.length} items</span>
                                                            <span className="text-slate-200">|</span>
                                                            <span className="text-[#03081F] font-black">₹{order.total}</span>
                                                        </div>
                                                        <div className="flex gap-2 lg:gap-3 w-full sm:w-auto">
                                                            <button
                                                                onClick={() => handleReorder(order)}
                                                                disabled={reorderingId === order.id}
                                                                className="flex-1 sm:flex-none text-[10px] lg:text-[11px] font-black uppercase tracking-wider text-[#03081F] hover:text-[#FF8A00] transition-colors py-2 flex items-center justify-center gap-1.5 disabled:opacity-50"
                                                            >
                                                                <RotateCcw size={12} className={reorderingId === order.id ? 'animate-spin' : ''} />
                                                                {reorderingId === order.id ? 'Adding...' : 'Reorder'}
                                                            </button>
                                                            {(order.status === 'PENDING' || order.status === 'PLACED') && (
                                                                <button
                                                                    onClick={() => handleCancelOrder(order.id)}
                                                                    className="flex-1 sm:flex-none text-[10px] lg:text-[11px] font-black uppercase tracking-wider text-red-500 bg-white px-3 lg:px-4 py-2 rounded-lg lg:rounded-xl shadow-sm border border-red-100 hover:bg-red-50 transition-all"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            )}
                                                            {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' ? (
                                                                <button
                                                                    onClick={() => handleTrackOrder(order.id)}
                                                                    className="flex-1 sm:flex-none text-[10px] lg:text-[11px] font-black uppercase tracking-wider text-[#FF8A00] bg-white px-3 lg:px-4 py-2 rounded-lg lg:rounded-xl shadow-sm border border-slate-100 hover:border-[#FF8A00] transition-all"
                                                                >
                                                                    Track Order
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    onClick={() => handleTrackOrder(order.id)}
                                                                    className="flex-1 sm:flex-none text-[10px] lg:text-[11px] font-black uppercase tracking-wider text-slate-500 bg-white px-3 lg:px-4 py-2 rounded-lg lg:rounded-xl shadow-sm border border-slate-100 hover:border-slate-300 transition-all"
                                                                >
                                                                    View Details
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )) : (
                                                <div className="bg-white rounded-2xl lg:rounded-3xl p-8 lg:p-12 text-center border border-slate-100">
                                                    <div className="w-16 h-16 lg:w-20 lg:h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4 lg:mb-6">
                                                        <ShoppingBag size={24} className="text-slate-200 lg:w-8 lg:h-8" />
                                                    </div>
                                                    <h3 className="text-lg lg:text-xl font-black text-[#03081F] mb-1 lg:mb-2 uppercase italic">No Orders Yet</h3>
                                                    <p className="text-gray-400 font-bold text-xs lg:text-sm mb-6 lg:mb-8">Hungry? Explore some delicious food!</p>
                                                    <Button variant="primary" onClick={() => navigate('/')}>Find Food</Button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* TIFFIN SUBSCRIPTIONS TAB */}
                                    {activeTab === 'Tiffins' && (
                                        <div className="space-y-3 lg:space-y-4">
                                            {subsLoading ? (
                                                <div className="bg-white rounded-2xl p-10 text-center border border-slate-100">
                                                    <p className="text-slate-400 font-bold text-sm">Loading subscriptions...</p>
                                                </div>
                                            ) : subscriptions.length > 0 ? subscriptions.map((sub) => (
                                                <div key={sub.id} className="bg-white rounded-2xl lg:rounded-3xl p-4 lg:p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                                    <div className="flex items-start justify-between gap-4 mb-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="w-10 h-10 lg:w-12 lg:h-12 bg-orange-50 rounded-xl flex items-center justify-center shrink-0">
                                                                <UtensilsCrossed size={18} className="text-[#FF8A00]" />
                                                            </div>
                                                            <div>
                                                                <h4 className="text-sm lg:text-base font-black text-[#03081F]">{sub.restaurant?.businessName}</h4>
                                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                                                                    {sub.plan} • {sub.mealSlot}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <span className={`shrink-0 px-2.5 py-1 rounded-full text-[9px] lg:text-[10px] font-black uppercase tracking-widest ${
                                                            sub.status === 'ACTIVE' ? 'bg-green-50 text-green-600' :
                                                            sub.status === 'PAUSED' ? 'bg-yellow-50 text-yellow-600' :
                                                            'bg-red-50 text-red-500'
                                                        }`}>
                                                            {sub.status}
                                                        </span>
                                                    </div>

                                                    <div className="bg-slate-50 rounded-xl p-3 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                                                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-bold text-slate-500">
                                                            <span>₹{sub.totalAmount}</span>
                                                            <span className="text-slate-300">|</span>
                                                            <span>Ends {new Date(sub.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                                        </div>
                                                        {sub.status !== 'CANCELLED' && (
                                                            <div className="flex gap-2 w-full sm:w-auto">
                                                                <button
                                                                    onClick={() => handlePauseResume(sub.id, sub.status)}
                                                                    className="flex-1 sm:flex-none text-[10px] font-black uppercase tracking-wider text-[#03081F] bg-white px-3 py-2 rounded-lg border border-slate-200 hover:border-[#FF8A00] hover:text-[#FF8A00] transition-all"
                                                                >
                                                                    {sub.status === 'ACTIVE' ? 'Pause' : 'Resume'}
                                                                </button>
                                                                <button
                                                                    onClick={() => handleCancelSub(sub.id)}
                                                                    className="flex-1 sm:flex-none text-[10px] font-black uppercase tracking-wider text-red-500 bg-white px-3 py-2 rounded-lg border border-red-100 hover:bg-red-50 transition-all"
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )) : (
                                                <div className="bg-white rounded-2xl p-10 text-center border border-slate-100">
                                                    <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                                        <Calendar size={24} className="text-[#FF8A00]" />
                                                    </div>
                                                    <h3 className="text-lg font-black text-[#03081F] mb-1 uppercase italic">No Subscriptions Yet</h3>
                                                    <p className="text-gray-400 font-bold text-xs mb-6">Subscribe to a tiffin service for daily meals</p>
                                                    <Button variant="primary" onClick={() => navigate('/tiffins')}>Explore Tiffins</Button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* ADDRESSES TAB */}
                                    {activeTab === 'Addresses' && (
                                        <div className="space-y-3 lg:space-y-4">
                                            {/* Add Address Form */}
                                            {showAddForm && (
                                                <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <h4 className="font-black text-sm text-[#03081F] uppercase tracking-wider">New Address</h4>
                                                        <button onClick={() => setShowAddForm(false)}><X size={18} className="text-slate-400" /></button>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        {['Home', 'Work', 'Gym', 'Other'].map(t => (
                                                            <button key={t} onClick={() => setNewAddr(p => ({ ...p, type: t }))}
                                                                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all ${newAddr.type === t ? 'bg-[#FF8A00]/10 border-[#FF8A00] text-[#FF8A00]' : 'border-slate-200 text-slate-500'}`}>
                                                                {t}
                                                            </button>
                                                        ))}
                                                    </div>
                                                    <textarea
                                                        value={newAddr.address}
                                                        onChange={e => setNewAddr(p => ({ ...p, address: e.target.value }))}
                                                        placeholder="Enter full address..."
                                                        rows={2}
                                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#FF8A00] resize-none"
                                                    />
                                                    <input
                                                        value={newAddr.deliveryInstructions}
                                                        onChange={e => setNewAddr(p => ({ ...p, deliveryInstructions: e.target.value }))}
                                                        placeholder="Delivery Instructions (Optional)"
                                                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#FF8A00]"
                                                    />
                                                    <button onClick={handleAddAddress} disabled={addrLoading}
                                                        className="w-full py-3 bg-[#03081F] text-white rounded-xl font-bold text-sm disabled:opacity-50">
                                                        {addrLoading ? 'Saving...' : 'Save Address'}
                                                    </button>
                                                </div>
                                            )}

                                            {/* Address List */}
                                            <div className="grid md:grid-cols-2 gap-3 lg:gap-4">
                                                {addresses.length > 0 ? addresses.map((addr) => (
                                                    <div key={addr.id} className="bg-white rounded-2xl lg:rounded-3xl p-4 lg:p-6 border border-slate-100 shadow-sm relative group hover:border-[#FF8A00]/30 transition-all">
                                                        <div className="flex items-center gap-3 mb-3">
                                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${addr.type === 'Home' ? 'bg-blue-50 text-blue-500' : 'bg-purple-50 text-purple-500'}`}>
                                                                <MapPin size={18} />
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <div className="flex items-center gap-2">
                                                                    <h4 className="text-sm font-black text-[#03081F] uppercase italic">{addr.type}</h4>
                                                                    {addr.isDefault && <span className="text-[8px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Default</span>}
                                                                </div>
                                                            </div>
                                                            <button onClick={() => handleDeleteAddress(addr.id)} className="p-1.5 text-slate-300 hover:text-red-500 transition-colors">
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                        <p className="text-slate-500 text-xs font-medium leading-relaxed">{addr.address}</p>
                                                        {addr.deliveryInstructions && (
                                                            <div className="mt-3 pt-3 border-t border-slate-100">
                                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Instructions:</p>
                                                                <p className="text-xs text-slate-600 italic">"{addr.deliveryInstructions}"</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                )) : (
                                                    !showAddForm && (
                                                        <div className="col-span-2 bg-white rounded-2xl p-10 text-center border border-slate-100">
                                                            <MapPin size={32} className="text-slate-200 mx-auto mb-3" />
                                                            <p className="text-slate-400 font-bold text-sm mb-4">No saved addresses yet</p>
                                                            <button onClick={() => setShowAddForm(true)} className="text-primary font-bold text-sm hover:underline">+ Add your first address</button>
                                                        </div>
                                                    )
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* FAVORITES (MOCKED) */}
                                    {activeTab === 'Favorites' && (
                                        <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 lg:gap-4">
                                            {[1, 2, 3, 4].map((i) => (
                                                <div key={i} className="bg-white rounded-2xl lg:rounded-3xl overflow-hidden border border-slate-100 shadow-sm group">
                                                    <div className="relative h-28 lg:h-40 overflow-hidden">
                                                        <img
                                                            src={`https://images.unsplash.com/photo-${1550000000000 + i}?auto=format&fit=crop&w=400&q=80`}
                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                            alt="favorite"
                                                        />
                                                        <button className="absolute top-2 right-2 w-7 h-7 lg:w-8 lg:h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-red-500 shadow-lg">
                                                            <Heart size={14} fill="currentColor" />
                                                        </button>
                                                    </div>
                                                    <div className="p-3 lg:p-4">
                                                        <h4 className="font-black text-[#03081F] uppercase italic text-xs lg:text-sm truncate">Paradise Kitchen {i}</h4>
                                                        <div className="flex items-center justify-between mt-1.5 lg:mt-2">
                                                            <span className="text-[9px] lg:text-[11px] font-bold text-slate-400 truncate pr-1">North Indian • 30m</span>
                                                            <div className="flex items-center gap-0.5 lg:gap-1 bg-green-50 px-1.5 py-0.5 rounded text-green-600 font-bold text-[9px] lg:text-[10px] shrink-0">
                                                                4.5 <Star size={8} fill="currentColor" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* PAYMENTS MOCK */}
                                    {activeTab === 'Payments' && (
                                        <div className="space-y-3 lg:space-y-4">
                                            <div className="bg-[#03081F] text-white rounded-2xl lg:rounded-[2rem] p-5 lg:p-8 shadow-xl shadow-blue-900/10 relative overflow-hidden">
                                                <div className="absolute top-0 right-0 w-48 lg:w-64 h-48 lg:h-64 bg-white/5 rounded-full blur-2xl lg:blur-3xl -mr-24 lg:-mr-32 -mt-24 lg:-mt-32" />
                                                <div className="flex justify-between items-start mb-8 lg:mb-12 relative z-10">
                                                    <div className="w-10 h-10 lg:w-12 lg:h-12 bg-white/10 rounded-xl flex items-center justify-center">
                                                        <CreditCard size={20} className="lg:w-6 lg:h-6" />
                                                    </div>
                                                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-4 lg:h-6 brightness-0 invert" alt="visa" />
                                                </div>
                                                <div className="space-y-3 lg:space-y-4 relative z-10">
                                                    <p className="text-base lg:text-xl font-bold tracking-[0.2em] lg:tracking-[0.3em] font-mono">**** **** **** 8852</p>
                                                    <div className="flex justify-between items-end">
                                                        <div>
                                                            <p className="text-[9px] lg:text-[10px] text-white/40 uppercase font-black mb-0.5 lg:mb-1">Card Holder</p>
                                                            <p className="text-xs lg:text-sm font-bold uppercase truncate max-w-[120px] lg:max-w-[200px]">{user.name}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-[9px] lg:text-[10px] text-white/40 uppercase font-black mb-0.5 lg:mb-1">Expires</p>
                                                            <p className="text-xs lg:text-sm font-bold">12/28</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <button className="w-full py-3 lg:py-4 border-2 border-dashed border-slate-200 rounded-2xl lg:rounded-3xl text-slate-400 text-xs lg:text-sm font-bold flex items-center justify-center gap-2 hover:border-[#FF8A00] hover:text-[#FF8A00] transition-all">
                                                <Plus size={16} className="lg:w-[18px] lg:h-[18px]" /> Add Payment Method
                                            </button>
                                        </div>
                                    )}

                                    {/* ACCOUNT SETTINGS - EDITABLE PROFILE */}
                                    {activeTab === 'Settings' && (
                                        <div className="space-y-4 lg:space-y-6">
                                            {/* Profile Edit Card */}
                                            <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-8 border border-slate-100 shadow-sm">
                                                <div className="flex items-center justify-between mb-6">
                                                    <h3 className="text-xs lg:text-sm font-black text-[#03081F] uppercase tracking-widest">Personal Information</h3>
                                                    {!isEditing ? (
                                                        <button onClick={() => setIsEditing(true)} className="flex items-center gap-1.5 text-[#FF8A00] font-bold text-xs hover:bg-orange-50 px-3 py-1.5 rounded-lg transition-all">
                                                            <Edit2 size={14} /> Edit
                                                        </button>
                                                    ) : (
                                                        <button onClick={handleCancelEdit} className="flex items-center gap-1.5 text-slate-400 font-bold text-xs hover:bg-slate-50 px-3 py-1.5 rounded-lg transition-all">
                                                            <X size={14} /> Cancel
                                                        </button>
                                                    )}
                                                </div>

                                                {profileMsg && (
                                                    <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-bold flex items-center gap-2 ${profileMsg.type === 'success' ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-500 border border-red-100'}`}>
                                                        {profileMsg.type === 'success' ? <Check size={16} /> : <X size={16} />}
                                                        {profileMsg.text}
                                                    </div>
                                                )}

                                                <div className="space-y-4">
                                                    {/* Name */}
                                                    <div>
                                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Full Name</label>
                                                        <div className="relative">
                                                            <UserIcon size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                                            <input
                                                                value={profileForm.name}
                                                                onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))}
                                                                disabled={!isEditing}
                                                                className={`w-full pl-11 pr-4 py-3.5 rounded-xl text-sm font-bold transition-all ${isEditing ? 'bg-slate-50 border-2 border-slate-200 focus:border-[#FF8A00] focus:outline-none text-[#03081F]' : 'bg-slate-50/50 border border-slate-100 text-[#03081F] cursor-default'}`}
                                                            />
                                                        </div>
                                                    </div>
                                                    {/* Email */}
                                                    <div>
                                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Email Address</label>
                                                        <div className="relative">
                                                            <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                                            <input
                                                                type="email"
                                                                value={profileForm.email}
                                                                onChange={e => setProfileForm(p => ({ ...p, email: e.target.value }))}
                                                                disabled={!isEditing}
                                                                className={`w-full pl-11 pr-4 py-3.5 rounded-xl text-sm font-bold transition-all ${isEditing ? 'bg-slate-50 border-2 border-slate-200 focus:border-[#FF8A00] focus:outline-none text-[#03081F]' : 'bg-slate-50/50 border border-slate-100 text-[#03081F] cursor-default'}`}
                                                            />
                                                        </div>
                                                    </div>
                                                    {/* Phone */}
                                                    <div>
                                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 block">Phone Number</label>
                                                        <div className="relative">
                                                            <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                                                            <input
                                                                type="tel"
                                                                value={profileForm.phone}
                                                                onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))}
                                                                disabled={!isEditing}
                                                                placeholder={isEditing ? 'Enter phone number' : 'Not set'}
                                                                className={`w-full pl-11 pr-4 py-3.5 rounded-xl text-sm font-bold transition-all ${isEditing ? 'bg-slate-50 border-2 border-slate-200 focus:border-[#FF8A00] focus:outline-none text-[#03081F] placeholder:text-slate-300' : 'bg-slate-50/50 border border-slate-100 text-[#03081F] cursor-default'}`}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                {isEditing && (
                                                    <div className="mt-6 flex gap-3">
                                                        <button
                                                            onClick={handleSaveProfile}
                                                            disabled={profileSaving}
                                                            className="flex-1 py-3.5 bg-[#03081F] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#0a1235] disabled:opacity-50 transition-all shadow-lg shadow-slate-200"
                                                        >
                                                            <Save size={16} />
                                                            {profileSaving ? 'Saving...' : 'Save Changes'}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Other Settings Links */}
                                            <div className="bg-white rounded-2xl lg:rounded-3xl p-4 lg:p-8 border border-slate-100 shadow-sm">
                                                <h3 className="text-xs lg:text-sm font-black text-[#03081F] uppercase tracking-widest mb-4 lg:mb-6">More Settings</h3>
                                                <div className="space-y-2 lg:space-y-4">
                                                    {[
                                                        { label: 'Notifications', desc: 'Manage your alerts and updates', icon: Bell },
                                                        { label: 'Privacy & Security', desc: 'Secure your account data', icon: Shield },
                                                        { label: 'Help & Support', desc: 'Get assistance from our team', icon: HelpCircle },
                                                    ].map((item) => (
                                                        <button key={item.label} className="w-full flex items-center justify-between p-3 lg:p-4 rounded-xl lg:rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100 group">
                                                            <div className="flex items-center gap-3 lg:gap-4 text-left min-w-0 pr-4">
                                                                <div className="w-9 h-9 lg:w-10 lg:h-10 bg-slate-50 lg:bg-slate-100 rounded-lg lg:rounded-xl flex items-center justify-center text-slate-500 shrink-0 group-hover:bg-white group-hover:shadow-sm transition-all">
                                                                    <item.icon size={16} className="lg:w-[18px] lg:h-[18px]" />
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <p className="text-xs lg:text-sm font-bold text-[#03081F] truncate">{item.label}</p>
                                                                    <p className="text-[10px] lg:text-[11px] text-slate-400 font-medium truncate">{item.desc}</p>
                                                                </div>
                                                            </div>
                                                            <ChevronRight size={16} className="text-slate-300 shrink-0" />
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </AnimatePresence>

                        {/* MOBILE SIGN OUT - Bottom of page */}
                        <div className="lg:hidden mt-8 mb-4">
                            <button
                                onClick={handleLogout}
                                className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl text-red-500 hover:bg-red-50 bg-white border border-red-100 font-bold text-sm shadow-sm transition-all"
                            >
                                <LogOut size={16} />
                                <span>Sign Out</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="lg:hidden h-24" /> {/* Mobile bottom nav spacer */}
        </div>
    );
};

export default ProfileView;
