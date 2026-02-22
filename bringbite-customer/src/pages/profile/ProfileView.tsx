import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
    MapPin, CreditCard, Shield,
    LogOut, Package, Heart,
    Plus, Edit2
} from 'lucide-react';
import Navbar from "../../components/layout/component/Navbar";
import Button from "../../components/ui/component/Button";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { logout } from "../../store/slices/userSlice";

const ProfileView = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector(state => state.user);
    const [activeTab, setActiveTab] = useState('Orders');

    if (!user) return null;

    const menuItems = [
        { id: 'Orders', icon: Package, count: user.orders?.length || 0 },
        { id: 'Addresses', icon: MapPin, count: user.addresses?.length || 0 },
        { id: 'Payments', icon: CreditCard, count: 2 },
        { id: 'Favorites', icon: Heart, count: 12 },
        { id: 'Settings', icon: Shield, count: 0 },
    ];

    return (
        <div className="min-h-screen bg-[#FAFAFA]">
            <Navbar />

            <main className="max-w-6xl mx-auto px-6 py-12">
                <div className="flex flex-col lg:flex-row gap-12">
                    {/* Left Sidebar: User Profile Card */}
                    <aside className="w-full lg:w-80 shrink-0">
                        <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm sticky top-24">
                            <div className="flex flex-col items-center text-center">
                                <div className="w-32 h-32 bg-primary rounded-[2.5rem] flex items-center justify-center mb-6 relative shadow-2xl shadow-primary/20">
                                    <span className="text-4xl font-black text-white uppercase tracking-tighter">
                                        {user.name.split(' ').map((n: string) => n[0]).join('')}
                                    </span>
                                    <button className="absolute -bottom-2 -right-2 w-10 h-10 bg-white shadow-xl rounded-2xl flex items-center justify-center text-primary border-4 border-[#FAFAFA] hover:scale-110 transition-transform">
                                        <Edit2 size={16} />
                                    </button>
                                </div>
                                <h2 className="text-2xl font-semibold text-slate-900 tracking-tight">{user.name}</h2>
                                <p className="text-slate-400 font-medium mb-8">{user.email}</p>
                            </div>

                            <nav className="space-y-1">
                                {menuItems.map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => setActiveTab(item.id)}
                                        className={`w-full flex items-center justify-between p-4 rounded-2xl transition-all ${activeTab === item.id ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'}`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <item.icon size={20} />
                                            <span className="font-bold text-sm">{item.id}</span>
                                        </div>
                                        {item.count > 0 && (
                                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${activeTab === item.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'}`}>
                                                {item.count}
                                            </span>
                                        )}
                                    </button>
                                ))}
                                <div className="h-px bg-slate-100 my-4" />
                                <button
                                    onClick={() => { dispatch(logout()); navigate('/'); }}
                                    className="w-full flex items-center gap-4 p-4 rounded-2xl text-red-500 hover:bg-red-50 font-bold transition-all"
                                >
                                    <LogOut size={20} />
                                    <span className="text-sm">Sign Out</span>
                                </button>
                            </nav>
                        </div>
                    </aside>

                    {/* Right Content Area */}
                    <section className="flex-1">
                        <header className="mb-10 flex items-center justify-between">
                            <div>
                                <h1 className="text-4xl font-semibold text-slate-900 tracking-tighter mb-2">{activeTab}</h1>
                                <p className="text-slate-400 font-medium">Manage your {activeTab.toLowerCase()} and preferences.</p>
                            </div>
                            {activeTab === 'Addresses' && (
                                <Button variant="primary" className="rounded-xl px-6 py-3 flex items-center gap-2">
                                    <Plus size={18} /> Add New
                                </Button>
                            )}
                        </header>

                        <div className="space-y-6">
                            {activeTab === 'Orders' && (
                                <>
                                    {(user.orders?.length ?? 0) > 0 ? user.orders?.map((order: any) => (
                                        <div key={order.id} className="bg-white rounded-[2rem] p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all group cursor-pointer">
                                            <div className="flex justify-between items-start mb-6">
                                                <div className="flex gap-4">
                                                    <div className="w-16 h-16 bg-slate-50 rounded-2xl overflow-hidden border border-slate-100">
                                                        <img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=200&auto=format&fit=crop" className="w-full h-full object-cover" alt="restaurant" />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-lg font-bold text-slate-900 mb-1">{order.restaurant}</h4>
                                                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Order #{order.id}</p>
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-sm font-bold text-primary">₹{order.total}</span>
                                                            <span className="text-slate-200">•</span>
                                                            <span className="text-xs font-bold text-slate-500">{order.items.length} items</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                                                    Delivered
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                                                <p className="text-xs font-medium text-slate-400">Ordered on 15 Jan, 2026</p>
                                                <div className="flex gap-3">
                                                    <Button variant="secondary" className="px-6 py-2.5 text-xs rounded-xl">Reorder</Button>
                                                    <Button variant="primary" className="px-6 py-2.5 text-xs rounded-xl" onClick={() => navigate(`/order-tracking/${order.id}`)}>View Tracking</Button>
                                                </div>
                                            </div>
                                        </div>
                                    )) : (
                                        <div className="py-24 text-center">
                                            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 text-slate-200">
                                                <Package size={40} />
                                            </div>
                                            <h3 className="text-xl font-bold text-slate-900 mb-2">No orders yet</h3>
                                            <p className="text-slate-400 font-medium mb-8">hungry? start exploring best food in your city!</p>
                                            <Button variant="primary" onClick={() => navigate('/')}>Order Now</Button>
                                        </div>
                                    )}
                                </>
                            )}

                            {activeTab === 'Addresses' && (
                                <div className="grid md:grid-cols-2 gap-6">
                                    {user.addresses.map((addr: any) => (
                                        <div key={addr.id} className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm hover:shadow-xl transition-all group">
                                            <div className="flex justify-between items-start mb-6">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${addr.type === 'Home' ? 'bg-blue-50 text-blue-500' : 'bg-orange-50 text-orange-500'}`}>
                                                    <MapPin size={24} />
                                                </div>
                                                <button className="p-2 text-slate-300 hover:text-primary transition-colors">
                                                    <Edit2 size={18} />
                                                </button>
                                            </div>
                                            <h4 className="text-xl font-bold text-slate-900 mb-2">{addr.type}</h4>
                                            <p className="text-slate-500 font-medium leading-relaxed">{addr.address}</p>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Placeholders for other tabs */}
                            {['Payments', 'Favorites', 'Settings'].includes(activeTab) && (
                                <div className="bg-white rounded-[2.5rem] p-12 border border-dashed border-slate-200 text-center">
                                    <h3 className="text-xl font-bold text-slate-300 uppercase tracking-widest">Coming Soon</h3>
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default ProfileView;
