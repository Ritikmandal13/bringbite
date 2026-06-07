import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Tag, Image as ImageIcon, Plus, Trash2, Edit3, Search, Calendar,
    Megaphone, Percent, Ticket, CheckCircle2, XCircle, Copy, TrendingUp,
    User, X, Upload, Pause, Play
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    fetchCampaigns, createCampaign, updateCampaign, deleteCampaign, toggleCampaignStatus,
    type Campaign, type CreateCampaignData
} from '../../store/slices/promotionsSlice';

const Promotions = () => {
    const dispatch = useAppDispatch();
    const { campaigns, loading, error, campaignsPagination } = useAppSelector(s => s.promotions);
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
    const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
    const [form, setForm] = useState<CreateCampaignData>({ title: '', banner: '', activeZones: '', duration: '', status: 'active' });

    useEffect(() => { dispatch(fetchCampaigns({})); }, [dispatch]);

    useEffect(() => {
        const t = setTimeout(() => { dispatch(fetchCampaigns({ search })); }, 300);
        return () => clearTimeout(t);
    }, [search, dispatch]);

    const openCreate = () => {
        setEditingCampaign(null);
        setForm({ title: '', banner: '', activeZones: '', duration: '', status: 'active' });
        setShowModal(true);
    };

    const openEdit = (c: Campaign) => {
        setEditingCampaign(c);
        setForm({ title: c.title, banner: c.banner, activeZones: c.activeZones, duration: c.duration, status: c.status });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (editingCampaign) {
            await dispatch(updateCampaign({ id: editingCampaign.id, data: form }));
        } else {
            await dispatch(createCampaign(form));
        }
        setShowModal(false);
        dispatch(fetchCampaigns({}));
    };

    const handleDelete = async (id: string) => {
        await dispatch(deleteCampaign(id));
        setDeleteConfirm(null);
    };

    const handleBannerUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => setForm(p => ({ ...p, banner: reader.result as string }));
        reader.readAsDataURL(file);
    };

    const statusColor = (s: string) => s === 'active' ? 'bg-emerald-50 text-emerald-600' : s === 'paused' ? 'bg-amber-50 text-amber-600' : 'bg-slate-100 text-slate-500';

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Campaign Management</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">Create and manage marketing campaigns</p>
                </div>
                <button onClick={openCreate} className="bg-primary text-white px-6 py-3 rounded-2xl font-black shadow-lg shadow-primary/20 flex items-center gap-2 text-sm uppercase tracking-widest hover:bg-primary/90 transition-all">
                    <Plus size={18} /> New Campaign
                </button>
            </div>

            {/* Search */}
            <div className="bg-white p-4 rounded-[1.5rem] border border-slate-200">
                <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search campaigns..." className="w-full bg-slate-50 border-none rounded-xl py-3 pl-12 pr-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" />
                </div>
            </div>

            {error && <div className="bg-rose-50 text-rose-600 p-4 rounded-2xl text-sm font-bold">{error}</div>}

            {/* Loading */}
            {loading && campaigns.length === 0 && (
                <div className="flex justify-center py-20">
                    <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                </div>
            )}

            {/* Empty */}
            {!loading && campaigns.length === 0 && (
                <div className="text-center py-20">
                    <Megaphone size={48} className="mx-auto text-slate-300 mb-4" />
                    <p className="text-slate-400 font-bold">No campaigns yet</p>
                    <button onClick={openCreate} className="mt-4 text-primary font-black text-sm uppercase tracking-widest hover:underline">Create your first campaign</button>
                </div>
            )}

            {/* Campaigns Grid */}
            <div className="space-y-6">
                {campaigns.map((camp) => (
                    <motion.div key={camp.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm flex flex-col md:flex-row items-start md:items-center gap-6 group hover:shadow-xl transition-all">
                        <div className="w-full md:w-48 h-32 bg-slate-100 rounded-3xl overflow-hidden flex-shrink-0">
                            {camp.banner ? (
                                <img src={camp.banner} alt={camp.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageIcon size={32} /></div>
                            )}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2 gap-3">
                                <h3 className="text-xl font-black text-slate-900 truncate">{camp.title}</h3>
                                <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex-shrink-0 ${statusColor(camp.status)}`}>{camp.status}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-6 mt-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400"><Megaphone size={16} /></div>
                                    <div>
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Zones</p>
                                        <p className="text-xs font-bold text-slate-700">{camp.activeZones}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400"><Calendar size={16} /></div>
                                    <div>
                                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Duration</p>
                                        <p className="text-xs font-bold text-slate-700">{camp.duration}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="flex md:flex-col gap-2">
                            <button onClick={() => dispatch(toggleCampaignStatus(camp.id))} className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors" title={camp.status === 'active' ? 'Pause' : 'Activate'}>
                                {camp.status === 'active' ? <Pause size={18} className="text-amber-500" /> : <Play size={18} className="text-emerald-500" />}
                            </button>
                            <button onClick={() => openEdit(camp)} className="p-3 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-colors"><Edit3 size={18} /></button>
                            <button onClick={() => setDeleteConfirm(camp.id)} className="p-3 bg-rose-50 text-rose-500 hover:bg-rose-100 rounded-2xl transition-colors"><Trash2 size={18} /></button>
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
                                    <h3 className="text-xl font-black text-slate-900">{editingCampaign ? 'Edit Campaign' : 'New Campaign'}</h3>
                                    <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-xl"><X size={20} /></button>
                                </div>
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Campaign Title *</label>
                                        <input required value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" placeholder="e.g. Winter Food Festival" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Banner Image *</label>
                                        {form.banner && <img src={form.banner} alt="Preview" className="w-full h-32 object-cover rounded-xl mb-2" />}
                                        <label className="flex items-center gap-2 justify-center py-3 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-primary/50 transition-colors">
                                            <Upload size={16} className="text-slate-400" />
                                            <span className="text-xs font-bold text-slate-500">Upload banner image</span>
                                            <input type="file" accept="image/*" onChange={handleBannerUpload} className="hidden" />
                                        </label>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Active Zones *</label>
                                        <input required value={form.activeZones} onChange={e => setForm(p => ({ ...p, activeZones: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" placeholder="e.g. All Delhi, Noida" />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Duration *</label>
                                        <input required value={form.duration} onChange={e => setForm(p => ({ ...p, duration: e.target.value }))} className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none" placeholder="e.g. 15 Jan - 30 Jan" />
                                    </div>
                                    <button type="submit" disabled={loading} className="w-full bg-primary text-white py-3.5 rounded-xl font-black text-sm uppercase tracking-widest shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50">
                                        {loading ? 'Saving...' : editingCampaign ? 'Update Campaign' : 'Create Campaign'}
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
                            <h3 className="text-lg font-black text-slate-900 mb-2">Delete Campaign?</h3>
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

export default Promotions;
