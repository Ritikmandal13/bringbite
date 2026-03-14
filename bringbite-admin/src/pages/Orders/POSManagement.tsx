import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Plus,
    Minus,
    Trash2,
    User,
    MapPin,
    CreditCard,
    ShoppingBag,
    Store,
    ChevronRight,
    Utensils,
    Zap,
    IndianRupee,
    Printer,
    CheckCircle2
} from 'lucide-react';

const POSManagement = () => {
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [cart, setCart] = useState([]);
    const [orderSuccess, setOrderSuccess] = useState(false);

    const categories = ['All', 'Pizza', 'Burger', 'Chinese', 'Deserts', 'Beverages'];

    const menuItems = [
        { id: 1, name: 'Margherita Pizza', category: 'Pizza', price: 299, image: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?q=80&w=400&auto=format&fit=crop' },
        { id: 2, name: 'Double Patty Burger', category: 'Burger', price: 180, image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?q=80&w=400&auto=format&fit=crop' },
        { id: 3, name: 'Spring Rolls', category: 'Chinese', price: 120, image: 'https://images.unsplash.com/photo-1606237568429-e2e5a6f5cdb4?q=80&w=400&auto=format&fit=crop' },
        { id: 4, name: 'Chocolate Lava Cake', category: 'Deserts', price: 150, image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?q=80&w=400&auto=format&fit=crop' },
        { id: 5, name: 'Iced Americano', category: 'Beverages', price: 190, image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?q=80&w=400&auto=format&fit=crop' },
        { id: 6, name: 'Farmhouse Pizza', category: 'Pizza', price: 449, image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=400&auto=format&fit=crop' },
    ];

    const addToCart = (item) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i);
            }
            return [...prev, { ...item, qty: 1 }];
        });
    };

    const updateQty = (id, delta) => {
        setCart(prev => prev.map(item => {
            if (item.id === id) {
                const newQty = Math.max(1, item.qty + delta);
                return { ...item, qty: newQty };
            }
            return item;
        }));
    };

    const removeItem = (id) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    const tax = subtotal * 0.05;
    const total = subtotal + tax;

    if (orderSuccess) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 bg-white rounded-[3rem] border border-slate-100 shadow-sm text-center">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-6"
                >
                    <CheckCircle2 size={48} />
                </motion.div>
                <h2 className="text-3xl font-black text-slate-900 mb-2">Order Created Successfully!</h2>
                <p className="text-slate-500 font-bold mb-8">Order #ORD-9921 has been pushed to the restaurant.</p>
                <div className="flex gap-4">
                    <button
                        onClick={() => { setCart([]); setOrderSuccess(false); }}
                        className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest"
                    >
                        Create New Order
                    </button>
                    <button className="bg-slate-100 text-slate-900 px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center gap-2">
                        <Printer size={16} /> Print Invoice
                    </button>
                </div>
            </div>
        );
    }

    const [showMobileCart, setShowMobileCart] = useState(false);

    return (
        <div className="flex flex-col h-[calc(100vh-140px)] md:h-full relative">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 h-full">
                {/* Catalog Side */}
                <div className={`lg:col-span-8 flex flex-col gap-6 h-full ${showMobileCart ? 'hidden lg:flex' : 'flex'}`}>
                    {/* Search & Vendor Selection */}
                    <div className="bg-white p-3 md:p-4 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center gap-3 md:gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                placeholder="Search items..."
                                className="w-full bg-slate-50 border-none rounded-xl md:rounded-2xl py-3 md:py-3.5 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                        <div className="hidden sm:block h-10 w-[1px] bg-slate-200"></div>
                        <button className="flex items-center justify-center gap-2 px-6 py-3 md:py-3.5 bg-indigo-50 text-indigo-600 rounded-xl md:rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-indigo-100 transition-colors">
                            <Store size={18} /> <span className="sm:inline">Restaurant</span>
                        </button>
                    </div>

                    {/* Categories */}
                    <div className="flex gap-2 md:gap-3 overflow-x-auto pb-2 no-scrollbar -mx-1 px-1">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedCategory(cat)}
                                className={`px-4 md:px-6 py-2.5 md:py-3 rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${selectedCategory === cat
                                    ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-900/20'
                                    : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Items Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6 flex-1 overflow-y-auto pr-1 md:pr-2 custom-scrollbar pb-24 md:pb-10">
                        {menuItems.filter(item => selectedCategory === 'All' || item.category === selectedCategory).map((item) => (
                            <motion.div
                                key={item.id}
                                whileHover={{ y: -5 }}
                                onClick={() => addToCart(item)}
                                className="bg-white p-3 md:p-4 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer group flex flex-col"
                            >
                                <div className="aspect-square bg-slate-50 rounded-[1.2rem] md:rounded-[2rem] overflow-hidden mb-3 md:mb-4 relative">
                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-primary shadow-sm lg:opacity-0 lg:group-hover:opacity-100 transition-all transform scale-100 lg:scale-75 lg:group-hover:scale-100">
                                        <Plus size={20} />
                                    </div>
                                </div>
                                <div className="flex-1">
                                    <h4 className="text-xs md:text-sm font-black text-slate-900 leading-tight mb-1 truncate">{item.name}</h4>
                                    <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.category}</p>
                                </div>
                                <div className="mt-3 md:mt-4 flex items-center justify-between">
                                    <span className="text-sm md:text-lg font-black text-indigo-600">₹{item.price}</span>
                                    <div className="p-1.5 md:p-2 bg-slate-50 rounded-lg md:rounded-xl group-hover:bg-primary/5 transition-colors text-slate-300 group-hover:text-primary">
                                        <Utensils size={14} />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                {/* Bill Side */}
                <div className={`lg:col-span-4 h-full ${showMobileCart ? 'flex' : 'hidden lg:flex'} flex-col`}>
                    <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-sm h-full flex flex-col relative overflow-hidden group/bill">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-indigo-500 to-primary bg-[length:200%_auto] animate-gradient-x"></div>

                        {/* Mobile Back Button */}
                        <div className="lg:hidden p-4 border-b border-slate-50 flex items-center gap-3">
                            <button
                                onClick={() => setShowMobileCart(false)}
                                className="p-2 bg-slate-100 rounded-xl"
                            >
                                <ChevronRight className="rotate-180" size={20} />
                            </button>
                            <h3 className="font-black text-slate-900">Back to Menu</h3>
                        </div>

                        {/* Customer Info */}
                        <div className="p-5 md:p-6 border-b border-slate-50">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-base md:text-lg font-black text-slate-900 flex items-center gap-2">
                                    <ShoppingBag className="text-primary" size={20} /> Current Bill
                                </h3>
                                <button
                                    onClick={() => setCart([])}
                                    className="text-[10px] font-black uppercase tracking-widest text-rose-500 hover:underline"
                                >
                                    Clear
                                </button>
                            </div>
                            <div className="bg-slate-50 p-3 md:p-4 rounded-xl md:rounded-2xl flex items-center gap-3 group cursor-pointer hover:bg-indigo-50 transition-colors border border-transparent hover:border-indigo-100">
                                <div className="w-8 h-8 md:w-10 md:h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center shrink-0">
                                    <User size={18} />
                                </div>
                                <div className="flex-1 overflow-hidden text-left">
                                    <p className="text-[11px] md:text-xs font-black text-slate-900 truncate">Select Customer</p>
                                    <p className="text-[9px] md:text-[10px] font-bold text-slate-400 truncate">Walk-in Guest</p>
                                </div>
                                <ChevronRight size={16} className="text-slate-300 group-hover:text-indigo-600" />
                            </div>
                        </div>

                        {/* Cart Items */}
                        <div className="flex-1 overflow-y-auto px-5 md:px-6 py-4 custom-scrollbar">
                            {cart.length === 0 ? (
                                <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-20">
                                    <ShoppingBag size={48} className="mb-4" />
                                    <p className="text-sm font-black uppercase tracking-widest">Cart is empty</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {cart.map((item) => (
                                        <div key={item.id} className="flex items-center gap-3 md:gap-4 py-2 border-b border-slate-50 last:border-0 group">
                                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-50 rounded-xl flex-shrink-0 overflow-hidden">
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h5 className="text-[10px] md:text-[11px] font-black text-slate-900 truncate">{item.name}</h5>
                                                <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">₹{item.price}</p>
                                            </div>
                                            <div className="flex items-center gap-2 md:gap-3">
                                                <div className="flex items-center bg-slate-50 rounded-lg p-0.5">
                                                    <button
                                                        onClick={() => updateQty(item.id, -1)}
                                                        className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-900"
                                                    >
                                                        <Minus size={12} />
                                                    </button>
                                                    <span className="text-[10px] font-black min-w-[12px] text-center">{item.qty}</span>
                                                    <button
                                                        onClick={() => updateQty(item.id, 1)}
                                                        className="w-5 h-5 flex items-center justify-center text-slate-400 hover:text-slate-900"
                                                    >
                                                        <Plus size={12} />
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => removeItem(item.id)}
                                                    className="p-1 text-rose-300 hover:text-rose-500 transition-colors lg:opacity-0 lg:group-hover:opacity-100"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Summary & Checkout */}
                        <div className="p-5 md:p-6 bg-slate-50/50 border-t border-slate-100">
                            <div className="space-y-2 mb-4 md:mb-6">
                                <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                    <span>Subtotal</span>
                                    <span className="text-slate-900">₹{subtotal.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                    <span>Tax (5%)</span>
                                    <span className="text-slate-900">₹{tax.toLocaleString()}</span>
                                </div>
                                <div className="flex justify-between items-center mt-3 pt-3 border-t border-slate-200">
                                    <span className="text-[11px] font-black text-slate-900 uppercase tracking-[0.2em]">Total</span>
                                    <span className="text-xl md:text-2xl font-black text-primary">₹{total.toLocaleString()}</span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <button className="flex flex-col items-center justify-center gap-1 p-3 bg-white border border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-indigo-50 transition-all text-slate-500">
                                    <CreditCard size={18} />
                                    <span className="text-[9px] font-black uppercase tracking-widest">Card</span>
                                </button>
                                <button className="flex flex-col items-center justify-center gap-1 p-3 bg-primary/5 border border-primary rounded-xl text-primary">
                                    <IndianRupee size={18} />
                                    <span className="text-[9px] font-black uppercase tracking-widest">Cash</span>
                                </button>
                            </div>

                            <button
                                disabled={cart.length === 0}
                                onClick={() => setOrderSuccess(true)}
                                className="w-full bg-primary text-white py-3.5 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest shadow-xl shadow-primary/20 transition-all disabled:opacity-50"
                            >
                                Proceed Order
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Floating Cart Action */}
            {!showMobileCart && cart.length > 0 && (
                <div className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-sm z-30">
                    <motion.button
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        onClick={() => setShowMobileCart(true)}
                        className="w-full bg-slate-900 text-white p-4 rounded-2xl flex items-center justify-between shadow-2xl border border-white/10"
                    >
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <ShoppingBag size={20} />
                                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-primary text-white text-[9px] font-bold rounded-full flex items-center justify-center border border-slate-900">
                                    {cart.reduce((acc, i) => acc + i.qty, 0)}
                                </span>
                            </div>
                            <span className="font-black text-xs uppercase tracking-widest">Review Order</span>
                        </div>
                        <span className="font-black text-sm">₹{total.toLocaleString()}</span>
                    </motion.button>
                </div>
            )}
        </div>
    );
};

export default POSManagement;
