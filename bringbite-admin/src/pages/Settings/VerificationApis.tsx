import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShieldCheck,
    Key,
    Eye,
    EyeOff,
    Save,
    Trash2,
    Check,
    X,
    AlertTriangle,
    Loader2,
    ChevronDown,
    Lock,
    Zap,
    RefreshCw,
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost:5000';

// ─── Types ──────────────────────────────────────────────────────────────────────

interface CredentialField {
    label: string;
    masked: string;
    configured: boolean;
}

interface Provider {
    id: string;
    name: string;
    credentials: Record<string, CredentialField>;
    hasCredentials: boolean;
    enabled: boolean;
}

interface VerificationData {
    providers: Provider[];
    activeMethod: string;
}

// ─── Provider Branding ──────────────────────────────────────────────────────────

const PROVIDER_META: Record<string, { color: string; bgColor: string; borderColor: string; icon: string; description: string }> = {
    IDFY: {
        color: '#6366F1',
        bgColor: '#EEF2FF',
        borderColor: '#C7D2FE',
        icon: '🔍',
        description: 'Identity verification & KYC platform by IDfy',
    },
    CASHFREE: {
        color: '#059669',
        bgColor: '#ECFDF5',
        borderColor: '#A7F3D0',
        icon: '💳',
        description: 'Payment gateway with bank verification by Cashfree',
    },
};

// ─── Toast Component ────────────────────────────────────────────────────────────

const Toast = ({ message, type, onClose }: { message: string; type: 'success' | 'error'; onClose: () => void }) => (
    <motion.div
        initial={{ opacity: 0, y: -20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -20, scale: 0.95 }}
        className={`fixed top-6 right-6 z-[100] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl text-sm font-bold ${type === 'success'
                ? 'bg-emerald-500 text-white shadow-emerald-500/30'
                : 'bg-rose-500 text-white shadow-rose-500/30'
            }`}
    >
        {type === 'success' ? <Check size={18} /> : <AlertTriangle size={18} />}
        {message}
        <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100">
            <X size={16} />
        </button>
    </motion.div>
);

// ─── Main Component ─────────────────────────────────────────────────────────────

