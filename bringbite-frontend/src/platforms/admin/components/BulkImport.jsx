import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
    Upload,
    FileText,
    AlertCircle,
    CheckCircle2,
    ArrowRight,
    Layers,
    Utensils,
    Download,
    Info,
    History
} from 'lucide-react';

const BulkImport = () => {
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    return (
        <div className="max-w-[1200px] mx-auto space-y-10">
            {/* Header Content */}
            <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Mass Data Sync</h2>
                <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Synchronize thousands of items via bulk import</p>
            </div>

            {/* Template Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                    { title: 'Food Catalog Template', type: 'XLSX / CSV', icon: Utensils, color: 'bg-indigo-50 text-indigo-600' },
                    { title: 'Category Mapping', type: 'JSON / XLSX', icon: Layers, color: 'bg-emerald-50 text-emerald-600' }
                ].map((template, idx) => (
                    <div key={idx} className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between group cursor-pointer hover:border-slate-200 transition-all">
                        <div className="flex items-center gap-6">
                            <div className={`w-14 h-14 ${template.color} rounded-2xl flex items-center justify-center`}>
                                <template.icon size={24} />
                            </div>
                            <div>
                                <h4 className="text-sm font-black text-slate-900">{template.title}</h4>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{template.type}</p>
                            </div>
                        </div>
                        <button className="p-3 bg-slate-50 text-slate-400 rounded-xl hover:text-slate-900 transition-colors group-hover:scale-110">
                            <Download size={18} />
                        </button>
                    </div>
                ))}
            </div>

            {/* Upload Zone */}
            <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm">
                <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    className={`aspect-[21/9] border-4 border-dashed rounded-[3rem] transition-all flex flex-col items-center justify-center text-center p-10 group relative overflow-hidden ${dragActive ? 'border-primary bg-primary/5' : 'border-slate-100 bg-slate-50 hover:bg-white hover:border-primary/20'
                        }`}
                >
                    <div className="relative z-10 flex flex-col items-center">
                        <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center mb-6 transition-all shadow-sm ${dragActive ? 'bg-primary text-white scale-110' : 'bg-white text-slate-300 group-hover:text-primary group-hover:border-primary/20'
                            }`}>
                            <Upload size={32} />
                        </div>
                        <h3 className="text-xl font-black text-slate-900 mb-2">Drag & Drop Batch File</h3>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest max-w-sm leading-relaxed">
                            Support for .csv, .xlsx, .json. Maximum file size 25MB.
                        </p>
                        <button className="mt-8 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-all shadow-xl shadow-slate-900/10">
                            Browse Local Storage
                        </button>
                    </div>
                </div>

                {/* Import Rules / Tips */}
                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 p-8 bg-slate-50 rounded-[2.5rem]">
                    {[
                        { icon: AlertCircle, title: 'Validation', desc: 'Auto-checks for duplicate IDs and empty required fields.' },
                        { icon: Info, title: 'Image Links', desc: 'Provide absolute URLs for dish images to auto-sync.' },
                        { icon: History, title: 'Diff Check', desc: 'Syncing only updates items that have meaningful changes.' }
                    ].map((rule, idx) => (
                        <div key={idx} className="flex gap-4">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm text-slate-400 shrink-0">
                                <rule.icon size={18} />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 mb-1">{rule.title}</p>
                                <p className="text-[10px] font-bold text-slate-400 leading-relaxed uppercase tracking-wider">{rule.desc}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Recent Batches Area Mock */}
            <div className="bg-white rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden">
                <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">Sync History</h3>
                    <button className="text-[10px] font-black uppercase tracking-widest text-primary hover:underline">View All Logs</button>
                </div>
                <div className="p-8 space-y-4">
                    <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                        <div className="flex items-center gap-4">
                            <CheckCircle2 size={18} className="text-emerald-500" />
                            <div>
                                <p className="text-xs font-black text-slate-900">batch_orders_delhi_v2.csv</p>
                                <p className="text-[10px] font-bold text-slate-400">Processed 1,240 rows • 0 errors</p>
                            </div>
                        </div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">2 mins ago</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BulkImport;
