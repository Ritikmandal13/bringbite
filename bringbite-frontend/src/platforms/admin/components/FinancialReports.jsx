import React from 'react';
import { motion } from 'framer-motion';
import {
    IndianRupee,
    ArrowUpRight,
    ArrowDownRight,
    Calendar,
    Download,
    Filter,
    BarChart3,
    PieChart,
    Wallet,
    CreditCard,
    TrendingUp,
    Clock,
    CheckCircle2,
    Search
} from 'lucide-react';

const FinancialReports = () => {
    const transactions = [
        { id: 'TXN-4491', type: 'Order Payment', amount: 1240, commission: 124, deliveryFee: 40, status: 'Settled', date: 'Today, 12:45 PM', restaurant: 'Café Monarch' },
        { id: 'TXN-4492', type: 'Order Payment', amount: 850, commission: 85, deliveryFee: 30, status: 'Settled', date: 'Today, 01:12 PM', restaurant: 'The Green Kitchen' },
        { id: 'TXN-4493', type: 'Restaurant Payout', amount: -15400, commission: 0, deliveryFee: 0, status: 'Processing', date: 'Today, 02:00 PM', restaurant: 'Spicy Delight' },
        { id: 'TXN-4494', type: 'Order Payment', amount: 2100, commission: 210, deliveryFee: 60, status: 'Settled', date: 'Today, 02:15 PM', restaurant: 'Burger King' }
    ];

    const metrics = [
        { label: 'Total GMV', value: '₹12,45,200', change: '+14.2%', trend: 'up', icon: IndianRupee, color: 'bg-indigo-600' },
        { label: 'Admin Commission', value: '₹1,24,520', change: '+12.5%', trend: 'up', icon: Wallet, color: 'bg-emerald-600' },
        { label: 'Dist. Payouts', value: '₹9,84,300', change: '+8.3%', trend: 'up', icon: CheckCircle2, color: 'bg-blue-600' },
        { label: 'Refunds/Loss', value: '₹12,400', change: '+2.1%', trend: 'down', icon: ArrowDownRight, color: 'bg-rose-500' }
    ];

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Financial Treasury</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Revenue settlements, commissions, and payout cycles</p>
                </div>
                <div className="flex gap-3">
                    <button className="bg-white px-4 py-3 rounded-2xl border border-slate-200 text-slate-600 font-black text-xs uppercase tracking-widest flex items-center gap-2">
                        <Calendar size={18} /> Jan 2026
                    </button>
                    <button className="bg-primary text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 flex items-center gap-2 text-sm uppercase tracking-widest">
                        <Download size={18} /> Payout Report
                    </button>
                </div>
            </div>

            {/* Financial Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {metrics.map((stat, idx) => (
                    <motion.div
                        key={idx}
                        whileHover={{ y: -5 }}
                        className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm"
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div className={`w-12 h-12 ${stat.color} rounded-2xl flex items-center justify-center text-white shadow-lg shadow-current/20`}>
                                <stat.icon size={22} />
                            </div>
                            <span className={`px-2 py-1 rounded-lg text-[10px] font-black ${stat.trend === 'up' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                {stat.change}
                            </span>
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">{stat.label}</p>
                        <h4 className="text-2xl font-black text-slate-900">{stat.value}</h4>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Revenue Split Chart (Visual Mockup) */}
                <div className="lg:col-span-1 bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
                    <div className="relative z-10 h-full flex flex-col">
                        <h3 className="text-lg font-black mb-1">Commission Split</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-10">Monthly Distribution</p>

                        <div className="flex-1 flex items-center justify-center mb-10">
                            <div className="w-48 h-48 rounded-full border-[2rem] border-white/5 relative flex items-center justify-center">
                                <div className="absolute inset-[-2rem] rounded-full border-[2rem] border-indigo-500 border-t-transparent border-l-transparent -rotate-45"></div>
                                <div className="absolute inset-[-2rem] rounded-full border-[2rem] border-emerald-500 border-b-transparent border-r-transparent rotate-12"></div>
                                <div className="text-center">
                                    <p className="text-sm font-black text-slate-400 uppercase tracking-widest">Avg Margin</p>
                                    <p className="text-4xl font-black">12.5%</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            {[
                                { label: 'Platform Comm.', value: '₹84,200', color: 'bg-indigo-500' },
                                { label: 'Delivery Fees', value: '₹40,120', color: 'bg-emerald-500' },
                                { label: 'Rest. Payouts', value: '₹11,20,880', color: 'bg-white/10' }
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 bg-white/5 rounded-2xl">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${item.color}`}></div>
                                        <span className="text-xs font-bold">{item.label}</span>
                                    </div>
                                    <span className="text-[10px] font-black text-slate-400">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Transaction List */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200 flex items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search transactions, order IDs..."
                                className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 transition-all font-bold"
                            />
                        </div>
                        <button className="p-3 bg-slate-50 text-slate-400 hover:text-slate-900 rounded-xl transition-colors">
                            <Filter size={20} />
                        </button>
                    </div>

                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left min-w-[700px]">
                                <thead>
                                    <tr className="bg-slate-50/50 border-b border-slate-100">
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Transaction Info</th>
                                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Total Amount</th>
                                        <th className="px-6 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Platform Share</th>
                                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {transactions.map((txn) => (
                                        <tr key={txn.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${txn.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                                        {txn.amount > 0 ? <TrendingUp size={18} /> : <ArrowDownRight size={18} />}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-black text-slate-900">{txn.type}</p>
                                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{txn.id} • {txn.restaurant}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6">
                                                <span className={`text-sm font-black ${txn.amount > 0 ? 'text-slate-900' : 'text-rose-600'}`}>
                                                    {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount).toLocaleString()}
                                                </span>
                                            </td>
                                            <td className="px-6 py-6">
                                                <div className="space-y-0.5">
                                                    <p className="text-xs font-black text-indigo-600">₹{txn.commission + txn.deliveryFee}</p>
                                                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Comm: ₹{txn.commission}</p>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6 text-right">
                                                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${txn.status === 'Settled' ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'
                                                    }`}>
                                                    {txn.status === 'Settled' ? <CheckCircle2 size={12} /> : <Clock size={12} />}
                                                    {txn.status}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FinancialReports;