const VerificationApis = () => {
    const [data, setData] = useState<VerificationData | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState<string | null>(null);
    const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    // Form state for each provider's credentials
    const [editMode, setEditMode] = useState<Record<string, boolean>>({});
    const [formValues, setFormValues] = useState<Record<string, Record<string, string>>>({});
    const [showValues, setShowValues] = useState<Record<string, boolean>>({});

    const token = localStorage.getItem('admin_token') || '';

    // ── Fetch Data ────────────────────────────────────────────────────────────────

    const fetchData = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${API_BASE_URL}/api/admin/settings/verification-apis`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (response.data?.success) {
                setData(response.data.data);
            }
        } catch (error: any) {
            showToast(error.response?.data?.message || 'Failed to load verification settings', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // ── Toast Helper ──────────────────────────────────────────────────────────────

    const showToast = (message: string, type: 'success' | 'error') => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 4000);
    };

    // ── Save Credentials ──────────────────────────────────────────────────────────

    const handleSaveCredentials = async (providerId: string) => {
        const credentials = formValues[providerId];
        if (!credentials) return;

        // Check if any values are filled
        const hasValues = Object.values(credentials).some(v => v && v.trim());
        if (!hasValues) {
            showToast('Please fill in at least one credential field', 'error');
            return;
        }

        try {
            setSaving(providerId);
            await axios.post(
                `${API_BASE_URL}/api/admin/settings/verification-apis`,
                {
                    provider: providerId,
                    credentials,
                    enabled: data?.providers.find(p => p.id === providerId)?.enabled ?? false,
                },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            showToast(`${providerId} credentials saved & encrypted successfully`, 'success');
            setEditMode(prev => ({ ...prev, [providerId]: false }));
            setFormValues(prev => ({ ...prev, [providerId]: {} }));
            await fetchData();
        } catch (error: any) {
            showToast(error.response?.data?.message || 'Failed to save credentials', 'error');
        } finally {
            setSaving(null);
        }
    };

    // ── Toggle Enabled ────────────────────────────────────────────────────────────

    const handleToggleEnabled = async (providerId: string, enabled: boolean) => {
        try {
            setSaving(providerId);
            await axios.post(
                `${API_BASE_URL}/api/admin/settings/verification-apis`,
                { provider: providerId, enabled, credentials: {} },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            showToast(`${providerId} ${enabled ? 'enabled' : 'disabled'}`, 'success');
            await fetchData();
        } catch (error: any) {
            showToast(error.response?.data?.message || 'Failed to update status', 'error');
        } finally {
            setSaving(null);
        }
    };

    // ── Set Active Method ─────────────────────────────────────────────────────────

    const handleSetActiveMethod = async (method: string) => {
        try {
            setSaving('active');
            await axios.post(
                `${API_BASE_URL}/api/admin/settings/verification-apis`,
                { activeMethod: method },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            showToast(`Active verification method set to ${method || 'None'}`, 'success');
            await fetchData();
        } catch (error: any) {
            showToast(error.response?.data?.message || 'Failed to update active method', 'error');
        } finally {
            setSaving(null);
        }
    };

    // ── Delete Provider ───────────────────────────────────────────────────────────

    const handleDeleteProvider = async (providerId: string) => {
        if (!confirm(`Are you sure you want to remove all ${providerId} credentials? This action cannot be undone.`)) return;

        try {
            setSaving(providerId);
            await axios.delete(
                `${API_BASE_URL}/api/admin/settings/verification-apis/${providerId}`,
                { headers: { Authorization: `Bearer ${token}` } }
            );

            showToast(`${providerId} credentials removed`, 'success');
            await fetchData();
        } catch (error: any) {
            showToast(error.response?.data?.message || 'Failed to remove credentials', 'error');
        } finally {
            setSaving(null);
        }
    };

    // ── Loading State ─────────────────────────────────────────────────────────────

    if (loading) {
        return (
            <div className="max-w-[1200px] mx-auto flex items-center justify-center min-h-[400px]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading verification settings...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-[1200px] mx-auto space-y-10">
            {/* Toast */}
            <AnimatePresence>
                {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
            </AnimatePresence>

            {/* ── Header ─────────────────────────────────────────────────────────────── */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-black text-slate-900 tracking-tight">Verification APIs</h2>
                    <p className="text-slate-500 font-bold text-sm mt-1 uppercase tracking-wider">
                        Configure bank account verification services
                    </p>
                </div>
                <button
                    onClick={fetchData}
                    className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                >
                    <RefreshCw size={14} />
                    Refresh
                </button>
            </div>

            {/* ── Security Banner ────────────────────────────────────────────────────── */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-[2rem] p-8 flex items-start gap-6">
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <Lock size={24} className="text-amber-400" />
                </div>
                <div>
                    <h3 className="text-white font-black text-sm mb-1">AES-256 Encrypted Storage</h3>
                    <p className="text-slate-400 text-xs font-semibold leading-relaxed">
                        All API credentials are encrypted using AES-256-GCM before storing in the database.
                        Even with database access, credentials appear as encrypted gibberish.
                        Decryption only happens in memory at the moment of API calls — never logged or exposed.
                    </p>
                </div>
            </div>

            {/* ── Active Method Selector ──────────────────────────────────────────────── */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-primary/5 rounded-xl flex items-center justify-center">
                        <Zap size={20} className="text-primary" />
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-slate-900">Active Verification Method</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                            Select which provider handles bank account verification
                        </p>
                    </div>
                </div>

                <div className="relative inline-block">
                    <select
                        value={data?.activeMethod || ''}
                        onChange={(e) => handleSetActiveMethod(e.target.value)}
                        disabled={saving === 'active'}
                        className="appearance-none bg-slate-50 border-2 border-slate-200 rounded-2xl py-4 pl-6 pr-14 text-sm font-black text-slate-900 focus:ring-2 focus:ring-primary/20 focus:border-primary/40 outline-none cursor-pointer min-w-[280px] transition-all hover:border-slate-300"
                    >
                        <option value="">— No Provider Selected —</option>
                        {data?.providers
                            .filter(p => p.hasCredentials && p.enabled)
                            .map(p => (
                                <option key={p.id} value={p.id}>
                                    {PROVIDER_META[p.id]?.icon} {p.name}
                                </option>
                            ))}
                    </select>
                    <ChevronDown size={18} className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                </div>

                {!data?.activeMethod && (
                    <p className="mt-3 text-xs font-semibold text-amber-600 flex items-center gap-1.5">
                        <AlertTriangle size={14} />
                        No provider selected — bank verification is currently inactive
                    </p>
                )}
            </div>

            {/* ── Provider Cards ──────────────────────────────────────────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {data?.providers.map((provider) => {
                    const meta = PROVIDER_META[provider.id] || {
                        color: '#6B7280',
                        bgColor: '#F9FAFB',
                        borderColor: '#E5E7EB',
                        icon: '🔑',
                        description: 'Verification provider',
                    };
                    const isEditing = editMode[provider.id] || false;
                    const isActive = data.activeMethod === provider.id;
                    const isSaving = saving === provider.id;

                    return (
                        <motion.div
                            key={provider.id}
                            layout
                            className={`bg-white rounded-[2.5rem] border-2 shadow-sm overflow-hidden transition-all ${isActive
                                    ? 'border-primary/30 shadow-primary/5'
                                    : 'border-slate-100'
                                }`}
                        >
                            {/* Active Indicator */}
                            {isActive && (
                                <div className="bg-gradient-to-r from-primary to-primary-dark px-6 py-2 flex items-center gap-2">
                                    <Zap size={12} className="text-white" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-white">Active Provider</span>
                                </div>
                            )}

                            <div className="p-8 space-y-6">
                                {/* Provider Header */}
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-4">
                                        <div
                                            className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl"
                                            style={{ backgroundColor: meta.bgColor }}
                                        >
                                            {meta.icon}
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-black text-slate-900">{provider.name}</h4>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                                                {meta.description}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Enable/Disable Toggle */}
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={provider.enabled}
                                            onChange={(e) => handleToggleEnabled(provider.id, e.target.checked)}
                                            disabled={isSaving || !provider.hasCredentials}
                                            className="sr-only peer"
                                        />
                                        <div className={`w-12 h-6 rounded-full peer transition-colors
                                            ${provider.hasCredentials
                                                ? 'bg-slate-200 peer-checked:bg-emerald-500'
                                                : 'bg-slate-100 cursor-not-allowed'
                                            }
                                            after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-white after:rounded-full after:h-[18px] after:w-[18px] after:transition-all
                                            peer-checked:after:translate-x-[24px]`}
                                        />
                                    </label>
                                </div>

                                {/* Status Badge */}
                                <div className="flex items-center gap-3 flex-wrap">
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${provider.hasCredentials
                                            ? 'bg-emerald-50 text-emerald-600'
                                            : 'bg-slate-50 text-slate-400'
                                        }`}>
                                        {provider.hasCredentials ? (
                                            <><Check size={12} /> Configured</>
                                        ) : (
                                            <><AlertTriangle size={12} /> Not Configured</>
                                        )}
                                    </span>

                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${provider.enabled
                                            ? 'bg-emerald-50 text-emerald-600'
                                            : 'bg-rose-50 text-rose-500'
                                        }`}>
                                        {provider.enabled ? 'Enabled ✅' : 'Disabled ⬜'}
                                    </span>
                                </div>

                                {/* Credentials Display / Edit */}
                                <div className="space-y-3">
                                    {Object.entries(provider.credentials).map(([key, field]) => (
                                        <div key={key}>
                                            <label className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1 mb-1.5 block">
                                                {field.label}
                                            </label>

                                            {isEditing ? (
                                                <div className="relative">
                                                    <Key size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                                                    <input
                                                        type={showValues[provider.id] ? 'text' : 'password'}
                                                        placeholder={field.configured ? `Current: ${field.masked}` : 'Enter credential value...'}
                                                        value={formValues[provider.id]?.[key] || ''}
                                                        onChange={(e) =>
                                                            setFormValues(prev => ({
                                                                ...prev,
                                                                [provider.id]: {
                                                                    ...prev[provider.id],
                                                                    [key]: e.target.value,
                                                                },
                                                            }))
                                                        }
                                                        className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl py-3.5 pl-11 pr-12 text-sm font-semibold focus:ring-2 focus:ring-primary/20 focus:border-primary/40 outline-none transition-all"
                                                    />
                                                    <button
                                                        onClick={() => setShowValues(prev => ({ ...prev, [provider.id]: !prev[provider.id] }))}
                                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                                    >
                                                        {showValues[provider.id] ? <EyeOff size={16} /> : <Eye size={16} />}
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-3 bg-slate-50 rounded-xl py-3.5 px-4 border border-slate-100">
                                                    <Lock size={14} className="text-slate-300" />
                                                    <span className="text-sm font-mono font-semibold text-slate-500 tracking-wider">
                                                        {field.configured ? field.masked : '—  Not configured'}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                {/* Action Buttons */}
                                <div className="pt-4 border-t border-slate-50 flex items-center gap-3">
                                    {isEditing ? (
                                        <>
                                            <button
                                                onClick={() => handleSaveCredentials(provider.id)}
                                                disabled={isSaving}
                                                className="flex-1 flex items-center justify-center gap-2 bg-slate-900 text-white py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all disabled:opacity-50"
                                            >
                                                {isSaving ? (
                                                    <><div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> Encrypting & Saving...</>
                                                ) : (
                                                    <><Save size={16} /> Save & Encrypt</>
                                                )}
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setEditMode(prev => ({ ...prev, [provider.id]: false }));
                                                    setFormValues(prev => ({ ...prev, [provider.id]: {} }));
                                                    setShowValues(prev => ({ ...prev, [provider.id]: false }));
                                                }}
                                                className="p-3.5 bg-slate-100 text-slate-400 rounded-2xl hover:bg-slate-200 hover:text-slate-600 transition-all"
                                            >
                                                <X size={18} />
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                onClick={() => setEditMode(prev => ({ ...prev, [provider.id]: true }))}
                                                className="flex-1 bg-slate-900 text-white py-3.5 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all"
                                            >
                                                {provider.hasCredentials ? 'Update Credentials' : 'Configure'}
                                            </button>
                                            {provider.hasCredentials && (
                                                <button
                                                    onClick={() => handleDeleteProvider(provider.id)}
                                                    disabled={isSaving}
                                                    className="p-3.5 bg-rose-50 text-rose-400 rounded-2xl hover:bg-rose-100 hover:text-rose-600 transition-all"
                                                    title="Remove all credentials"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {/* ── How It Works ────────────────────────────────────────────────────────── */}
            <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100">
                <h3 className="text-sm font-black text-slate-900 mb-6 flex items-center gap-2">
                    <ShieldCheck size={18} className="text-primary" />
                    How Verification Works
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {[
                        {
                            step: '01',
                            title: 'Admin Configures',
                            desc: 'You enter API credentials here. They are immediately encrypted using AES-256-GCM and stored in the database.',
                        },
                        {
                            step: '02',
                            title: 'Partner Submits',
                            desc: 'Delivery partner fills bank details in the mobile app. The app sends account number + IFSC to your backend.',
                        },
                        {
                            step: '03',
                            title: 'Backend Verifies',
                            desc: 'Backend decrypts credentials in memory, calls the active provider, and returns verified or failed to the app.',
                        },
                    ].map((item) => (
                        <div key={item.step} className="space-y-3">
                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-sm font-black text-primary border border-slate-200 shadow-sm">
                                {item.step}
                            </div>
                            <h4 className="text-sm font-black text-slate-900">{item.title}</h4>
                            <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                                {item.desc}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default VerificationApis;
