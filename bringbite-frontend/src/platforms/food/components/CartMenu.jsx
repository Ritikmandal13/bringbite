import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, ArrowRight, ChevronRight, Bike, Store, Clock, Gift, Tag, Sparkles, MapPin, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../../context/CartContext';

const CartMenu = () => {
    const {
        cart,
        cartTotal,
        removeItem,
        isCartOpen,
        setIsCartOpen,
    } = useCart();
    const navigate = useNavigate();
    const [orderMode, setOrderMode] = useState('delivery');

    const deliveryFee = 40;
    const discounts = 50;
    const finalTotal = cartTotal > 0 ? (cartTotal + deliveryFee - discounts) : 0;

    return (
        <AnimatePresence>
            {isCartOpen && (
                <>
                    {/* Backdrop with blur */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsCartOpen(false)}
                        className="fixed inset-0 bg-black/60 backdrop-blur-md z-[100]"
                    />

                    {/* Cart Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed top-0 right-0 h-full w-full max-w-[420px] bg-gradient-to-b from-white to-gray-50 z-[101] shadow-2xl flex flex-col overflow-hidden"
                    >
                        {/* Premium Header with Logo */}
                        <div className="relative bg-gradient-to-r from-[#03081F] to-[#1a1f3c] px-4 py-4 shrink-0">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <img src="/logo.svg" alt="BringBite" className="h-10 brightness-0 invert" />
                                </div>
                                <button
                                    onClick={() => setIsCartOpen(false)}
                                    className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
                                >
                                    <X size={20} className="text-white" />
                                </button>
                            </div>
                            {/* Decorative gradient line */}
                            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FF8A00] via-[#FFB800] to-[#FF8A00]" />
                        </div>

                        {/* Content Area - Scrollable */}
                        <div className="flex-1 overflow-y-auto bg-gradient-to-b from-[#028643] to-[#015c2d] scrollbar-hide">
                            {/* Compact Open Status */}
                            <div className="bg-gradient-to-r from-[#FF8A00] to-[#FF6B00] px-4 py-2 flex items-center gap-3 relative overflow-hidden shrink-0">
                                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxjaXJjbGUgY3g9IjIwIiBjeT0iMjAiIHI9IjIiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iLjEiLz48L2c+PC9zdmc+')] opacity-20" />
                                <Clock size={14} className="text-white relative" />
                                <div className="relative">
                                    <span className="text-white font-bold text-xs uppercase tracking-wider">Open until 3:00 AM</span>
                                </div>
                            </div>

                            {/* Compact My Basket Header */}
                            <div className="bg-[#028643] px-4 py-3 flex items-center justify-between relative overflow-hidden shrink-0 border-b border-white/10">
                                <div className="flex items-center gap-2 relative">
                                    <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center border border-white/10">
                                        <ShoppingBag size={16} className="text-white" />
                                    </div>
                                    <h2 className="text-white text-base font-bold">Basket ({cart?.length || 0})</h2>
                                </div>
                                <div className="flex items-center gap-1.5 relative px-2 py-1 bg-yellow-400/10 rounded-full border border-yellow-400/20">
                                    <Sparkles size={12} className="text-yellow-400" />
                                    <span className="text-yellow-400 text-[10px] font-black italic">Save ₹{discounts}</span>
                                </div>
                            </div>

                            {cart && cart.length > 0 ? (
                                <div className="px-3 py-4 space-y-2">
                                    {/* Cart Items - Compact Cards */}
                                    {cart.map((item, index) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="bg-white/10 backdrop-blur-sm rounded-xl p-2 border border-white/10 hover:bg-white/15 transition-all"
                                        >
                                            <div className="flex gap-3 items-center">
                                                {/* Smaller Food Image */}
                                                <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 relative shadow-lg">
                                                    <img
                                                        src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop'}
                                                        alt={item.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute top-0 left-0 w-6 h-6 bg-[#FF8A00] rounded-br-lg flex items-center justify-center shadow-lg">
                                                        <span className="text-white font-black text-[10px]">{item.qty}x</span>
                                                    </div>
                                                </div>

                                                {/* Compact Item Info */}
                                                <div className="flex-1 min-w-0 pr-1">
                                                    <h4 className="text-white font-bold text-sm leading-tight truncate pr-2">{item.name || 'Item'}</h4>
                                                    <p className="text-[#FFD700] font-black text-base mt-0.5">₹{Number(item.price || 0).toFixed(0)}</p>
                                                </div>

                                                {/* Smaller Delete Button */}
                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    className="w-8 h-8 bg-red-500/10 hover:bg-red-500/30 rounded-lg flex items-center justify-center transition-all group border border-red-500/10"
                                                >
                                                    <Trash2 size={14} className="text-red-400 group-hover:scale-110" />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}

                                    <button
                                        onClick={() => setIsCartOpen(false)}
                                        className="w-full py-2.5 border border-dashed border-white/20 rounded-xl text-white/40 text-[10px] font-bold hover:text-white transition-all flex items-center justify-center gap-2"
                                    >
                                        <Plus size={14} /> Add more items
                                    </button>
                                </div>
                            ) : (
                                <div className="h-full min-h-[400px] flex flex-col items-center justify-center text-center px-8">
                                    <ShoppingBag size={40} className="text-white/10 mb-4" />
                                    <h3 className="text-white text-lg font-bold">Your basket is empty</h3>
                                </div>
                            )}
                        </div>

                        {/* Footer Section - Premium Style */}
                        {cart && cart.length > 0 && (
                            <div className="bg-white shrink-0 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] relative">
                                {/* Handle indicator */}
                                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-12 h-1 bg-gray-200 rounded-full" />

                                {/* Pricing Breakdown */}
                                <div className="px-5 pt-6 pb-3 space-y-2">
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 font-medium">Sub Total</span>
                                        <span className="text-[#03081F] font-semibold">₹{Number(cartTotal || 0).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 font-medium">Discounts</span>
                                        <span className="text-green-500 font-semibold">-₹{discounts.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-500 font-medium">Delivery Fee</span>
                                        <span className="text-[#03081F] font-semibold">₹{deliveryFee.toFixed(2)}</span>
                                    </div>
                                </div>

                                {/* Total to Pay - Premium */}
                                <div className="mx-4 bg-gradient-to-r from-[#FF8A00] to-[#FF6B00] px-4 py-3 rounded-2xl flex items-center justify-between shadow-lg shadow-orange-500/20">
                                    <span className="text-white font-semibold text-sm">Total to pay</span>
                                    <span className="text-white font-black text-2xl">₹{finalTotal.toFixed(2)}</span>
                                </div>

                                {/* Additional Options */}
                                <div className="px-4 py-3 space-y-2">
                                    {/* Choose Free Item */}
                                    <button className="w-full flex items-center justify-between py-3 px-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl hover:from-purple-100 hover:to-pink-100 transition-colors border border-purple-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-lg flex items-center justify-center">
                                                <Gift size={16} className="text-white" />
                                            </div>
                                            <span className="text-sm font-semibold text-gray-700">Choose your free item</span>
                                        </div>
                                        <ChevronRight size={18} className="text-purple-400" />
                                    </button>

                                    {/* Apply Coupon */}
                                    <button className="w-full flex items-center justify-between py-3 px-4 bg-gradient-to-r from-orange-50 to-yellow-50 rounded-xl hover:from-orange-100 hover:to-yellow-100 transition-colors border border-orange-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-gradient-to-br from-[#FF8A00] to-[#FFB800] rounded-lg flex items-center justify-center">
                                                <Tag size={16} className="text-white" />
                                            </div>
                                            <span className="text-sm font-semibold text-gray-700">Apply Coupon Code</span>
                                        </div>
                                        <ChevronRight size={18} className="text-[#FF8A00]" />
                                    </button>
                                </div>

                                {/* Delivery/Collection Toggle */}
                                <div className="px-4 pb-3 flex gap-2">
                                    <button
                                        onClick={() => setOrderMode('delivery')}
                                        className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl border-2 transition-all ${orderMode === 'delivery'
                                            ? 'border-[#028643] bg-gradient-to-br from-[#028643]/10 to-[#028643]/5 shadow-lg shadow-green-500/10'
                                            : 'border-gray-200 bg-white hover:border-gray-300'
                                            }`}
                                    >
                                        <Bike size={22} className={orderMode === 'delivery' ? 'text-[#028643]' : 'text-gray-400'} />
                                        <span className={`text-xs font-bold ${orderMode === 'delivery' ? 'text-[#028643]' : 'text-gray-500'}`}>
                                            Delivery
                                        </span>
                                        <span className="text-[9px] text-gray-400">Starts at 17:50</span>
                                    </button>

                                    <button
                                        onClick={() => setOrderMode('collection')}
                                        className={`flex-1 flex flex-col items-center gap-1 py-3 rounded-2xl border-2 transition-all ${orderMode === 'collection'
                                            ? 'border-[#028643] bg-gradient-to-br from-[#028643]/10 to-[#028643]/5 shadow-lg shadow-green-500/10'
                                            : 'border-gray-200 bg-white hover:border-gray-300'
                                            }`}
                                    >
                                        <Store size={22} className={orderMode === 'collection' ? 'text-[#028643]' : 'text-gray-400'} />
                                        <span className={`text-xs font-bold ${orderMode === 'collection' ? 'text-[#028643]' : 'text-gray-500'}`}>
                                            Collection
                                        </span>
                                        <span className="text-[9px] text-gray-400">Starts at 16:50</span>
                                    </button>
                                </div>

                                {/* Checkout Button - Premium */}
                                <div className="p-4 pt-2">
                                    <motion.button
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => {
                                            setIsCartOpen(false);
                                            navigate('/checkout');
                                        }}
                                        className="w-full bg-gradient-to-r from-[#028643] to-[#015c2d] text-white py-4 rounded-2xl flex items-center justify-center gap-3 font-bold text-base shadow-xl shadow-green-500/20 relative overflow-hidden group"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                                        <ArrowRight size={20} />
                                        <span>Proceed to Checkout</span>
                                    </motion.button>
                                </div>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CartMenu;
