import React, { useState, useEffect } from 'react';
/// <reference types="vite/client" />
import { Search, Settings, Edit2, MapPin, X, Plus, Trash2 } from 'lucide-react';

const DeliveryBoyCommission = () => {
    const [searchQuery, setSearchQuery] = useState('');

    const [commissions, setCommissions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [editingRule, setEditingRule] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        minDistance: 0.5,
        maxDistance: '',
        commissionPerKm: 15,
        basePayout: 15,
        isActive: true
    });

    useEffect(() => {
        fetchCommissions();
    }, [searchQuery]);

    const fetchCommissions = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/delivery/commissions?search=${searchQuery}`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (result.success) {
                setCommissions(result.data);
            }
        } catch (error) {
            console.error('Failed to fetch commissions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleToggle = async (id: string, currentStatus: boolean) => {
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/delivery/commissions/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ isActive: !currentStatus })
            });
            const result = await response.json();
            if (result.success) {
                fetchCommissions();
            }
        } catch (error) {
            console.error('Failed to toggle status:', error);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/delivery/commissions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(editingRule ? { ...formData, id: editingRule.id } : formData)
            });
            const result = await response.json();
            if (result.success) {
                setShowModal(false);
                fetchCommissions();
            }
        } catch (error) {
            console.error('Failed to save rule:', error);
        }
    };

    const handleEdit = (rule: any) => {
        setEditingRule(rule);
        setFormData({
            name: rule.name,
            minDistance: rule.minDistance,
            maxDistance: rule.maxDistance || '',
            commissionPerKm: rule.commissionPerKm,
            basePayout: rule.basePayout,
            isActive: rule.isActive
        });
        setShowModal(true);
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this rule?')) return;
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            await fetch(`${apiUrl}/api/admin/delivery/commissions/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            fetchCommissions();
        } catch (error) {
            console.error('Failed to delete rule:', error);
        }
    };

    const filteredCommissions = commissions;

    return (
        <div className="p-6">
            <div className="bg-white rounded-lg shadow-sm">
                {/* Header */}
                <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center shadow-sm">
                            <span className="text-xl font-semibold text-slate-700">₹</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-xl font-bold text-slate-900">
                                Delivery Boy Commission 
                            </h1>
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-xs font-bold ring-1 ring-slate-200">
                                {commissions.length}
                            </span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button className="w-10 h-10 border border-slate-200 rounded-lg flex items-center justify-center hover:bg-slate-50 transition-colors text-slate-600 shadow-sm">
                            <Settings size={18} />
                        </button>
                    </div>
                </div>

                {/* Info Card */}
                <div className="p-6 border-b border-slate-200">
                    <div className="flex items-start gap-3 bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <MapPin size={20} className="text-blue-600 mt-0.5" />
                        <div>
                            <h2 className="text-sm font-semibold text-slate-900 mb-1">Distance-Based Commission System</h2>
                            <p className="text-sm text-slate-600">
                                Commission is calculated as: <span className="font-medium">Base Payout + (Distance × Commission Per Km)</span>. Each rule applies to a specific distance range. For orders outside any range, the nearest applicable rule will be used.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Search */}
                <div className="p-6 border-b border-slate-200">
                    <div className="relative w-80">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                        <input
                            type="text"
                            placeholder="Ex: Search by name or distance..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500/50 outline-none placeholder:text-slate-400"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-slate-100 bg-slate-50/50">
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    SI
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    NAME
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    MIN DISTANCE (KM)
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    MAX DISTANCE (KM)
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    AMOUNT PER/KM (₹)
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    BASE PAYOUT (₹)
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    STATUS
                                </th>
                                <th className="text-left py-3 px-6 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                                    ACTION
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCommissions.map((item, index) => (
                                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {index + 1}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {item.name}
                                    </td>
                                    <td className="py-4 px-6 text-sm text-slate-900">
                                        {item.minDistance} km
                                    </td>
                                        <td className="py-4 px-6 text-sm text-slate-900">
                                            {item.maxDistance ? `${item.maxDistance} km` : 'Unlimited'}
                                        </td>
                                        <td className="py-5 px-6 text-sm font-medium text-emerald-600">
                                            ₹{item.commissionPerKm}
                                        </td>
                                        <td className="py-5 px-6 text-sm font-medium text-indigo-600">
                                            ₹{item.basePayout}
                                        </td>
                                        <td className="py-5 px-6">
                                            <label className="relative inline-flex items-center cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={item.isActive}
                                                    onChange={() => handleToggle(item.id, item.isActive)}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                                            </label>
                                        </td>
                                        <td className="py-5 px-6 text-right">
                                            <button
                                                onClick={() => handleEdit(item)}
                                                className="p-1.5 border border-blue-100 bg-blue-50/50 hover:bg-blue-100 rounded-lg transition-colors inline-flex items-center"
                                                title="Edit"
                                            >
                                                <Edit2 size={16} className="text-blue-600" />
                                            </button>
                                        </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredCommissions.length === 0 && (
                    <div className="py-12 text-center text-slate-500">
                        No commission rules found
                    </div>
                )}
            </div>

            {/* Edit/Add Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
                        <div className="p-6 border-b border-slate-200 flex items-center justify-between">
                            <h2 className="text-xl font-bold text-slate-900">
                                {editingRule ? 'Edit Commission Rule' : 'New Commission Rule'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-slate-100 rounded-full">
                                <X size={20} className="text-slate-400" />
                            </button>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Minimum Distance (km) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.minDistance}
                                        onChange={(e) => setFormData({ ...formData, minDistance: parseFloat(e.target.value) })}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Maximum Distance (km)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.maxDistance}
                                        onChange={(e) => setFormData({ ...formData, maxDistance: e.target.value })}
                                        placeholder="Leave empty for unlimited"
                                        className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Commission Per Kilometer (₹) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.commissionPerKm}
                                        onChange={(e) => setFormData({ ...formData, commissionPerKm: parseFloat(e.target.value) })}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Base Payout (₹) *</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.basePayout}
                                        onChange={(e) => setFormData({ ...formData, basePayout: parseFloat(e.target.value) })}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 outline-none"
                                    />
                                </div>
                            </div>
                            <div className="pt-4 flex items-center justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-6 py-2 border border-slate-300 rounded-xl text-slate-700 hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors font-semibold"
                                >
                                    {editingRule ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DeliveryBoyCommission;
