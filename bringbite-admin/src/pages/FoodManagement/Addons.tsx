import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Search, Zap, Loader2, AlertCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchAddons, updateAddonStatus } from '../../store/slices/addonsSlice';

export default function RestaurantAddonsList() {
    const dispatch = useAppDispatch();
    const { addons, loading, error } = useAppSelector(state => state.addons);
    const [filter, setFilter] = useState('ALL');
    const [search, setSearch] = useState('');
    const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

    const showToast = (type: 'success' | 'error', message: string) => {
        setToast({ type, message });
        setTimeout(() => setToast(null), 3000);
    };

    useEffect(() => {
        dispatch(fetchAddons(filter === 'ALL' ? undefined : filter));
    }, [dispatch, filter]);

    const handleUpdateStatus = async (id: string, status: 'APPROVED' | 'REJECTED') => {
        try {
            await dispatch(updateAddonStatus({ id, status })).unwrap();
            showToast('success', `Addon marked as ${status}`);
        } catch (e: any) {
            showToast('error', e.message || 'Failed to update status');
        }
    };

    const filtered = addons.filter((i) =>
        i.name.toLowerCase().includes(search.toLowerCase()) ||
        i.restaurantName?.toLowerCase().includes(search.toLowerCase()) ||
        i.menuItem?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {toast && (
                <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
                    {toast.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    {toast.message}
                </div>
            )}

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center">
                        <Zap size={20} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-semibold text-slate-900 tracking-tight">Restaurant Addons List</h1>
                        <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-0.5">Manage & Approve Customizations</p>
                    </div>
                </div>
            </div>

            <div className="flex gap-2">
                {['ALL', 'PENDING', 'APPROVED', 'REJECTED'].map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${filter === f ? 'bg-primary text-white' : 'bg-white text-slate-500 border border-slate-200 hover:bg-slate-50'}`}
                    >
                        {f}
                    </button>
                ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-6 py-4 flex items-center justify-between border-b border-slate-100">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-700">Addon List</span>
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-bold rounded-full">
                            {filtered.length}
                        </span>
                    </div>
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Ex : Search Addons"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 placeholder:text-slate-400 w-52"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50">
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Restaurant & Item</th>
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Addon Name</th>
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Price</th>
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                                <th className="px-6 py-3 text-[11px] font-semibold text-slate-500 uppercase tracking-wide text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-16 text-center text-slate-400">
                                        <div className="flex items-center justify-center gap-2">
                                            <Loader2 size={16} className="animate-spin text-primary" />
                                            <span>Loading addons...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-16 text-center">
                                        <div className="bg-red-50 text-red-600 p-4 rounded-xl font-semibold inline-block">{error}</div>
                                    </td>
                                </tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-16 text-center text-slate-400 text-sm">
                                        No addons found
                                    </td>
                                </tr>
                            ) : (
                                filtered.map((addon) => (
                                    <motion.tr
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        key={addon.id}
                                        className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors"
                                    >
                                        <td className="p-6">
                                            <p className="font-bold text-sm text-slate-900">{addon.restaurantName || 'Unknown'}</p>
                                            <p className="text-xs text-blue-500 font-medium mt-0.5">{addon.menuItem || 'Unknown'}</p>
                                        </td>
                                        <td className="p-6 font-bold text-sm text-slate-900">{addon.name}</td>
                                        <td className="p-6 font-bold text-sm text-slate-900">₹{addon.price.toFixed(2)}</td>
                                        <td className="p-6">
                                            <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                                addon.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-600' :
                                                addon.status === 'REJECTED' ? 'bg-red-50 text-red-600' :
                                                'bg-amber-50 text-amber-600'
                                            }`}>
                                                {addon.status}
                                            </span>
                                        </td>
                                        <td className="p-6">
                                            <div className="flex items-center justify-end gap-2">
                                                {addon.status !== 'APPROVED' && (
                                                    <button
                                                        onClick={() => handleUpdateStatus(addon.id, 'APPROVED')}
                                                        className="p-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-xl transition-colors"
                                                        title="Approve"
                                                    >
                                                        <CheckCircle2 size={18} />
                                                    </button>
                                                )}
                                                {addon.status !== 'REJECTED' && (
                                                    <button
                                                        onClick={() => handleUpdateStatus(addon.id, 'REJECTED')}
                                                        className="p-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl transition-colors"
                                                        title="Reject"
                                                    >
                                                        <XCircle size={18} />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </motion.tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
