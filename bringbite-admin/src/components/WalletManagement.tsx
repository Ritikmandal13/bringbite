import React from 'react';
import { motion } from 'framer-motion';
import {
    CreditCard,
    Search,
    Filter,
    ArrowDownLeft,
    ArrowUpRight,
    History,
    ShieldCheck,
    Wallet,
    Plus,
    Minus,
    User
} from 'lucide-react';

const WalletManagement = () => {
    const transactions = [
        { id: 'TXN-4412', user: 'Ritik Sharma', type: 'Credit', amount: 500, reason: 'Promotional Cashback', date: '30 mins ago', status: 'completed' },
        { id: 'TXN-4411', user: 'Priya V.', type: 'Debit', amount: 1240, reason: 'Order #ORD-8923 Payment', date: 'Yesterday', status: 'completed' },
        { id: 'TXN-4410', user: 'Amit Kapoor', type: 'Credit', amount: 2000, reason: 'Wallet Recharge', date: '2 days ago', status: 'completed' }
    ];

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Fintech: Wallet Ledger</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Manage customer digital assets & credit cycles</p>
                </div>
                <div className="flex gap-4">
                    <button className="bg-slate-900 text-white px-8 py-4 rounded-3xl font-black shadow-xl shadow-slate-900/20 flex items-center gap-2 text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all">
                        <Plus size={16} /> Issue Global Credit
                    </button>
                </div>
            </div>

            {/* Platform Stats Area */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-indigo-600 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 -mr-20 -mt-20 rounded-full group-hover:scale-110 transition-transform"></div>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-2">Total Managed Balance</p>
                    <h3 className="text-4xl font-black tracking-tight mb-8">₹12,84,900</h3>
                    <div className="flex items-center gap-4">
                        <div className="flex -space-x-3">
                            {[1, 2, 3].map(i => <div key={i} className="w-10 h-10 rounded-full border-2 border-indigo-600 bg-indigo-400 overflow-hidden text-[10px] flex items-center justify-center font-black">U{i}</div>)}
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-indigo-100">+ 184 more active wallets</span>
                    </div>
                </div>

                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Platform Liability (Cashback)</p>
                        <h4 className="text-2xl font-black text-rose-500">₹42,000</h4>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 mt-4">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                        Syncing with Razorpay Engine
                    </div>
                </div>

                <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mb-2">Daily Recharge Vol.</p>
                        <h4 className="text-2xl font-black text-indigo-600">₹8,400</h4>
                    </div>
                    <div className="flex justify-between items-center mt-4">
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">+12% Today</span>
                        <div className="flex items-center gap-1 text-slate-200">
                            {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="w-1 h-4 bg-current rounded-full"></div>)}
                        </div>
                    </div>
                </div>
            </div>

            {/* Transaction Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                <div className="lg:col-span-8 space-y-4">
                    <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Search by TXN ID, Customer name..."
                                className="w-full bg-slate-50 border-none rounded-2xl py-3 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                            />
                        </div>
                    </div>

                    <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-slate-50">
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ledger Feed</h3>
                        </div>
                        <div className="divide-y divide-slate-50">
                            {transactions.map((txn) => (
                                <div key={txn.id} className="p-8 flex items-center justify-between hover:bg-slate-50/50 transition-colors group">
                                    <div className="flex items-center gap-6">
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${txn.type === 'Credit' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                            {txn.type === 'Credit' ? <Plus size={24} /> : <Minus size={24} />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-3">
                                                <p className="text-sm font-black text-slate-900">{txn.user}</p>
                                                <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{txn.id}</span>
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">{txn.reason}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className={`text-lg font-black ${txn.type === 'Credit' ? 'text-emerald-600' : 'text-slate-900'}`}>{txn.type === 'Credit' ? '+' : '-'} ₹{txn.amount}</p>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{txn.date}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 lg:sticky lg:top-28">
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm space-y-8">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">Manual Adjustment</h3>
                            <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">Directly modify user balance</p>
                        </div>
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Select User</label>
                                <div className="bg-slate-50 p-4 rounded-2xl flex items-center gap-4 cursor-pointer hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200">
                                    <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-300">
                                        <User size={20} />
                                    </div>
                                    <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Pick a customer...</p>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Amount Multiplier</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <button className="flex items-center gap-2 justify-center p-4 rounded-2xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors">
                                        <Plus size={18} /> <span className="text-xs font-black uppercase">Credit</span>
                                    </button>
                                    <button className="flex items-center gap-2 justify-center p-4 rounded-2xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors border border-rose-200">
                                        <Minus size={18} /> <span className="text-xs font-black uppercase">Debit</span>
                                    </button>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Internal Reference</label>
                                <textarea rows={3} placeholder="Why is this change being made?" className="w-full bg-slate-50 border-none rounded-[2rem] py-4 px-6 text-sm font-medium focus:ring-2 focus:ring-slate-200 resize-none outline-none"></textarea>
                            </div>
                            <button className="w-full bg-slate-900 text-white py-4 rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl shadow-slate-900/10 hover:bg-slate-800 transition-all">
                                Post Adjustment
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WalletManagement;
