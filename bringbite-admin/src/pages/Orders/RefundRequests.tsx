import React from 'react';
import { motion } from 'framer-motion';
import {
    History,
    Search,
    Filter,
    Download,
    CheckCircle2,
    XCircle,
    Eye,
    IndianRupee,
    User,
    AlertCircle,
    ArrowUpRight
} from 'lucide-react';

const RefundRequests = () => {
    const refunds = [
        { id: 'REF-9921', order: 'ORD-8923', customer: 'Ritik Sharma', amount: 1240, reason: 'Food quality issues', status: 'pending', date: '2 hours ago' },
        { id: 'REF-9922', order: 'ORD-8910', customer: 'Ayesha Khan', amount: 450, reason: 'Wrong items delivered', status: 'approved', date: 'Yesterday' },
        { id: 'REF-9923', order: 'ORD-8850', customer: 'Sumit J.', amount: 2100, reason: 'Delivery delayed significantly', status: 'rejected', date: '2 days ago' }
    ];

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Settlement Corrections</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Manage refund ticket lifecycle & resolutions</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-white px-6 py-3 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
                        <AlertCircle className="text-orange-500" size={18} />
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">5 Urgent Tickets</span>
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: 'Total Refunded', value: '₹42,800', color: 'text-rose-600', bg: 'bg-rose-50' },
                    { label: 'Pending Volume', value: '₹12,450', color: 'text-orange-600', bg: 'bg-orange-50' },
                    { label: 'Rejection Rate', value: '14%', color: 'text-indigo-600', bg: 'bg-indigo-50' },
                    { label: 'Avg Resolution', value: '2.4 hrs', color: 'text-emerald-600', bg: 'bg-emerald-50' }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{stat.label}</p>
                        <h4 className={`text-2xl font-black ${stat.color}`}>{stat.value}</h4>
                        <div className="w-full h-1 bg-slate-50 rounded-full mt-4 overflow-hidden">
                            <div className={`h-full ${stat.bg.replace('50', '500')}`} style={{ width: '60%' }}></div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Refund Table */}
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left min-w-[900px]">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Request Context</th>
                                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Resolution Detail</th>
                                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Timeline</th>
                                <th className="px-6 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">Status</th>
                                <th className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {refunds.map((ref) => (
                                <tr key={ref.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-10 py-8">
                                        <div className="space-y-1">
                                            <p className="text-sm font-black text-slate-900 leading-tight">#{ref.id}</p>
                                            <div className="flex items-center gap-2">
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Order: {ref.order}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-8">
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2">
                                                <IndianRupee size={12} className="text-slate-400" />
                                                <span className="text-xs font-black text-slate-900">{ref.amount.toLocaleString()}</span>
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate max-w-[200px]">{ref.reason}</p>
                                        </div>
                                    </td>
                                    <td className="px-6 py-8 text-[10px] font-black text-slate-400 uppercase tracking-widest">{ref.date}</td>
                                    <td className="px-6 py-8">
                                        <div className="flex justify-center">
                                            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border ${ref.status === 'pending' ? 'bg-orange-50 text-orange-600 border-orange-100' :
                                                ref.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                                                    'bg-rose-50 text-rose-600 border-rose-100'
                                                }`}>
                                                {ref.status}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 text-right">
                                        <div className="flex items-center justify-end gap-3 lg:opacity-0 group-hover:opacity-100 transition-all">
                                            <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-emerald-600 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-slate-100 transition-all">
                                                <CheckCircle2 size={18} />
                                            </button>
                                            <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-rose-500 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-slate-100 transition-all">
                                                <XCircle size={18} />
                                            </button>
                                            <button className="p-2.5 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl shadow-sm border border-transparent hover:border-slate-100 transition-all">
                                                <Eye size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default RefundRequests;
