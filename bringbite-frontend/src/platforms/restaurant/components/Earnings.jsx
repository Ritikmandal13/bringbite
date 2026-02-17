import React from 'react';
import { motion } from 'framer-motion';
import {
    Wallet, TrendingUp, Download, PieChart,
    Calendar, ArrowUpRight, ArrowDownRight,
    CreditCard, History, FileText
} from 'lucide-react';
import Button from '../../../components/Button';

const Earnings = () => {
    // Mock data
    const summaryStats = [
        { label: "Today's Earnings", value: "₹4,250", change: "+12%", trend: 'up' },
        { label: "Weekly Revenue", value: "₹28,400", change: "+8%", trend: 'up' },
        { label: "Pending Payout", value: "₹12,200", change: "Due in 2 days", trend: 'neutral' },
        { label: "Total Commission", value: "₹5,680", change: "20% Avg", trend: 'neutral' }
    ];

    const payoutHistory = [
        { id: 'PAY-8821', date: '21 Jan 2026', amount: 14200, status: 'Settled', bank: 'HDFC ****4291' },
        { id: 'PAY-8815', date: '14 Jan 2026', amount: 12850, status: 'Settled', bank: 'HDFC ****4291' },
        { id: 'PAY-8809', date: '07 Jan 2026', amount: 15600, status: 'Settled', bank: 'HDFC ****4291' }
    ];

    return (
        <div className="space-y-10">
            {/* Header */}
            <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                    <h1 className="text-4xl md:text-6xl font-semibold text-slate-900 tracking-tighter uppercase">
                        Earnings & <span className="text-primary">Payouts.</span>
                    </h1>
                    <p className="text-slate-500 text-sm font-bold uppercase tracking-widest mt-2">Manage your revenue and payout history</p>
                </div>
                <div className="flex gap-3">
                    <Button variant="secondary" className="px-6 h-14 rounded-2xl text-[10px] font-semibold uppercase tracking-widest border-slate-100 shadow-sm">
                        <Download size={18} className="mr-2" /> Download Report
                    </Button>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {summaryStats.map((stat, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm"
                    >
                        <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-[0.2em] mb-1">{stat.label}</p>
                        <h3 className="text-3xl font-semibold text-slate-900 mb-2">{stat.value}</h3>
                        <div className={`flex items-center gap-1 text-[10px] font-bold uppercase tracking-tight ${stat.trend === 'up' ? 'text-emerald-600' : 'text-slate-500'
                            }`}>
                            {stat.trend === 'up' ? <ArrowUpRight size={14} /> : <Calendar size={14} />}
                            {stat.change}
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Payout History */}
                <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/30">
                        <div>
                            <h3 className="font-semibold text-slate-900 text-xl uppercase tracking-tight">Payout History</h3>
                            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mt-1">Last 3 settlement periods</p>
                        </div>
                        <Button variant="ghost" className="text-[10px] font-semibold uppercase tracking-widest">History →</Button>
                    </div>
                    <div className="overflow-x-auto no-scrollbar">
                        <table className="w-full text-left border-collapse min-w-[700px]">
                            <thead>
                                <tr className="border-b border-slate-50">
                                    <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Payout ID</th>
                                    <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Date</th>
                                    <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Amount</th>
                                    <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400">Bank Account</th>
                                    <th className="px-8 py-5 text-[10px] font-semibold uppercase tracking-widest text-slate-400 text-right">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {payoutHistory.map((pay) => (
                                    <tr key={pay.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-8 py-6 text-xs font-bold text-slate-900">{pay.id}</td>
                                        <td className="px-8 py-6 text-xs font-semibold text-slate-500">{pay.date}</td>
                                        <td className="px-8 py-6 text-sm font-semibold text-slate-900">₹{pay.amount.toLocaleString()}</td>
                                        <td className="px-8 py-6 text-xs font-medium text-slate-500">{pay.bank}</td>
                                        <td className="px-8 py-6 text-right">
                                            <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-lg text-[10px] font-semibold uppercase tracking-widest">
                                                {pay.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Tax & Invoices */}
                <div className="space-y-6">
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-bl-[5rem] blur-2xl" />
                        <div className="relative z-10">
                            <h3 className="text-xl font-semibold uppercase tracking-tight mb-4">GST Invoices</h3>
                            <p className="text-slate-400 text-xs leading-relaxed mb-6 font-medium">Download your monthly GST and performance invoices for tax filing.</p>
                            <div className="space-y-3">
                                {['Dec 2025', 'Nov 2025', 'Oct 2025'].map((month) => (
                                    <button key={month} className="w-full flex items-center justify-between p-4 bg-white/5 rounded-2xl hover:bg-white/10 transition-colors border border-white/10 group">
                                        <div className="flex items-center gap-3">
                                            <FileText size={18} className="text-primary" />
                                            <span className="text-xs font-bold uppercase tracking-widest">{month}</span>
                                        </div>
                                        <Download size={14} className="opacity-40 group-hover:opacity-100 transition-opacity" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-4 text-slate-900">
                            <CreditCard size={20} className="text-primary" />
                            <h3 className="font-semibold uppercase tracking-tight">Payout Account</h3>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100/50">
                            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-1">Primary Bank</p>
                            <p className="text-sm font-semibold text-slate-900 uppercase tracking-tight">HDFC Bank India</p>
                            <p className="text-xs font-medium text-slate-500 mb-4">Account: ****4291</p>
                            <button className="text-[10px] font-semibold text-primary uppercase tracking-[0.2em] hover:underline">Update Details</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Earnings;
