import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, CreditCard, Shield,
    LogOut, Package, Heart,
    Plus, Edit2, ChevronRight,
    ShoppingBag, Bell, HelpCircle,
    User as UserIcon, Settings,
    Clock, Star
} from 'lucide-react';
import Navbar from "../../components/layout/component/Navbar";
import Button from "../../components/ui/component/Button";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logout } from "../../store/slices/userSlice";

const ProfileView = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { user, orders } = useAppSelector(state => state.user);
    const [activeTab, setActiveTab] = useState('Orders');
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate('/auth');
        }
    }, [user, navigate]);

    if (!user) return null;

    const menuItems = [
        { id: 'Orders', icon: Package, count: orders?.length || 0, label: 'My Orders' },
        { id: 'Favorites', icon: Heart, count: 8, label: 'Favorites' },
        { id: 'Addresses', icon: MapPin, count: user.addresses?.length || 0, label: 'Addresses' },
        { id: 'Payments', icon: CreditCard, count: 2, label: 'Payments' },
        { id: 'Settings', icon: Settings, count: 0, label: 'Account Settings' },
    ];

    const handleLogout = () => {
        dispatch(logout());
        navigate('/');
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] overflow-x-hidden">
            <Navbar />

            <div className="max-w-[1200px] mx-auto px-4 pt-32 lg:pt-44 pb-20">
                <div className="grid lg:grid-cols-12 gap-8">

                    {/* LEFT SIDEBAR - PROFILE OVERVIEW */}
                    <div className="lg:col-span-4 space-y-6 w-full min-w-0">
                        <div className="bg-white rounded-3xl p-5 sm:p-8 shadow-sm border border-slate-100 flex flex-col items-center w-full overflow-hidden">
                            <div className="relative group">
                                <div className="w-28 h-28 bg-gradient-to-br from-[#03081F] to-[#1e293b] rounded-3xl flex items-center justify-center shadow-xl shadow-slate-200">
                                    <span className="text-4xl font-black text-white italic">
                                        {user.name.split(' ').map((n: string) => n[0]).join('')}
                                    </span>
                                </div>
                                <button className="absolute -bottom-2 -right-2 bg-white w-10 h-10 rounded-xl shadow-lg border border-slate-100 flex items-center justify-center text-slate-400 hover:text-[#FF8A00] transition-colors group-hover:scale-110">
                                    <Edit2 size={16} />
                                </button>
                            </div>

                            <div className="mt-6 text-center w-full min-w-0 px-2">
                                <h2 className="text-2xl font-black text-[#03081F] tracking-tight truncate">{user.name}</h2>
                                <p className="text-slate-400 font-bold text-sm mt-1 truncate">{user.email}</p>
                                <div className="mt-4 inline-flex items-center gap-2 bg-[#FF8A00]/10 px-4 py-1.5 rounded-full text-[#FF8A00] font-black text-[10px] uppercase tracking-widest whitespace-nowrap">
                                    <Star size={12} fill="currentColor" /> Premium Member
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
                        <div className="lg:hidden flex overflow-x-auto gap-3 pb-4 scrollbar-hide pt-2 w-full px-1">
                            {menuItems.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => setActiveTab(item.id)}
                                    className={`shrink-0 flex items-center gap-2 px-6 py-3 rounded-full font-black text-[11px] uppercase tracking-widest border-2 transition-all ${activeTab === item.id
                                        ? 'bg-[#03081F] text-white border-[#03081F] shadow-lg'
                                        : 'bg-white text-slate-500 border-white hover:border-slate-100'
                                        }`}
                                >
                                    <item.icon size={14} /> {item.id}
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
                                className="space-y-6"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-[#03081F] rounded-2xl flex items-center justify-center text-white shadow-lg">
                                            {(() => {
                                                const Icon = menuItems.find(m => m.id === activeTab)?.icon;
                                                return Icon ? <Icon size={24} /> : null;
                                            })()}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <h1 className="text-2xl sm:text-3xl font-black text-[#03081F] tracking-tighter uppercase truncate">{activeTab}</h1>
                                            <p className="text-slate-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest truncate">Manage your profile & activity</p>
                                        </div>
                                    </div>

                                    {activeTab === 'Addresses' && (
                                        <button className="bg-[#FF8A00] text-white px-5 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-orange-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2">
                                            <Plus size={18} /> Add New
                                        </button>
                                    )}
                                </div>

                                <div className="grid gap-6">
                                    {/* ORDERS TAB */}
                                    {activeTab === 'Orders' && (
                                        <div className="space-y-4">
                                            {orders && orders.length > 0 ? orders.map((order) => (
                                                <div key={order.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-md transition-all">
                                                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                                                        <div className="flex items-center gap-4">
                                                            <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100">
                                                                <ShoppingBag size={24} className="text-[#03081F]" />
                                                            </div>
                                                            <div>
                                                                <h4 className="text-base font-black text-[#03081F]">{order.restaurant}</h4>
                                                                <div className="flex items-center gap-2 mt-1">
                                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">#{order.id}</span>
                                                                    <span className="text-slate-300">•</span>
                                                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{new Date(order.date).toLocaleDateString()}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className={`self-start px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${order.status === 'Delivered' ? 'bg-green-50 text-green-600' : 'bg-orange-50 text-[#FF8A00]'
                                                            }`}>
                                                            {order.status}
                                                        </div>
                                                    </div>

                                                    <div className="bg-slate-50/50 rounded-2xl p-4 flex flex-col sm:flex-row gap-4 sm:items-center justify-between border border-slate-50">
                                                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                                                            <span>{order.items.length} items</span>
                                                            <span className="text-slate-200">|</span>
                                                            <span className="text-[#03081F] font-black">₹{order.total}</span>
                                                        </div>
                                                        <div className="flex gap-3">
                                                            <button className="text-[11px] font-black uppercase tracking-wider text-[#03081F] hover:text-[#FF8A00] transition-colors">Reorder</button>
                                                            <button className="text-[11px] font-black uppercase tracking-wider text-[#FF8A00] bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">Track Order</button>
                                                        </div>
                                                    </div>
                                                </div>
                                            )) : (
                                                <div className="bg-white rounded-3xl p-12 text-center border border-slate-100">
                                                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                                        <ShoppingBag size={32} className="text-slate-200" />
                                                    </div>
                                                    <h3 className="text-xl font-black text-[#03081F] mb-2 uppercase italic">No Orders Yet</h3>
                                                    <p className="text-gray-400 font-bold text-sm mb-8">Hungry? Explore some delicious food!</p>
                                                    <Button variant="primary" onClick={() => navigate('/')}>Find Food</Button>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* ADDRESSES TAB */}
                                    {activeTab === 'Addresses' && (
                                        <div className="grid md:grid-cols-2 gap-4">
                                            {user.addresses.map((addr) => (
                                                <div key={addr.id} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm relative group hover:border-[#FF8A00]/30 transition-all">
                                                    <div className="flex items-center gap-4 mb-4">
                                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${addr.type === 'Home' ? 'bg-blue-50 text-blue-500' : 'bg-purple-50 text-purple-500'}`}>
                                                            <MapPin size={24} />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-base font-black text-[#03081F] uppercase italic">{addr.type}</h4>
                                                            {addr.isDefault && (
                                                                <span className="text-[9px] font-black text-green-600 uppercase tracking-[0.2em] bg-green-50 px-2 py-0.5 rounded-full">Default</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <p className="text-slate-500 text-sm font-medium leading-relaxed">{addr.address}</p>
                                                    <button className="absolute top-4 right-4 p-2 text-slate-300 hover:text-[#FF8A00] opacity-0 group-hover:opacity-100 transition-all">
                                                        <Edit2 size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* FAVORITES (MOCKED) */}
                                    {activeTab === 'Favorites' && (
                                        <div className="grid sm:grid-cols-2 gap-4">
                                            {[1, 2, 3, 4].map((i) => (
                                                <div key={i} className="bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm group">
                                                    <div className="relative h-40 overflow-hidden">
                                                        <img
                                                            src={`https://images.unsplash.com/photo-${1550000000000 + i}?auto=format&fit=crop&w=400&q=80`}
                                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                            alt="favorite"
                                                        />
                                                        <button className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-red-500 shadow-lg">
                                                            <Heart size={16} fill="currentColor" />
                                                        </button>
                                                    </div>
                                                    <div className="p-4">
                                                        <h4 className="font-black text-[#03081F] uppercase italic text-sm">Paradise Kitchen {i}</h4>
                                                        <div className="flex items-center justify-between mt-2">
                                                            <span className="text-[11px] font-bold text-slate-400">North Indian • 30 min</span>
                                                            <div className="flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded text-green-600 font-bold text-[10px]">
                                                                4.5 <Star size={10} fill="currentColor" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {/* PAYMENTS MOCK */}
                                    {activeTab === 'Payments' && (
                                        <div className="space-y-4">
                                            <div className="bg-[#03081F] text-white rounded-[2rem] p-8 shadow-xl shadow-blue-900/10 relative overflow-hidden">
                                                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-32 -mt-32" />
                                                <div className="flex justify-between items-start mb-12 relative z-10">
                                                    <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                                                        <CreditCard size={24} />
                                                    </div>
                                                    <img src="https://upload.wikimedia.org/wikipedia/commons/5/5e/Visa_Inc._logo.svg" className="h-6 brightness-0 invert" alt="visa" />
                                                </div>
                                                <div className="space-y-4 relative z-10">
                                                    <p className="text-xl font-bold tracking-[0.3em] font-mono">**** **** **** 8852</p>
                                                    <div className="flex justify-between items-end">
                                                        <div>
                                                            <p className="text-[10px] text-white/40 uppercase font-black mb-1">Card Holder</p>
                                                            <p className="text-sm font-bold uppercase">{user.name}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-[10px] text-white/40 uppercase font-black mb-1">Expires</p>
                                                            <p className="text-sm font-bold">12/28</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <button className="w-full py-4 border-2 border-dashed border-slate-200 rounded-3xl text-slate-400 text-sm font-bold flex items-center justify-center gap-2 hover:border-[#FF8A00] hover:text-[#FF8A00] transition-all">
                                                <Plus size={18} /> Add New Payment Method
                                            </button>
                                        </div>
                                    )}

                                    {/* SETTINGS MOCK */}
                                    {activeTab === 'Settings' && (
                                        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm space-y-8">
                                            <div>
                                                <h3 className="text-sm font-black text-[#03081F] uppercase tracking-widest mb-6">Account Settings</h3>
                                                <div className="space-y-4">
                                                    {[
                                                        { label: 'Notifications', desc: 'Manage your alerts and updates', icon: Bell },
                                                        { label: 'Privacy & Security', desc: 'Secure your account data', icon: Shield },
                                                        { label: 'Help & Support', desc: 'Get assistance from our team', icon: HelpCircle },
                                                    ].map((item) => (
                                                        <button key={item.label} className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100">
                                                            <div className="flex items-center gap-4 text-left">
                                                                <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500">
                                                                    <item.icon size={18} />
                                                                </div>
                                                                <div>
                                                                    <p className="text-sm font-bold text-[#03081F]">{item.label}</p>
                                                                    <p className="text-[11px] text-slate-400 font-medium">{item.desc}</p>
                                                                </div>
                                                            </div>
                                                            <ChevronRight size={18} className="text-slate-300" />
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </div>

            <div className="lg:hidden h-20" /> {/* Mobile bottom nav spacer */}
        </div>
    );
};

export default ProfileView;
