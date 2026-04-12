import React, { useState, useEffect } from 'react';
/// <reference types="vite/client" />
import { PhoneCall, Info, Activity, AlertTriangle, Shield, ShieldCheck, Save } from 'lucide-react';

const DeliveryEmergencyHelp = () => {
    const [numbers, setNumbers] = useState({
        medical_emergency_number: '',
        accident_helpline_number: '',
        police_emergency_number: '',
        insurance_emergency_number: ''
    });
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/settings`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await response.json();
            if (result.success) {
                setNumbers({
                    medical_emergency_number: result.data.medical_emergency_number || '',
                    accident_helpline_number: result.data.accident_helpline_number || '',
                    police_emergency_number: result.data.police_emergency_number || '',
                    insurance_emergency_number: result.data.insurance_emergency_number || ''
                });
            }
        } catch (error) {
            console.error('Failed to fetch settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const token = localStorage.getItem('adminToken');
            const apiUrl = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';
            const response = await fetch(`${apiUrl}/api/admin/settings`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ settings: numbers })
            });
            const result = await response.json();
            if (result.success) {
                alert('Emergency numbers saved successfully!');
            }
        } catch (error) {
            console.error('Failed to save settings:', error);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="p-6">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 max-w-4xl mx-auto overflow-hidden">
                {/* Header */}
                <div className="p-8 border-b border-slate-50 flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-center shadow-sm">
                        <PhoneCall size={24} className="text-slate-700" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">Delivery Emergency Help</h1>
                        <p className="text-sm text-slate-500 mt-1">Manage emergency contact numbers for delivery partners</p>
                    </div>
                </div>

                {/* Notice Box */}
                <div className="px-8 pt-8">
                    <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-5 flex items-start gap-4">
                        <div className="w-10 h-10 bg-white border border-blue-100 rounded-xl flex items-center justify-center shadow-sm shrink-0">
                            <Info size={20} className="text-blue-600" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-blue-900">Important Information</h3>
                            <p className="text-sm text-blue-700 mt-1 leading-relaxed">
                                These phone numbers will be displayed to delivery partners in the emergency help section. When a delivery partner clicks on any emergency option, it will automatically dial the corresponding number.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form Section */}
                <form onSubmit={handleSave} className="p-8 space-y-8">
                    {/* Medical */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Activity size={18} className="text-rose-500" />
                            <h4 className="text-sm font-bold text-slate-900">Medical Emergency</h4>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-slate-500">Phone number for medical emergencies (e.g., 108, +91-XXX-XXX-XXXX)</label>
                            <input
                                type="text"
                                value={numbers.medical_emergency_number}
                                onChange={(e) => setNumbers({ ...numbers, medical_emergency_number: e.target.value })}
                                placeholder="7610416911"
                                className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-300 focus:bg-white focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                            />
                        </div>
                    </div>

                    {/* Accident */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <AlertTriangle size={18} className="text-amber-500" />
                            <h4 className="text-sm font-bold text-slate-900">Accident Helpline</h4>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-slate-500">Phone number for accident helpline</label>
                            <input
                                type="text"
                                value={numbers.accident_helpline_number}
                                onChange={(e) => setNumbers({ ...numbers, accident_helpline_number: e.target.value })}
                                placeholder="7610416911"
                                className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-300 focus:bg-white focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                            />
                        </div>
                    </div>

                    {/* Police */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <Shield size={18} className="text-indigo-500" />
                            <h4 className="text-sm font-bold text-slate-900">Contact Police</h4>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-slate-500">Phone number for police emergency (e.g., 100)</label>
                            <input
                                type="text"
                                value={numbers.police_emergency_number}
                                onChange={(e) => setNumbers({ ...numbers, police_emergency_number: e.target.value })}
                                placeholder="7610416911"
                                className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-300 focus:bg-white focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                            />
                        </div>
                    </div>

                    {/* Insurance */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <ShieldCheck size={18} className="text-emerald-500" />
                            <h4 className="text-sm font-bold text-slate-900">Insurance</h4>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs text-slate-500">Phone number for insurance claims and policy help</label>
                            <input
                                type="text"
                                value={numbers.insurance_emergency_number}
                                onChange={(e) => setNumbers({ ...numbers, insurance_emergency_number: e.target.value })}
                                placeholder="7610416911"
                                className="w-full px-5 py-3.5 bg-slate-50/50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-300 focus:bg-white focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                            />
                        </div>
                    </div>

                    {/* Save Button */}
                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={saving}
                            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-3 shadow-md shadow-blue-500/20 active:scale-95 transition-all"
                        >
                            <Save size={20} />
                            {saving ? 'Saving...' : 'Save Emergency Numbers'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DeliveryEmergencyHelp;
