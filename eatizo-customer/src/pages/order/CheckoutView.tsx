import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, CreditCard, Wallet, Smartphone, ChevronLeft, ChevronRight, Tag, ShieldCheck, Clock, IndianRupee, ShoppingBag, Home, Briefcase, Dumbbell, Check } from 'lucide-react';
import Navbar from "../../components/layout/component/Navbar";
import Button from "../../components/ui/component/Button";
import { useCart } from "../../hooks/useCart";
import { useUser } from "../../hooks/useUser";
import { useLocationStore } from "../../hooks/useLocationStore";
import api from "../../services/api";

interface SavedAddr {
    id: string;
    type: string;
    address: string;
    deliveryInstructions?: string;
    isDefault: boolean;
}

const CheckoutView = () => {
    const navigate = useNavigate();
    const {
        cart,
        cartTotal,
        clearCart,
        updateQty,
        removeItem,
        amountToFreeDelivery
    } = useCart();
    const { user, placeOrder } = useUser();
    const { address: locationAddress, deliveryInstructions: locationInstructions, openLocationModal, setLocation } = useLocationStore();

    const [selectedPayment, setSelectedPayment] = useState('UPI');
    const [couponCode, setCouponCode] = useState('');
    const [isApplying, setIsApplying] = useState(false);
    const [discount, setDiscount] = useState(0);
    const [isPlaced, setIsPlaced] = useState(false);
    const [newOrderId, setNewOrderId] = useState<string | number | null>(null);
    const [isPlacing, setIsPlacing] = useState(false);
    const [orderError, setOrderError] = useState<string | null>(null);

    // Saved addresses from backend
    const [savedAddresses, setSavedAddresses] = useState<SavedAddr[]>([]);
    const [selectedAddrId, setSelectedAddrId] = useState<string | null>(null);

    // Derived: the effective address to use for the order
    const selectedSaved = savedAddresses.find(a => a.id === selectedAddrId);
    const effectiveAddress = selectedSaved?.address || locationAddress;
    const effectiveInstructions = selectedSaved?.deliveryInstructions || locationInstructions;

    // Some simple bill math. Tax is hardcoded at 5% for now.
    const deliveryFee = (cart.length === 0 || amountToFreeDelivery === 0) ? 0 : 35;
    const tax = cartTotal * 0.05;
    const total = cartTotal + deliveryFee + tax - discount;

    // Fetch saved addresses from backend on mount
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            api.get('/customer/addresses')
                .then(res => {
                    const addrs: SavedAddr[] = res.data.data || [];
                    setSavedAddresses(addrs);
                    // Auto-select the default address if no global location is set
                    if (!locationAddress && addrs.length > 0) {
                        const defaultAddr = addrs.find(a => a.isDefault) || addrs[0];
                        setSelectedAddrId(defaultAddr.id);
                    }
                })
                .catch(err => console.error('Failed to load addresses:', err));
        }
    }, [locationAddress]);

    // Safety check: if they somehow landed here with nothing in the cart, kick them back home.
    useEffect(() => {
        if (cart.length === 0 && !isPlaced) {
            navigate('/');
        }
    }, [cart.length, isPlaced, navigate]);

    const handleSelectSavedAddress = (addr: SavedAddr) => {
        setSelectedAddrId(addr.id);
        // Also update global location store so the rest of the app is consistent
        setLocation(addr.address, 0, 0, addr.deliveryInstructions);
    };

    const handleApplyCoupon = () => {
        setIsApplying(true);
        setTimeout(() => {
            if (couponCode.toUpperCase() === 'BRINGBITE25') {
                setDiscount(cartTotal * 0.25);
            } else {
                alert('Invalid Coupon Code. Try BRINGBITE25');
            }
            setIsApplying(false);
        }, 800);
    };

    const handlePlaceOrder = async () => {
        if (cart.length === 0) return;

        if (!effectiveAddress) {
            openLocationModal();
            return;
        }

        setIsPlacing(true);
        setOrderError(null);

        try {
            const restaurantId = String(cart[0]?.restaurantId || '');

            const response = await api.post('/customer/orders', {
                restaurantId,
                customerName: user?.name || 'Guest',
                customerPhone: user?.phone || '9999999999',
                customerAddress: effectiveAddress,
                deliveryInstructions: effectiveInstructions || undefined,
                items: cart.map((item: any) => ({
                    menuItemId: String(item.id),
                    qty: item.qty
                })),
                paymentMethod: selectedPayment
            });

            const orderId = response.data.data.orderNumber;
            setNewOrderId(orderId);
            setIsPlaced(true);
            clearCart();
        } catch (err: any) {
            setOrderError(err?.response?.data?.message || 'Failed to place order. Please try again.');
        } finally {
            setIsPlacing(false);
        }
    };

    // Success screen - keeping it separate from the main form logic
    if (isPlaced) {
        return (
            <div className="h-screen bg-[#F8F9FA] flex flex-col overflow-hidden">
                <Navbar />
                <main className="flex-1 flex items-center justify-center p-6 text-center">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="max-w-sm w-full bg-white rounded-[2.5rem] p-10 shadow-2xl border border-slate-100"
                    >
                        <div className="w-20 h-20 bg-emerald-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-100">
                            <ShieldCheck size={40} />
                        </div>
                        <h2 className="text-3xl font-semibold text-slate-900 mb-2 tracking-tight">Order Placed!</h2>
                        <p className="text-slate-500 font-medium text-sm mb-10 leading-relaxed">Order #{newOrderId} is being prepared. Set the table!</p>
                        <Button variant="primary" fullWidth className="py-4 rounded-xl" onClick={() => navigate(`/order-tracking/${newOrderId}`)}>Track Order</Button>
                        <button onClick={() => navigate('/')} className="mt-4 text-[10px] font-semibold uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">Go back home</button>
                    </motion.div>
                </main>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
            {/* Desktop Nav */}
            <div className="hidden md:block">
                <Navbar />
            </div>
            {/* Spacer to push content below fixed navbar on desktop */}
            <div className="hidden md:block h-[100px] shrink-0" />

            {/* Mobile Header - keeping this clean and focused */}
            <header className="md:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-4 sticky top-0 z-50 shrink-0">
                <button
                    onClick={() => {
                        if (window.history.length > 2) {
                            navigate(-1);
                        } else {
                            navigate('/');
                        }
                    }}
                    className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center -ml-2 transition-colors"
                >
                    <ChevronLeft size={24} className="text-[#03081F]" />
                </button>
                <h1 className="text-lg font-black text-[#03081F]">Checkout</h1>
            </header>

            <main className="flex-1 max-w-[1440px] mx-auto w-full px-4 md:px-6 py-4 flex flex-col relative mb-24 md:mb-0">
                <header className="hidden md:flex items-center gap-4 border-b border-slate-200 pb-3 mb-4">
                    <button
                        onClick={() => navigate(-1)}
                        className="w-10 h-10 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-all group"
                    >
                        <ChevronLeft size={20} className="text-slate-400 group-hover:text-primary transition-colors" />
                    </button>
                    <div className="flex-1">
                        <h1 className="text-2xl font-semibold text-slate-800 tracking-tight">Checkout</h1>
                    </div>
                </header>

                <div className="flex-1 flex flex-col lg:flex-row gap-6 pb-10 md:pb-0">
                    {/* Left Flow: Cart info, Address and Payment selection */}
                    <div className="flex-1 space-y-6 md:overflow-y-auto md:pr-4 no-scrollbar">
                        {/* Cart Inventory */}
                        <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                            <div className="flex items-center gap-2 px-6 py-4 bg-slate-50/50 border-b border-slate-100">
                                <ShoppingBag className="text-orange-500" size={16} />
                                <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-900">Items ({cart.length})</h3>
                            </div>

                            <div className="px-6 divide-y divide-slate-100">
                                {cart.length > 0 ? cart.map((item: any) => (
                                    <div key={item.id} className="py-5 flex gap-4 items-center">
                                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-50 shrink-0 border border-slate-100 shadow-sm font-bold">
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start mb-2">
                                                <h4 className="text-sm font-bold text-slate-800 truncate pr-2">{item.name}</h4>
                                                <p className="text-sm font-black text-slate-900 whitespace-nowrap">₹{item.price * item.qty}</p>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3 bg-slate-100 rounded-xl px-2.5 py-1.5 border border-slate-200/50">
                                                    <button onClick={() => updateQty(item.id, -1)} className="text-slate-500 hover:text-primary transition-colors text-base font-black w-5 text-center leading-none">-</button>
                                                    <span className="text-xs font-black min-w-[16px] text-center text-slate-900">{item.qty}</span>
                                                    <button onClick={() => updateQty(item.id, 1)} className="text-slate-500 hover:text-primary transition-colors text-base font-black w-5 text-center leading-none">+</button>
                                                </div>
                                                <button onClick={() => removeItem(item.id)} className="text-[10px] font-black text-red-500 hover:text-red-600 uppercase tracking-widest transition-colors bg-red-50 px-3 py-1.5 rounded-lg border border-red-100">
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="py-20 text-center">
                                        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <ShoppingBag size={24} className="text-slate-300" />
                                        </div>
                                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Cart is empty</p>
                                    </div>
                                )}
                            </div>
                        </section>

                        <div className="grid lg:grid-cols-2 gap-6">
                            {/* Address Section */}
                            <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                                <div className="flex items-center justify-between px-6 py-4 bg-slate-50/50 border-b border-slate-100">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="text-blue-500" size={16} />
                                        <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-900">Delivery Address</h3>
                                    </div>
                                    <button onClick={openLocationModal} className="text-[10px] font-black text-primary hover:underline">+ NEW</button>
                                </div>
                                <div className="p-5 space-y-3">
                                    {/* Saved addresses from backend */}
                                    {savedAddresses.length > 0 && savedAddresses.map((addr) => {
                                        const isSelected = selectedAddrId === addr.id;
                                        const TypeIcon = addr.type === 'Home' ? Home : addr.type === 'Work' ? Briefcase : addr.type === 'Gym' ? Dumbbell : MapPin;
                                        return (
                                            <button
                                                key={addr.id}
                                                onClick={() => handleSelectSavedAddress(addr)}
                                                className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                                                    isSelected
                                                        ? 'border-primary bg-primary/[0.02]'
                                                        : 'border-slate-100 hover:border-slate-200'
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${isSelected ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'}`}>
                                                        <TypeIcon size={16} />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="flex items-center gap-2 mb-1">
                                                            <span className="text-xs font-black text-slate-800 uppercase">{addr.type}</span>
                                                            {addr.isDefault && <span className="text-[8px] font-black text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">Default</span>}
                                                            {isSelected && <Check size={14} className="text-primary ml-auto shrink-0" />}
                                                        </div>
                                                        <p className="text-[11px] text-slate-500 leading-relaxed line-clamp-2">{addr.address}</p>
                                                        {addr.deliveryInstructions && (
                                                            <p className="text-[10px] text-slate-400 italic mt-1">"{addr.deliveryInstructions}"</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        );
                                    })}

                                    {/* Current location (if set and not from saved) */}
                                    {locationAddress && !selectedAddrId && (
                                        <div className="p-4 rounded-2xl border-2 border-primary bg-primary/[0.02]">
                                            <div className="flex justify-between items-center mb-1.5">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-primary">Current Location</span>
                                                <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shadow-md">
                                                    <div className="w-2 h-2 rounded-full bg-white"></div>
                                                </div>
                                            </div>
                                            <p className="text-xs font-bold text-slate-700 leading-relaxed">{locationAddress}</p>
                                            {locationInstructions && (
                                                <div className="mt-2 pt-2 border-t border-primary/10">
                                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">Instructions</p>
                                                    <p className="text-xs text-slate-600 italic">"{locationInstructions}"</p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* No address at all */}
                                    {savedAddresses.length === 0 && !locationAddress && (
                                        <button
                                            onClick={openLocationModal}
                                            className="w-full p-4 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 text-xs font-bold flex items-center justify-center gap-2 hover:border-primary hover:text-primary transition-all"
                                        >
                                            <MapPin size={16} />
                                            Set Delivery Address
                                        </button>
                                    )}
                                </div>
                            </section>

                            {/* Payment Section */}
                            <section className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                                <div className="flex items-center gap-2 px-6 py-4 bg-slate-50/50 border-b border-slate-100">
                                    <Wallet className="text-emerald-500" size={16} />
                                    <h3 className="text-[11px] font-bold uppercase tracking-widest text-slate-900">Payment</h3>
                                </div>
                                <div className="p-5 grid grid-cols-2 gap-4">
                                    {[
                                        { id: 'UPI', icon: Smartphone, label: 'UPI' },
                                        { id: 'Card', icon: CreditCard, label: 'Card' },
                                        { id: 'Wallet', icon: Wallet, label: 'Wallet' },
                                        { id: 'Cash', icon: IndianRupee, label: 'Cash' },
                                    ].map((method: any) => (
                                        <button
                                            key={method.id}
                                            onClick={() => setSelectedPayment(method.id)}
                                            className={`p-4 rounded-2xl border-2 flex flex-col items-center justify-center gap-3 transition-all ${selectedPayment === method.id ? 'border-primary bg-primary/[0.02]' : 'border-slate-100 bg-white hover:border-slate-200'}`}
                                        >
                                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${selectedPayment === method.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-slate-100 text-slate-400'}`}>
                                                <method.icon size={20} />
                                            </div>
                                            <span className="font-black text-[10px] text-slate-800 uppercase tracking-widest">{method.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>

                    {/* Right Sticky Summary - Visible on Desktop, Part of Scroll on Mobile */}
                    {/* Note: Compacted this card significantly to fit on laptop screens without scrolling */}
                    <aside className="w-full lg:w-[360px] shrink-0 lg:sticky lg:top-[100px] h-fit">
                        <div className="bg-[#03081F] rounded-[2rem] p-6 text-white shadow-2xl flex flex-col border border-white/5">
                            <header className="flex items-center justify-between mb-5 pb-4 border-b border-white/10">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary">Summary</p>
                                    <h3 className="text-lg font-bold tracking-tight italic">Statement</h3>
                                </div>
                                <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-xl backdrop-blur-md border border-white/10">
                                    <Clock size={12} className="text-primary" />
                                    <span className="text-[10px] font-black text-white">~35 MINS</span>
                                </div>
                            </header>

                            {/* Promo Code section */}
                            <div className="flex gap-2 mb-5 bg-white/5 p-1 rounded-xl border border-white/10 ring-1 ring-inset ring-white/5 focus-within:ring-primary/50 transition-all">
                                <input
                                    type="text"
                                    placeholder="HAVE A PROMO?"
                                    value={couponCode}
                                    onChange={(e) => setCouponCode(e.target.value)}
                                    className="bg-transparent border-none pl-3 flex-1 text-[10px] font-black uppercase tracking-widest placeholder:text-white/20 focus:ring-0"
                                />
                                <button
                                    onClick={handleApplyCoupon}
                                    disabled={isApplying || !couponCode}
                                    className="bg-primary hover:bg-white text-[#03081F] text-[9px] font-black uppercase tracking-widest px-4 py-2.5 rounded-lg transition-all disabled:opacity-20 shadow-lg shadow-primary/20 active:scale-95"
                                >
                                    {isApplying ? '...' : (discount > 0 ? '✓' : 'Apply')}
                                </button>
                            </div>

                            {/* Bill Breakdown */}
                            <div className="space-y-2.5 mb-5">
                                <div className="flex justify-between items-center px-1">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Item Total</span>
                                    <span className="text-sm font-bold">₹{cartTotal}</span>
                                </div>
                                <div className="flex justify-between items-center px-1">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Delivery</span>
                                    <span className={`text-sm font-bold ${deliveryFee === 0 ? 'text-primary' : 'text-white'}`}>{deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}</span>
                                </div>
                                <div className="flex justify-between items-center px-1 pb-3 border-b border-white/10">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-white/40">Taxes</span>
                                    <span className="text-sm font-bold">₹{tax.toFixed(0)}</span>
                                </div>
                                {discount > 0 && (
                                    <div className="flex justify-between items-center px-1 text-primary">
                                        <span className="text-[10px] font-black uppercase tracking-widest">Savings</span>
                                        <span className="text-sm font-black">−₹{discount.toFixed(0)}</span>
                                    </div>
                                )}
                            </div>

                            {/* Threshold nudge - helps increase average order value */}
                            {amountToFreeDelivery > 0 && (
                                <div className="mb-5 py-2.5 px-3 bg-primary/10 rounded-xl border border-primary/20 flex items-center gap-2">
                                    <Tag className="text-primary" size={12} />
                                    <p className="text-[9px] font-bold text-white/80">
                                        Add <span className="text-primary">₹{amountToFreeDelivery}</span> for <span className="text-primary uppercase">Free Delivery</span>
                                    </p>
                                </div>
                            )}

                            {/* Final Amount */}
                            <div className="flex justify-between items-end mb-6 px-1">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-black uppercase tracking-widest text-white/30">Grand Total</p>
                                    <h2 className="text-4xl font-black tracking-tighter text-white">₹{total.toFixed(0)}</h2>
                                </div>
                                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center border border-emerald-500/20">
                                    <ShieldCheck size={28} className="text-emerald-500" />
                                </div>
                            </div>

                            <button
                                onClick={handlePlaceOrder}
                                disabled={cart.length === 0 || isPlacing}
                                className="hidden md:flex w-full bg-primary hover:bg-white text-[#03081F] py-4 rounded-2xl items-center justify-center gap-3 font-black text-xs uppercase tracking-widest transition-all shadow-2xl shadow-primary/20 group disabled:opacity-50"
                            >
                                <span>{isPlacing ? 'Placing Order...' : 'Place Order'}</span>
                                <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                            {orderError && (
                                <p className="text-red-400 text-xs font-bold text-center mt-2">{orderError}</p>
                            )}
                        </div>
                    </aside>
                </div>
            </main>

            {/* Sticky Mobile CTA - ensures the main action is always reachable */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 p-4 bg-white/80 backdrop-blur-xl border-t border-gray-100 z-50">
                <button
                    onClick={handlePlaceOrder}
                    disabled={cart.length === 0 || isPlacing}
                    className="w-full bg-primary text-[#03081F] py-4 rounded-2xl flex items-center justify-between px-6 font-black text-sm uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-[0.98] transition-all"
                >
                    <div className="flex flex-col items-start gap-0.5">
                        <span className="text-[8px] opacity-60">Total to pay</span>
                        <span className="text-lg leading-none">₹{total.toFixed(0)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span>{isPlacing ? 'Placing...' : 'Place Order'}</span>
                        <ChevronRight size={18} />
                    </div>
                </button>
            </div>
        </div>
    );
};

export default CheckoutView;
