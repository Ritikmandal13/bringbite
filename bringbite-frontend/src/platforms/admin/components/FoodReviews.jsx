import React from 'react';
import { motion } from 'framer-motion';
import {
    Star,
    MessageSquare,
    Search,
    Filter,
    Trash2,
    AlertCircle,
    CheckCircle2,
    ArrowUpRight,
    User,
    Utensils
} from 'lucide-react';

const FoodReviews = () => {
    const reviews = [
        { id: 1, customer: 'Ritik Sharma', item: 'Truffle Pasta', rating: 5, comment: 'Absolutely divine flavor! The truffle was perfect.', status: 'published', date: '10 mins ago' },
        { id: 2, customer: 'Priya Verma', item: 'South Indian Thali', rating: 2, comment: 'Cold food and very late delivery.', status: 'flagged', date: '2 hours ago' },
        { id: 3, customer: 'Alex J.', item: 'Cheeseburger', rating: 4, comment: 'Great burger, could use more sauce.', status: 'published', date: 'Yesterday' }
    ];

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Customer Sentiment</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Monitor and curate platform-wide reviews</p>
                </div>
                <div className="flex gap-4">
                    <div className="px-6 py-3 bg-rose-50 rounded-2xl border border-rose-100 flex items-center gap-3">
                        <AlertCircle className="text-rose-500" size={18} />
                        <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest">12 Flagged Reviews</span>
                    </div>
                </div>
            </div>

            {/* Metrics Chips */}
            <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
                {[
                    { label: 'Overall Rating', value: '4.8', icon: Star, color: 'text-amber-500' },
                    { label: 'Total Feedback', value: '18.4K', icon: MessageSquare, color: 'text-indigo-600' },
                    { label: 'Growth', value: '+12%', icon: ArrowUpRight, color: 'text-emerald-600' }
                ].map((m, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 min-w-[240px]">
                        <div className={`w-12 h-12 bg-slate-50 ${m.color} rounded-2xl flex items-center justify-center`}>
                            <m.icon size={20} />
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{m.label}</p>
                            <h4 className="text-xl font-black text-slate-900">{m.value}</h4>
                        </div>
                    </div>
                ))}
            </div>

            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200 flex flex-wrap items-center gap-4 shadow-sm">
                <div className="relative flex-1 min-w-[300px] group">
                    <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Search by customer, item, or comment keywords..."
                        className="w-full bg-slate-50 border-none rounded-xl py-4 pl-14 pr-6 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                </div>
                <div className="flex gap-3">
                    <select className="bg-slate-50 border-none rounded-xl py-4 px-6 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none">
                        <option>All Ratings</option>
                        <option>5 Stars</option>
                        <option>Critically Low</option>
                    </select>
                </div>
            </div>

            {/* Review List Feed */}
            <div className="grid grid-cols-1 gap-6">
                {reviews.map((rev) => (
                    <div key={rev.id} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 relative group overflow-hidden">
                        {rev.status === 'flagged' && <div className="absolute top-0 left-0 w-1.5 h-full bg-rose-500"></div>}

                        <div className="flex flex-col md:flex-row justify-between gap-6">
                            <div className="flex gap-6">
                                <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300 shrink-0">
                                    <User size={32} />
                                </div>
                                <div className="space-y-2">
                                    <div className="flex items-center gap-3">
                                        <h4 className="text-sm font-black text-slate-900">{rev.customer}</h4>
                                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{rev.date}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} size={14} className={i < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'} />
                                        ))}
                                        <span className="mx-3 text-[10px] font-bold text-slate-300">|</span>
                                        <div className="flex items-center gap-1">
                                            <Utensils size={12} className="text-primary" />
                                            <span className="text-[10px] font-black uppercase text-primary tracking-widest">{rev.item}</span>
                                        </div>
                                    </div>
                                    <p className="text-sm font-medium text-slate-600 leading-relaxed pt-2 max-w-2xl">"{rev.comment}"</p>
                                </div>
                            </div>

                            <div className="flex items-start gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button className="px-6 py-2.5 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-900/10">Publish</button>
                                <button className="p-2.5 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default FoodReviews;
