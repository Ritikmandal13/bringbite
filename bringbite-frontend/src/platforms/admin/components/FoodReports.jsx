import React from 'react';
import { BarChart3, PieChart, TrendingUp, Search, Download } from 'lucide-react';

const FoodReports = () => {
    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Catalog Analytics</h2>
                <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Deep dive into category performance and item velocity</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                    { label: 'Top Category', value: 'Italian', change: '+24%', icon: PieChart },
                    { label: 'Worst Performer', value: 'Mexican', change: '-12%', icon: BarChart3 },
                    { label: 'Global Item Growth', value: '+18.4%', change: 'Weekly', icon: TrendingUp }
                ].map((stat, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                        <div className="w-12 h-12 bg-slate-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                            <stat.icon size={24} />
                        </div>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">{stat.label}</p>
                        <h4 className="text-2xl font-black text-slate-900">{stat.value}</h4>
                    </div>
                ))}
            </div>

            <div className="h-96 bg-white rounded-[3rem] border border-slate-100 shadow-sm flex items-center justify-center text-slate-300">
                <div className="text-center">
                    <BarChart3 size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="text-sm font-black uppercase tracking-widest">Complex Data Visualizations Loading...</p>
                </div>
            </div>
        </div>
    );
};

export default FoodReports;
