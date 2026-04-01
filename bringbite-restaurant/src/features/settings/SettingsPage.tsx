import { useState, useEffect } from 'react';
import {
    Store, Clock, Upload,
    Bell, CreditCard, Shield, Save, Camera, ShieldCheck, Zap
} from 'lucide-react';
import Button from '../../shared/Button';
import api from '../../services/api';

interface SettingsFormData {
    restaurantName: string;
    email: string;
    phone: string;
    address: string;
    website: string;
    openTime: string;
    closeTime: string;
    minOrder: number;
    deliveryFee: number;
    deliveryRadius: number;
    acceptingOrders: boolean;
    fssaiLicense: string;
    avgPrepTime: number;
    isBusyMode: boolean;
    emailNotifications: boolean;
    smsNotifications: boolean;
    pushNotifications: boolean;
    bankAccountNumber: string;
    bankIfsc: string;
    bankName: string;
    accountHolderName: string;
}

const Settings = () => {
    const [activeTab, setActiveTab] = useState('general');
    const [saving, setSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [formData, setFormData] = useState<SettingsFormData>({
        restaurantName: 'The Burger Hub',
        email: 'contact@burgerhub.com',
        phone: '+91 98765 43210',
        address: 'Sector 45, Gurgaon, Haryana 122003',
        website: 'www.burgerhub.com',
        openTime: '10:00',
        closeTime: '23:00',
        minOrder: 100,
        deliveryFee: 35,
        deliveryRadius: 5,
        acceptingOrders: true,
        fssaiLicense: '12345678901234',
        avgPrepTime: 25,
        isBusyMode: false,
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
        bankAccountNumber: '',
        bankIfsc: '',
        bankName: '',
        accountHolderName: ''
    });

    const tabs = [
        { id: 'general', label: 'General', icon: Store },
        { id: 'operations', label: 'Operations', icon: Clock },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'payments', label: 'Payments', icon: CreditCard }
    ];

    const handleSave = async () => {
        setSaving(true);
        try {
            await api.put('/restaurant/settings', {
                restaurantName: formData.restaurantName,
                email: formData.email,
                phone: formData.phone,
                address: formData.address,
                website: formData.website,
                openTime: formData.openTime,
                closeTime: formData.closeTime,
                minOrder: formData.minOrder,
                deliveryFee: formData.deliveryFee,
                deliveryRadius: formData.deliveryRadius,
                acceptingOrders: formData.acceptingOrders,
                fssaiLicense: formData.fssaiLicense,
                avgPrepTime: formData.avgPrepTime,
                isBusyMode: formData.isBusyMode,
                emailNotifications: formData.emailNotifications,
                smsNotifications: formData.smsNotifications,
                pushNotifications: formData.pushNotifications,
                bankAccountNumber: formData.bankAccountNumber,
                bankIfsc: formData.bankIfsc,
                bankName: formData.bankName,
                accountHolderName: formData.accountHolderName,
            });
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 3000);
        } catch (error: any) {
            console.error('Failed to save settings:', error);
            alert(error?.response?.data?.message || 'Failed to save settings. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-6 md:space-y-8">
            {/* Header */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                <div className="space-y-1">
                    <h1 className="text-3xl md:text-5xl font-semibold text-slate-900 tracking-tight">Settings</h1>
                    <p className="text-slate-500 text-xs md:text-sm font-semibold uppercase tracking-widest">Store Management</p>
                </div>
                <Button
                    variant="primary"
                    className="w-full sm:w-auto h-12 md:h-14 px-8 rounded-2xl shadow-xl shadow-primary/20 group"
                    onClick={handleSave}
                    disabled={saving}
                >
                    <Save size={18} className="group-hover:scale-110 transition-transform" />
                    <span className="ml-2 font-semibold text-[10px] md:text-xs uppercase tracking-[0.2em]">
                        {saving ? 'Saving...' : saveSuccess ? 'Saved ✓' : 'Save Changes'}
                    </span>
                </Button>
            </header>

            {/* Tabs */}
            <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm overflow-x-auto no-scrollbar scroll-smooth">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap transition-all ${activeTab === tab.id
                            ? 'bg-primary text-white shadow-lg shadow-primary/30'
                            : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
                            }`}
                    >
                        <tab.icon size={16} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Content */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                {activeTab === 'general' && (
                    <div className="p-6 md:p-10 space-y-8 md:space-y-12">
                        {/* Restaurant Logo */}
                        <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
                            <div>
                                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-4">Store Identity</label>
                                <div className="w-24 h-24 md:w-32 md:h-32 bg-primary rounded-[2rem] flex items-center justify-center shadow-xl shadow-primary/20 ring-4 ring-slate-50">
                                    <Store size={48} className="text-white" />
                                </div>
                            </div>
                            <div className="flex-1 space-y-4">
                                <h4 className="font-semibold text-slate-900 text-xl md:text-2xl tracking-tight">Store Branding</h4>
                                <p className="text-slate-500 text-xs md:text-sm font-medium max-w-md">Update your restaurant logo and how customers see your brand across the platform.</p>
                                <div className="flex flex-wrap gap-3">
                                    <Button variant="secondary" className="h-10 px-6 rounded-xl border-slate-100 shadow-sm">
                                        <Camera size={16} className="mr-2" />
                                        <span className="text-[10px] font-semibold uppercase tracking-widest">Update Logo</span>
                                    </Button>
                                    <p className="w-full text-slate-400 text-[10px] font-semibold uppercase tracking-widest">JPG, PNG or SVG. Max size 2MB.</p>
                                </div>
                            </div>
                        </div>

                        {/* Basic Info */}
                        <div className="space-y-6 md:space-y-8">
                            <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">Business Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Restaurant Name</label>
                                    <input
                                        type="text"
                                        value={formData.restaurantName}
                                        onChange={(e) => setFormData({ ...formData, restaurantName: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Phone Number</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Website URL</label>
                                    <input
                                        type="url"
                                        value={formData.website}
                                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Physical Address</label>
                                <textarea
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    rows={3}
                                    className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all resize-none"
                                />
                            </div>

                            <div className="space-y-6 md:space-y-8 pt-8">
                                <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">Compliance & Regulatory</h3>
                                <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 flex flex-col md:flex-row items-center gap-8 ring-4 ring-white">
                                    <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center shrink-0">
                                        <ShieldCheck size={40} />
                                    </div>
                                    <div className="flex-1 space-y-4 text-center md:text-left">
                                        <div className="space-y-1">
                                            <h4 className="font-semibold text-slate-900 text-xl tracking-tight uppercase">FSSAI License</h4>
                                            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest">Mandatory for operational status</p>
                                        </div>
                                        <div className="flex flex-col sm:flex-row gap-4">
                                            <input
                                                type="text"
                                                value={formData.fssaiLicense}
                                                onChange={(e) => setFormData({ ...formData, fssaiLicense: e.target.value })}
                                                className="flex-1 px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-mono text-xs tracking-widest"
                                                placeholder="Enter 14-digit FSSAI Number"
                                            />
                                            <Button variant="secondary" className="h-14 px-8 rounded-2xl border-slate-200 bg-white">
                                                <Upload size={18} className="mr-2" />
                                                <span className="text-[10px] font-bold uppercase tracking-widest">Verify Document</span>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'operations' && (
                    <div className="p-6 md:p-10 space-y-12">
                        {/* Operating Hours */}
                        <div className="space-y-8">
                            <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">Operating Hours</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Opening Time</label>
                                    <input
                                        type="time"
                                        value={formData.openTime}
                                        onChange={(e) => setFormData({ ...formData, openTime: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Closing Time</label>
                                    <input
                                        type="time"
                                        value={formData.closeTime}
                                        onChange={(e) => setFormData({ ...formData, closeTime: e.target.value })}
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                            </div>

                            <div className="space-y-8 pt-8">
                                <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">Order Flow & Prep Control</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                    <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 ring-4 ring-white">
                                        <div className="space-y-4">
                                            <div className="flex items-center gap-3 text-slate-900">
                                                <Clock size={20} className="text-primary" />
                                                <h4 className="font-semibold text-sm uppercase tracking-tight">Average Prep Time</h4>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <input
                                                    type="number"
                                                    value={formData.avgPrepTime}
                                                    onChange={(e) => setFormData({ ...formData, avgPrepTime: Number(e.target.value) })}
                                                    className="w-24 px-6 py-4 bg-white border border-slate-200 rounded-2xl focus:outline-none font-semibold text-center text-lg"
                                                />
                                                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Minutes per order</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="p-8 bg-slate-900 rounded-[2.5rem] border border-slate-800 ring-4 ring-white text-white group overflow-hidden relative">
                                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-bl-[5rem] blur-2xl group-hover:bg-primary/30 transition-colors" />
                                        <label className="flex items-center justify-between cursor-pointer relative z-10">
                                            <div className="space-y-1">
                                                <h4 className="font-semibold text-lg uppercase tracking-tight flex items-center gap-2">
                                                    <Zap size={18} className={formData.isBusyMode ? 'text-primary fill-primary' : ''} />
                                                    Busy Mode
                                                </h4>
                                                <p className="text-slate-400 text-[9px] font-bold uppercase tracking-[0.2em]">Adds +10m to customer ETA</p>
                                            </div>
                                            <div className="relative shrink-0">
                                                <input
                                                    type="checkbox"
                                                    checked={formData.isBusyMode}
                                                    onChange={(e) => setFormData({ ...formData, isBusyMode: e.target.checked })}
                                                    className="sr-only peer"
                                                />
                                                <div className="w-14 h-8 bg-white/10 rounded-full peer-checked:bg-primary transition-colors"></div>
                                                <div className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6 shadow-xl"></div>
                                            </div>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Delivery Settings */}
                        <div className="space-y-8">
                            <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">Logistics Settings</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Minimum Order (₹)</label>
                                    <input
                                        type="number"
                                        value={formData.minOrder}
                                        onChange={(e) => setFormData({ ...formData, minOrder: Number(e.target.value) })}
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Delivery Fee (₹)</label>
                                    <input
                                        type="number"
                                        value={formData.deliveryFee}
                                        onChange={(e) => setFormData({ ...formData, deliveryFee: Number(e.target.value) })}
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">Delivery Radius (km)</label>
                                    <input
                                        type="number"
                                        value={formData.deliveryRadius}
                                        onChange={(e) => setFormData({ ...formData, deliveryRadius: Number(e.target.value) })}
                                        className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Status Toggle */}
                        <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 ring-4 ring-white">
                            <label className="flex items-center justify-between cursor-pointer gap-4">
                                <div>
                                    <h4 className="font-semibold text-slate-900 text-lg uppercase tracking-tight mb-1">Store Acceptance</h4>
                                    <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest">Toggle to start or stop accepting new orders</p>
                                </div>
                                <div className="relative shrink-0">
                                    <input
                                        type="checkbox"
                                        checked={formData.acceptingOrders}
                                        onChange={(e) => setFormData({ ...formData, acceptingOrders: e.target.checked })}
                                        className="sr-only peer"
                                    />
                                    <div className="w-16 h-9 bg-slate-200 rounded-full peer-checked:bg-emerald-500 transition-colors shadow-inner"></div>
                                    <div className="absolute left-1.5 top-1.5 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-7 shadow-lg ring-2 ring-white"></div>
                                </div>
                            </label>
                        </div>
                    </div>
                )}

                {activeTab === 'notifications' && (
                    <div className="p-6 md:p-10 space-y-8">
                        <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">Notification Preferences</h3>
                        <div className="space-y-4">
                            {([
                                { key: 'emailNotifications' as const, label: 'Email Notifications', desc: 'Receive order updates via email' },
                                { key: 'smsNotifications' as const, label: 'SMS Notifications', desc: 'Get SMS alerts for new orders' },
                                { key: 'pushNotifications' as const, label: 'Push Notifications', desc: 'Browser push notifications' }
                            ] as const).map((item) => (
                                <div key={item.key} className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 ring-4 ring-white">
                                    <label className="flex items-center justify-between cursor-pointer gap-4">
                                        <div>
                                            <h4 className="font-semibold text-slate-900 text-lg uppercase tracking-tight mb-1">{item.label}</h4>
                                            <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest">{item.desc}</p>
                                        </div>
                                        <div className="relative shrink-0">
                                            <input
                                                type="checkbox"
                                                checked={formData[item.key]}
                                                onChange={(e) => setFormData({ ...formData, [item.key]: e.target.checked })}
                                                className="sr-only peer"
                                            />
                                            <div className="w-16 h-9 bg-slate-200 rounded-full peer-checked:bg-primary transition-colors shadow-inner"></div>
                                            <div className="absolute left-1.5 top-1.5 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-7 shadow-lg ring-2 ring-white"></div>
                                        </div>
                                    </label>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {activeTab === 'payments' && (
                    <div className="p-6 md:p-10 space-y-12">
                        <div className="space-y-8">
                            <h3 className="font-semibold text-slate-900 text-lg uppercase tracking-tight pb-4 border-b border-slate-50">Settlement Methods</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    { name: 'Cash on Delivery', enabled: true },
                                    { name: 'UPI Payments', enabled: true },
                                    { name: 'Credit/Debit Cards', enabled: true },
                                    { name: 'Digital Wallets', enabled: false }
                                ].map((method) => (
                                    <div key={method.name} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between ring-4 ring-white">
                                        <span className="font-semibold text-slate-900 text-xs uppercase tracking-widest">{method.name}</span>
                                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-semibold uppercase tracking-widest ${method.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                                            }`}>
                                            {method.enabled ? 'Enabled' : 'Disabled'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="p-8 bg-primary/5 rounded-[2.5rem] border border-primary/20 ring-4 ring-white">
                            <h4 className="font-semibold text-primary text-xl tracking-tight mb-2 flex items-center gap-2 uppercase">
                                <Shield size={24} />
                                Settlement Bank
                            </h4>
                            <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-[0.2em] mb-8">Your earnings will be transferred to this secure account</p>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-primary uppercase tracking-widest ml-1">Account Number</label>
                                    <input
                                        type="text"
                                        placeholder="XXXX XXXX XXXX 1234"
                                        value={formData.bankAccountNumber}
                                        onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                                        className="w-full px-6 py-4 bg-white border border-primary/10 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-primary uppercase tracking-widest ml-1">IFSC Code</label>
                                    <input
                                        type="text"
                                        placeholder="SBIN0001234"
                                        value={formData.bankIfsc}
                                        onChange={(e) => setFormData({ ...formData, bankIfsc: e.target.value.toUpperCase() })}
                                        className="w-full px-6 py-4 bg-white border border-primary/10 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-primary uppercase tracking-widest ml-1">Bank Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. HDFC Bank"
                                        value={formData.bankName}
                                        onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                                        className="w-full px-6 py-4 bg-white border border-primary/10 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-[10px] font-semibold text-primary uppercase tracking-widest ml-1">Account Holder Name</label>
                                    <input
                                        type="text"
                                        placeholder="As per bank records"
                                        value={formData.accountHolderName}
                                        onChange={(e) => setFormData({ ...formData, accountHolderName: e.target.value })}
                                        className="w-full px-6 py-4 bg-white border border-primary/10 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Settings;
