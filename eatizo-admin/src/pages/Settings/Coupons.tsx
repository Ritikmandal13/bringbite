import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Ticket, Plus, Search, Edit3, Trash2, Calendar, X, CheckCircle2, XCircle, Copy, Percent } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchCoupons, createCoupon, updateCoupon, deleteCoupon, toggleCouponStatus,
    type Coupon, type CreateCouponData
} from '../../store/slices/promotionsSlice';

const Coupons = () => {
    const dispatch = useAppDispatch();
    const { coupons, loading, error } = useAppSelector(s => s.promotions);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [copied, setCopied] = useState<string | null>(null);
    const [form, setForm] = useState<CreateCouponData>({ code: '', discountType: 'Percentage', discountValue: 0, minOrderAmount: 0, maxDiscountAmount: null, expiryDate: null });

    useEffect(() => { dispatch(fetchCoupons({})); }, [dispatch]);

    useEffect(() => {
        const t = setTimeout(() => { dispatch(fetchCoupons({ search })); }, 300);
        return () => clearTimeout(t);
    }, [search, dispatch]);

    const openCreate = () => {
        setEditingCoupon(null);
        setForm({ code: '', discountType: 'Percentage', discountValue: 0, minOrderAmount: 0, maxDiscountAmount: null, expiryDate: null });
        setShowModal(true);
    };

    const openEdit = (c: Coupon) => {
        setEditingCoupon(c);
        setForm({ code: c.code, discountType: c.discountType, discountValue: c.discountValue, minOrderAmount: c.minOrderAmount, maxDiscountAmount: c.maxDiscountAmount, expiryDate: c.expiryDate ? c.expiryDate.split('T')[0] : null });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editingCoupon) {
            await dispatch(updateCoupon({ id: editingCoupon.id, data: form }));
        } else {
            await dispatch(createCoupon(form));
        }
        setShowModal(false);
        dispatch(fetchCoupons({}));
    };

    const handleDelete = async (id: string) => {
        await dispatch(deleteCoupon(id));
        setDeleteConfirm(null);
    };

    const copyCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopied(code);
        setTimeout(() => setCopied(null), 1500);
    };

    const fmtDiscount = (c: Coupon) => c.discountType === 'Percentage' ? `${c.discountValue}% OFF` : `₹${c.discountValue} OFF`;
    const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No expiry';

    return (
        <div className="max-w-[1400px] mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Voucher Management</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Drive growth with targeted promotional codes</p>
                </div>
                <button onClick={openCreate} className="bg-primary text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 flex items-center gap-2 text-sm uppercase tracking-widest hover:bg-primary/90 transition-all">
                    <Plus size={18} /> New Coupon
                </button>
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search coupons by code..." className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
                </div>
            </div>

            {error && <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl text-sm font-bold">{error}</div>}

            {loading && coupons.length === 0 && (
                <div className="flex justify-center py-20"><div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
            )}

            {!loading && coupons.length === 0 && (
                <div className="text-center py-20">
                    <Ticket size={48} className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-400 font-bold">No coupons yet</p>
                    <button onClick={openCreate} className="mt-4 text-primary font-black text-sm uppercase tracking-widest hover:underline">Create your first coupon</button>
                </div>
            )}

            {/* Coupon Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {coupons.map((coupon) => (
                    <motion.div key={coupon.id} whileHover={{ y: -5 }} className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-sm hover:shadow-xl transition-all relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                        <div className="flex justify-between items-start mb-6">
                            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center"><Ticket size={24} /></div>
                            <button onClick={() => dispatch(toggleCouponStatus(coupon.id))} className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider cursor-pointer hover:opacity-80 ${coupon.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                {coupon.status === 'active' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                {coupon.status}
                            </button>
                        </div>
                        <div className="mb-8">
                            <h3 className="text-3xl font-black text-slate-900 group-hover:text-primary transition-colors">{fmtDiscount(coupon)}</h3>
                            <div className="flex items-center gap-2 mt-2">
                                <span className="bg-slate-100 text-slate-900 px-3 py-1.5 rounded-lg text-sm font-black tracking-widest">{coupon.code}</span>
                                <button onClick={() => copyCode(coupon.code)} className="p-1.5 text-slate-400 hover:text-slate-900">
                                    {copied === coupon.code ? <CheckCircle2 size={16} className="text-emerald-500" /> : <Copy size={16} />}
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-50">
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Min Order</p>
                                <p className="text-sm font-black text-slate-900">₹{coupon.minOrderAmount}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Max Discount</p>
                                <p className="text-sm font-black text-slate-900">{coupon.maxDiscountAmount ? `₹${coupon.maxDiscountAmount}` : '—'}</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Usage</p>
                                <p className="text-sm font-black text-indigo-600">{coupon.usageCount} Times</p>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Expiry</p>
                                <p className="text-sm font-black text-slate-900">{fmtDate(coupon.expiryDate)}</p>
                            </div>
                        </div>
                        <div className="mt-6 flex gap-2">
                            <button onClick={() => openEdit(coupon)} className="flex-1 py-3 bg-slate-50 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-colors">Edit Coupon</button>
                            <button onClick={() => setDeleteConfirm(coupon.id)} className="p-3 bg-rose-50 text-rose-500 rounded-xl hover:bg-rose-100"><Trash2 size={18} /></button>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Create/Edit Modal */}
            <AnimatePresence>
                {showModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={() => setShowModal(false)}>
                        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()} className="bg-white rounded-3xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-2xl">
                            <div className="p-8">
                                <div className="flex justify-between items-center mb-6">
                                    <h3 className="text-xl font-black text-slate-900">{editingCoupon ? 'Edit Coupon' : 'New Coupon'}</h3>
                                    <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-xl"><X size={20} /></button>
                                </div>
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Coupon Code *</label>
                                        <input required value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-black tracking-widest focus:ring-2 focus:ring-primary/20 outline-none" placeholder="e.g. WELCOME50" />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Discount Type *</label>
                                            <select required value={form.discountType} onChange={e => setForm(p => ({ ...p, discountType: e.target.value as 'Percentage' | 'Fixed' }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none">
                                                <option value="Percentage">Percentage (%)</option>
                                                <option value="Fixed">Fixed (₹)</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Discount Value *</label>
                                            <input required type="number" min="1" value={form.discountValue || ''} onChange={e => setForm(p => ({ ...p, discountValue: Number(e.target.value) }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" placeholder="e.g. 50" />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Min Order (₹)</label>
                                            <input type="number" min="0" value={form.minOrderAmount || ''} onChange={e => setForm(p => ({ ...p, minOrderAmount: Number(e.target.value) }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" placeholder="0" />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Max Discount (₹)</label>
                                            <input type="number" min="0" value={form.maxDiscountAmount || ''} onChange={e => setForm(p => ({ ...p, maxDiscountAmount: e.target.value ? Number(e.target.value) : null }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" placeholder="No limit" />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Expiry Date</label>
                                        <input type="date" value={form.expiryDate || ''} onChange={e => setForm(p => ({ ...p, expiryDate: e.target.value || null }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
                                    </div>
                                    <button type="submit" disabled={loading} className="w-full bg-primary text-white py-3.5 rounded-xl font-black text-sm uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50">
                                        {loading ? 'Saving...' : editingCoupon ? 'Update Coupon' : 'Create Coupon'}
                                    </button>
                                </form>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Delete Confirmation */}
            <AnimatePresence>
                {deleteConfirm && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[100] flex items-center justify-center p-4" onClick={() => setDeleteConfirm(null)}>
                        <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} onClick={e => e.stopPropagation()} className="bg-white rounded-3xl p-8 w-full max-w-sm shadow-2xl text-center">
                            <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-4"><Trash2 size={28} className="text-rose-500" /></div>
                            <h3 className="text-lg font-black text-slate-900 mb-2">Delete Coupon?</h3>
                            <p className="text-sm text-slate-500 mb-6">This action cannot be undone.</p>
                            <div className="flex gap-3">
                                <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-3 bg-slate-100 rounded-xl font-black text-sm hover:bg-slate-200 transition-colors">Cancel</button>
                                <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-3 bg-rose-500 text-white rounded-xl font-black text-sm hover:bg-rose-600 transition-colors">Delete</button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Coupons;
