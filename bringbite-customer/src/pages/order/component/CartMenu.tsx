import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, ArrowRight, ChevronRight, Bike, Store, Clock, Gift, Tag, Sparkles, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from "../../../hooks/useCart";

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
                    {/* Backdrop with subtle blur */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsCartOpen(false)}
                        className="fixed inset-0 bg-[#03081F]/40 backdrop-blur-sm z-[100]"
                    />

                    {/* Cart Drawer */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed top-0 right-0 h-full w-full max-w-[400px] bg-white z-[101] shadow-2xl flex flex-col overflow-hidden"
                    >
                        {/* Clean Header */}
                        <div className="bg-white px-5 py-4 flex items-center justify-between border-b border-gray-100 shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-[#f8f9fa] rounded-xl flex items-center justify-center">
                                    <ShoppingBag size={20} className="text-[#03081F]" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-[#03081F]">Your Basket</h2>
                                    <p className="text-xs text-gray-500 font-medium">{cart?.length || 0} items selected</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setIsCartOpen(false)}
                                className="w-9 h-9 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center transition-colors border border-gray-100"
                            >
                                <X size={18} className="text-gray-500" />
                            </button>
                        </div>

                        {/* Status Bar - Subtle */}
                        <div className="bg-orange-50 px-5 py-2 flex items-center justify-between shrink-0 border-b border-orange-100/50">
                            <div className="flex items-center gap-2">
                                <Clock size={14} className="text-[#FF8A00]" />
                                <span className="text-[#FF8A00] font-bold text-[11px] uppercase tracking-wider">Open until 3:00 AM</span>
                            </div>
                            {discounts > 0 && (
                                <div className="flex items-center gap-1 text-[11px] font-bold text-green-600">
                                    <Sparkles size={12} />
                                    <span>₹{discounts} savings applied</span>
                                </div>
                            )}
                        </div>

                        {/* Scrollable Content */}
                        <div className="flex-1 overflow-y-auto bg-gray-50/50 scrollbar-hide">
                            {cart && cart.length > 0 ? (
                                <div className="p-4 space-y-3">
                                    {cart.map((item, index) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, scale: 0.95 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="bg-white rounded-2xl p-3 border border-gray-100 shadow-sm hover:shadow-md transition-all group"
                                        >
                                            <div className="flex gap-4 items-center">
                                                <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0">
                                                    <img
                                                        src={item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop'}
                                                        alt={item.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                    <div className="absolute top-1 left-1 bg-[#03081F] text-white font-black text-[10px] w-6 h-6 rounded-lg flex items-center justify-center shadow-lg border border-white/20">
                                                        {item.qty}x
                                                    </div>
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-[#03081F] font-bold text-sm leading-tight truncate pr-4">{item.name}</h4>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <span className="text-[#FF8A00] font-black text-base">₹{Number(item.price).toFixed(0)}</span>
                                                        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest leading-none">Original Taste</span>
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    className="w-8 h-8 rounded-lg flex items-center justify-center opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-all bg-red-50 lg:bg-transparent hover:bg-red-100 text-red-500"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))}

                                    <button
                                        onClick={() => setIsCartOpen(false)}
                                        className="w-full py-3 border-2 border-dashed border-gray-200 rounded-2xl text-gray-400 text-xs font-bold hover:border-[#FF8A00] hover:text-[#FF8A00] transition-all flex items-center justify-center gap-2"
                                    >
                                        <Plus size={16} /> Add more items
                                    </button>
                                </div>
                            ) : (
                                <div className="h-full flex flex-col items-center justify-center text-center p-8">
                                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <ShoppingBag size={32} className="text-gray-300" />
                                    </div>
                                    <h3 className="text-[#03081F] text-lg font-bold mb-2">Your basket is empty</h3>
                                    <p className="text-gray-500 text-sm mb-6">Looks like you haven't added anything to your basket yet.</p>
                                    <button
                                        onClick={() => setIsCartOpen(false)}
                                        className="bg-[#03081F] text-white px-8 py-3 rounded-xl font-bold text-sm"
                                    >
                                        Start Ordering
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Professional Footer - Compact */}
                        {cart && cart.length > 0 && (
                            <div className="bg-white border-t border-gray-100 shrink-0 p-5 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
                                {/* Order Mode - Tighter */}
                                <div className="flex p-1 bg-gray-100 rounded-xl mb-4">
                                    <button
                                        onClick={() => setOrderMode('delivery')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-black transition-all ${orderMode === 'delivery' ? 'bg-white text-[#03081F] shadow-sm' : 'text-gray-500'}`}
                                    >
                                        <Bike size={14} /> Delivery
                                    </button>
                                    <button
                                        onClick={() => setOrderMode('collection')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-black transition-all ${orderMode === 'collection' ? 'bg-white text-[#03081F] shadow-sm' : 'text-gray-500'}`}
                                    >
                                        <Store size={14} /> Collection
                                    </button>
                                </div>

                                {/* Compact Pricing Row */}
                                <div className="flex items-center justify-between mb-4 px-2">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total to pay</span>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-2xl font-black text-[#03081F]">₹{finalTotal.toFixed(0)}</span>
                                            {discounts > 0 && <span className="text-xs text-green-500 font-bold line-through ml-1 opacity-60">₹{(finalTotal + discounts).toFixed(0)}</span>}
                                        </div>
                                    </div>

                                    {/* Small utility buttons */}
                                    <div className="flex gap-2">
                                        <button className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center border border-purple-100 hover:bg-purple-100 transition-colors">
                                            <Gift size={18} />
                                        </button>
                                        <button className="w-10 h-10 bg-orange-50 text-[#FF8A00] rounded-xl flex items-center justify-center border border-orange-100 hover:bg-orange-100 transition-colors">
                                            <Tag size={18} />
                                        </button>
                                    </div>
                                </div>

                                {/* Main Action */}
                                <button
                                    onClick={() => {
                                        setIsCartOpen(false);
                                        navigate('/checkout');
                                    }}
                                    className="w-full bg-[#03081F] hover:bg-[#0a1129] text-white py-4 rounded-2xl flex items-center justify-center gap-3 font-black text-base shadow-xl shadow-blue-900/10 transition-all hover:scale-[1.02] active:scale-[0.98]"
                                >
                                    <span>Proceed to Checkout</span>
                                    <ArrowRight size={20} />
                                </button>

                                <p className="text-center text-[10px] text-gray-400 font-bold mt-3 uppercase tracking-widest">
                                    Taxes and fees calculated at checkout
                                </p>
                            </div>
                        )}
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default CartMenu;
