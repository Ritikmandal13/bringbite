import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Filter,
    Download,
    Eye,
    MoreVertical,
    ChevronDown,
    Clock,
    MapPin,
    User,
    ShoppingBag,
    CreditCard,
    CheckCircle2,
    XCircle,
    Truck,
    AlertCircle
} from 'lucide-react';

const OrderManagement = () => {
    const [selectedTab, setSelectedTab] = useState('All');

    const orders = [
        {
            id: 'ORD-8923',
            customer: 'Ritik Sharma',
            restaurant: 'Café Monarch',
            amount: 1240,
            status: 'Delivered',
            time: '12:45 PM',
            date: 'Today',
            type: 'Delivery',
            payment: 'Visa • 4421'
        },
        {
            id: 'ORD-8924',
            customer: 'Ayesha Khan',
            restaurant: 'The Green Kitchen',
            amount: 850,
            status: 'Preparing',
            time: '01:12 PM',
            date: 'Today',
            type: 'Delivery',
            payment: 'Cash'
        },
        {
            id: 'ORD-8925',
            customer: 'Sumit Jaiswal',
            restaurant: 'Spicy Delight',
            amount: 2100,
            status: 'Pending',
            time: '01:15 PM',
            date: 'Today',
            type: 'Pickup',
            payment: 'UPI'
        },
        {
            id: 'ORD-8926',
            customer: 'Sonia Verma',
            restaurant: 'Burger King',
            amount: 450,
            status: 'On the Way',
            time: '01:05 PM',
            date: 'Today',
            type: 'Delivery',
            payment: 'Wallet'
        }
    ];

    const stats = [
        { label: 'All Orders', count: 184, color: 'text-slate-900', bg: 'bg-slate-100' },
        { label: 'Pending', count: 12, color: 'text-orange-600', bg: 'bg-orange-50' },
        { label: 'Preparing', count: 24, color: 'text-blue-600', bg: 'bg-blue-50' },
        { label: 'Out for Delivery', count: 8, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        { label: 'Delivered', count: 140, color: 'text-emerald-600', bg: 'bg-emerald-50' }
    ];

    const getStatusStyle = (status) => {
        switch (status) {
            case 'Delivered': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
            case 'Preparing': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'On the Way': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
            case 'Pending': return 'bg-orange-50 text-orange-600 border-orange-100';
            case 'Cancelled': return 'bg-rose-50 text-rose-600 border-rose-100';
            default: return 'bg-slate-50 text-slate-600 border-slate-100';
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Delivered': return <CheckCircle2 size={14} />;
            case 'Preparing': return <Clock size={14} />;
            case 'On the Way': return <Truck size={14} />;
            case 'Pending': return <AlertCircle size={14} />;
            case 'Cancelled': return <XCircle size={14} />;
            default: return null;
        }
    };

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Order Command</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Live platform traffic & dispatch management</p>
                </div>
                <div className="flex gap-3">
                    <button className="bg-white p-3 rounded-2xl border border-slate-200 text-slate-400 hover:text-slate-900 transition-colors">
                        <Download size={20} />
                    </button>
                    <button className="bg-primary text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 flex items-center gap-2 text-sm uppercase tracking-widest">
                        <ShoppingBag size={18} /> New POS Order
                    </button>
                </div>
            </div>

            {/* Quick Stats Tabs */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {stats.map((stat, idx) => (
                    <button
                        key={idx}
                        onClick={() => setSelectedTab(stat.label)}
                        className={`p-6 rounded-[2rem] border transition-all duration-300 text-left relative overflow-hidden group ${selectedTab === stat.label
                            ? 'bg-white border-primary border-2 shadow-xl shadow-primary/5'
                            : 'bg-white border-slate-100 hover:border-slate-200 shadow-sm'
                            }`}
                    >
                        <div className={`absolute -right-4 -bottom-4 w-16 h-16 ${stat.bg.replace('bg-', 'bg-')} opacity-20 rounded-full group-hover:scale-110 transition-transform`}></div>
                        <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform relative z-10`}>
                            <ShoppingBag size={20} />
                        </div>
                        <p className={`text-[10px] font-black uppercase tracking-widest relative z-10 ${selectedTab === stat.label ? 'text-primary' : 'text-slate-500'}`}>
                            {stat.label}
                        </p>
                        <h4 className="text-2xl font-black text-slate-900 mt-1 relative z-10">{stat.count}</h4>
                        {selectedTab === stat.label && (
                            <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary" />
                        )}
                    </button>
                ))}
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200 flex flex-wrap items-center gap-4">
                <div className="relative flex-1 min-w-[300px]">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                        type="text"
                        placeholder="Search by Order ID, Customer, or Restaurant..."
                        className="w-full bg-slate-50 border-none rounded-xl py-3.5 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all"
                    />
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 bg-slate-50 px-4 py-3 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors border border-transparent">
                        <Filter size={18} /> Filters
                    </button>
                    <button className="flex items-center gap-2 bg-slate-50 px-4 py-3 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100 transition-colors border border-transparent">
                        <Clock size={18} /> Today
                    </button>
                </div>
            </div>

            {/* Orders List (Responsive) */}
            <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Order & Time</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Customer & Vendor</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Order Details</th>
                                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</th>
                                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {orders.map((order) => (
                                <tr key={order.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col">
                                            <span className="text-sm font-black text-slate-900 group-hover:text-primary transition-colors">#{order.id}</span>
                                            <div className="flex items-center gap-2 mt-1">
                                                <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{order.time}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <User size={14} className="text-slate-300" />
                                                <span className="text-xs font-black text-slate-900">{order.customer}</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <MapPin size={14} className="text-slate-300" />
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{order.restaurant}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <CreditCard size={14} className="text-slate-300" />
                                                <span className="text-xs font-black text-slate-900">₹{order.amount.toLocaleString()}</span>
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-5">{order.payment}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-6">
                                        <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-[10px] font-black uppercase tracking-widest ${getStatusStyle(order.status)}`}>
                                            {getStatusIcon(order.status)}
                                            {order.status}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-900 transition-all border border-slate-100">
                                                <Eye size={18} />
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

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-slate-100">
                    {orders.map((order) => (
                        <div key={order.id} className="p-5 space-y-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className="text-xs font-black text-primary">#{order.id}</span>
                                    <h4 className="text-sm font-black text-slate-900 mt-0.5">{order.customer}</h4>
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{order.restaurant}</p>
                                </div>
                                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[9px] font-black uppercase tracking-widest ${getStatusStyle(order.status)}`}>
                                    {getStatusIcon(order.status)}
                                    {order.status}
                                </div>
                            </div>

                            <div className="flex justify-between items-center py-3 border-y border-slate-50">
                                <div className="space-y-1">
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Amount</p>
                                    <p className="text-sm font-black text-slate-900">₹{order.amount.toLocaleString()}</p>
                                </div>
                                <div className="text-right space-y-1">
                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Payment</p>
                                    <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{order.payment}</p>
                                </div>
                            </div>

                            <div className="flex gap-2">
                                <button className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-2">
                                    <Eye size={14} /> View Details
                                </button>
                                <button className="bg-slate-100 text-slate-600 p-3 rounded-xl border border-slate-200">
                                    <MoreVertical size={14} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Pagination / Load More */}
            <div className="flex items-center justify-between px-4 pb-8">
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Showing 4 of 184 orders</p>
                <div className="flex gap-2">
                    <button className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-400 uppercase tracking-widest hover:bg-slate-50 transition-colors">Previous</button>
                    <button className="px-6 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-black text-slate-900 uppercase tracking-widest hover:bg-slate-50 transition-colors shadow-sm">Next</button>
                </div>
            </div>
        </div>
    );
};

export default OrderManagement;
