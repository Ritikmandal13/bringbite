import React from 'react';
import { motion } from 'framer-motion';
import {
    Search,
    Filter,
    Download,
    User,
    Mail,
    Phone,
    ShoppingBag,
    Calendar,
    ChevronRight,
    MoreVertical,
    Shield,
    Star,
    History
} from 'lucide-react';

const UserManagement = () => {
    const customers = [
        { id: 'USR-2021', name: 'Ritik Sharma', email: 'ritik@example.com', phone: '+91 98XXX XXX01', joiningDate: '12 Jan 2026', totalOrders: 42, totalSpent: 12450, status: 'active', rating: 4.9 },
        { id: 'USR-2022', name: 'Ayesha Khan', email: 'ayesha@example.com', phone: '+91 98XXX XXX02', joiningDate: '15 Jan 2026', totalOrders: 18, totalSpent: 6200, status: 'active', rating: 4.5 },
        { id: 'USR-2023', name: 'Sumit Jaiswal', email: 'sumit@example.com', phone: '+91 98XXX XXX03', joiningDate: '20 Jan 2026', totalOrders: 5, totalSpent: 1800, status: 'new', rating: 4.0 },
        { id: 'USR-2024', name: 'Sonia Verma', email: 'sonia@example.com', phone: '+91 98XXX XXX04', joiningDate: '05 Jan 2026', totalOrders: 89, totalSpent: 45000, status: 'loyal', rating: 5.0 }
    ];

    const getStatusStyle = (status) => {
        switch (status) {
            case 'loyal': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
            case 'active': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'new': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'blocked': return 'bg-rose-50 text-rose-600 border-rose-100';
            default: return 'bg-slate-50 text-slate-600 border-slate-100';
        }
    };

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Customer Intelligence</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Monitor user growth, behavior, and loyalty</p>
                </div>
                <div className="flex gap-3">
                    <button className="bg-white p-3 rounded-2xl border border-slate-200 text-slate-400 hover:text-slate-900 transition-colors">
                        <Download size={20} />
                    </button>
                    <button className="bg-primary text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 flex items-center gap-2 text-sm uppercase tracking-widest">
                        <User size={18} /> Export Segment
                    </button>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                {[
                    { label: 'Total Users', value: '54,230', icon: User, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Active Today', value: '8,432', icon: Shield, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                    { label: 'Loyal Base', value: '4,500', icon: Star, color: 'text-orange-500', bg: 'bg-orange-50' },
                    { label: 'Avg LTV', value: '₹4,200', icon: History, color: 'text-blue-600', bg: 'bg-blue-50' }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 shadow-sm">
                        <div className={`w-10 h-10 md:w-12 md:h-12 ${stat.bg} ${stat.color} rounded-xl md:rounded-2xl flex items-center justify-center mb-3 md:mb-4`}>
                            <stat.icon size={20} className="md:w-[22px] md:h-[22px]" />
                        </div>
                        <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{stat.label}</p>
                        <h4 className="text-xl md:text-3xl font-black text-slate-900">{stat.value}</h4>
                    </div>
                ))}
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-3 md:p-4 rounded-[1.5rem] border border-slate-200 flex flex-wrap items-center gap-3 md:gap-4">
                <div className="relative flex-1 min-w-[280px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by Name, Email, or Phone..."
                        className="w-full bg-slate-50 border-none rounded-xl py-3 md:py-3.5 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <select className="flex-1 sm:flex-none bg-slate-50 border-none rounded-xl py-3 md:py-3.5 px-4 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none">
                        <option>Status: All</option>
                        <option>Status: Loyal</option>
                        <option>Status: Active</option>
                        <option>Status: New</option>
                    </select>
                    <button className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-50 px-4 py-3 md:py-3.5 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors border border-transparent">
                        <Filter size={18} /> <span className="sm:inline">Filters</span>
                    </button>
                </div>
            </div>

            {/* Users List (Responsive) */}
            <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                {/* Desktop Table View */}
                <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">User Identification</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Contact Details</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Activity & LTV</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Segment</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {customers.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-xs relative overflow-hidden group-hover:bg-primary transition-colors">
                                                {user.name.split(' ').map(n => n[0]).join('')}
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors">{user.name}</p>
                                                <div className="flex items-center gap-2 mt-1">
                                                    <Calendar size={12} className="text-slate-300" />
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Since {user.joiningDate}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6 font-medium">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <Mail size={14} className="text-slate-300" />
                                                <span className="text-xs font-bold text-slate-600">{user.email}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Phone size={14} className="text-slate-300" />
                                                <span className="text-[10px] font-black text-slate-400">{user.phone}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <ShoppingBag size={14} className="text-slate-300" />
                                                <span className="text-xs font-black text-slate-900">{user.totalOrders} Orders</span>
                                            </div>
                                            <p className="text-[10px] font-black text-primary uppercase tracking-widest pl-5">₹{user.totalSpent.toLocaleString()}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${getStatusStyle(user.status)}`}>
                                            {user.status}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-900 transition-all border border-slate-100">
                                                <History size={18} />
                                            </button>
                                            <button className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-900 transition-all border border-slate-100">
                                                <MoreVertical size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Mobile/Tablet Card View */}
                <div className="lg:hidden divide-y divide-slate-100">
                    {customers.map((user) => (
                        <div key={user.id} className="p-6 space-y-4">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-4">
                                    <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-sm">
                                        {user.name.split(' ').map(n => n[0]).join('')}
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-black text-slate-900 leading-tight">{user.name}</h4>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">ID: {user.id}</p>
                                    </div>
                                </div>
                                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-widest ${getStatusStyle(user.status)}`}>
                                    {user.status}
                                </div>
                            </div>

                            <div className="space-y-3 py-4 border-y border-slate-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
                                        <Mail size={14} />
                                    </div>
                                    <p className="text-sm font-bold text-slate-600 truncate">{user.email}</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400">
                                        <Phone size={14} />
                                    </div>
                                    <p className="text-sm font-bold text-slate-600">{user.phone}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <div className="flex gap-4">
                                    <div>
                                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Orders</p>
                                        <p className="text-sm font-black text-slate-900">{user.totalOrders}</p>
                                    </div>
                                    <div>
                                        <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1">Lifetime Value</p>
                                        <p className="text-sm font-black text-primary">₹{user.totalSpent.toLocaleString()}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-400 border border-slate-100">
                                        <History size={16} />
                                    </button>
                                    <button className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-400 border border-slate-100">
                                        <MoreVertical size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default UserManagement;
