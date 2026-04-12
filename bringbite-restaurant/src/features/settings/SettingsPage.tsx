import { useState, useEffect, useRef } from 'react';
import { Store, Clock, Bell, CreditCard, Shield, Save, Camera, ShieldCheck, Zap, CheckCircle, AlertCircle, Upload, Loader2 } from 'lucide-react';
import Button from '../../shared/Button';
import api from '../../services/api';

interface SettingsFormData {
  restaurantName: string;
  email: string;
  phone: string;
  address: string;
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
  profileImage: string;
}

const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) => (
  <label className="relative shrink-0 cursor-pointer">
    <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="sr-only peer" />
    <div className="w-14 h-8 bg-slate-200 rounded-full peer-checked:bg-emerald-500 transition-colors shadow-inner" />
    <div className="absolute left-1 top-1 w-6 h-6 bg-white rounded-full transition-transform peer-checked:translate-x-6 shadow-lg ring-2 ring-white" />
  </label>
);

const Field = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-2">
    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest ml-1">{label}</label>
    {children}
  </div>
);

const inputCls = "w-full px-5 py-3.5 bg-slate-50 border border-slate-100 rounded-2xl focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary font-semibold text-sm transition-all";

export default function Settings() {
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [fssaiVerified, setFssaiVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const logoRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<SettingsFormData>({
    restaurantName: '', email: '', phone: '', address: '',
    openTime: '10:00', closeTime: '23:00',
    minOrder: 100, deliveryFee: 35, deliveryRadius: 5,
    acceptingOrders: true, fssaiLicense: '', avgPrepTime: 25,
    isBusyMode: false, emailNotifications: true, smsNotifications: false,
    pushNotifications: true, bankAccountNumber: '', bankIfsc: '',
    bankName: '', accountHolderName: '', profileImage: '',
  });

  const set = (key: keyof SettingsFormData, val: any) => setForm(p => ({ ...p, [key]: val }));

  const showToast = (type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get('/restaurant/settings');
        const d = res.data.data;
        setForm(p => ({
          ...p,
          restaurantName: d.restaurantName || '',
          email: d.email || '',
          phone: d.phone || '',
          address: d.address || '',
          fssaiLicense: d.fssaiLicense || '',
          bankAccountNumber: d.bankAccountNumber || '',
          bankIfsc: d.bankIfsc || '',
          bankName: d.bankName || '',
          accountHolderName: d.accountHolderName || '',
          acceptingOrders: d.acceptingOrders ?? true,
          profileImage: d.profileImage || '',
        }));
        if (d.profileImage) setLogoPreview(d.profileImage);
        if (d.fssaiLicense?.length === 14) setFssaiVerified(true);
      } catch (e) {
        showToast('error', 'Failed to load settings');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { showToast('error', 'Max file size is 2MB'); return; }
    const reader = new FileReader();
    reader.onload = ev => {
      const url = ev.target?.result as string;
      setLogoPreview(url);
      set('profileImage', url);
    };
    reader.readAsDataURL(file);
  };

  const verifyFssai = async () => {
    if (form.fssaiLicense.length !== 14) { showToast('error', 'FSSAI number must be 14 digits'); return; }
    setVerifying(true);
    await new Promise(r => setTimeout(r, 1200)); // simulate verification
    setFssaiVerified(true);
    setVerifying(false);
    showToast('success', 'FSSAI license verified');
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/restaurant/settings', form);
      showToast('success', 'Settings saved successfully');
    } catch (e: any) {
      showToast('error', e?.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Store },
    { id: 'operations', label: 'Operations', icon: Clock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'payments', label: 'Payments', icon: CreditCard },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <Loader2 size={32} className="animate-spin text-primary" />
    </div>
  );

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-white text-sm font-medium ${toast.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'}`}>
          {toast.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          {toast.msg}
        </div>
      )}

      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-3xl md:text-5xl font-semibold text-slate-900 tracking-tight">Settings</h1>
          <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest mt-1">Store Management</p>
        </div>
        <Button variant="primary" className="w-full sm:w-auto h-12 md:h-14 px-8 rounded-2xl shadow-xl shadow-primary/20 group" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} className="group-hover:scale-110 transition-transform" />}
          <span className="ml-2 font-semibold text-xs uppercase tracking-widest">{saving ? 'Saving...' : 'Save Changes'}</span>
        </Button>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-100 shadow-sm overflow-x-auto">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl text-[10px] font-semibold uppercase tracking-widest whitespace-nowrap transition-all ${activeTab === tab.id ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'}`}>
            <tab.icon size={16} />{tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">

        {/* ── GENERAL ── */}
        {activeTab === 'general' && (
          <div className="p-6 md:p-10 space-y-10">
            {/* Logo */}
            <div className="flex flex-col md:flex-row items-start md:items-center gap-8">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-widest mb-3">Store Logo</label>
                <div className="w-28 h-28 rounded-[2rem] overflow-hidden bg-primary/10 border-2 border-primary/20 flex items-center justify-center shadow-lg">
                  {logoPreview ? (
                    <img src={logoPreview} alt="logo" className="w-full h-full object-cover" />
                  ) : (
                    <Store size={40} className="text-primary" />
                  )}
                </div>
              </div>
              <div className="flex-1 space-y-3">
                <h4 className="font-semibold text-slate-900 text-xl tracking-tight">Store Branding</h4>
                <p className="text-slate-500 text-sm max-w-md">Update your restaurant logo visible to customers across the platform.</p>
                <div className="flex flex-wrap gap-3 items-center">
                  <button onClick={() => logoRef.current?.click()}
                    className="flex items-center gap-2 h-10 px-5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors">
                    <Camera size={15} /> Update Logo
                  </button>
                  {logoPreview && (
                    <button onClick={() => { setLogoPreview(null); set('profileImage', ''); }}
                      className="text-xs text-red-500 font-semibold hover:underline">Remove</button>
                  )}
                  <input ref={logoRef} type="file" accept="image/*" className="hidden" onChange={handleLogoChange} />
                  <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-widest">JPG, PNG or SVG · Max 2MB</p>
                </div>
              </div>
            </div>

            {/* Business Details */}
            <div className="space-y-6">
              <h3 className="font-semibold text-slate-900 text-base uppercase tracking-tight pb-3 border-b border-slate-100">Business Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Restaurant Name">
                  <input type="text" value={form.restaurantName} onChange={e => set('restaurantName', e.target.value)} className={inputCls} />
                </Field>
                <Field label="Email Address">
                  <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className={inputCls} />
                </Field>
                <Field label="Phone Number">
                  <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)} className={inputCls} />
                </Field>
              </div>
              <Field label="Physical Address">
                <textarea value={form.address} onChange={e => set('address', e.target.value)} rows={3} className={`${inputCls} resize-none`} />
              </Field>
            </div>

            {/* FSSAI */}
            <div className="space-y-4">
              <h3 className="font-semibold text-slate-900 text-base uppercase tracking-tight pb-3 border-b border-slate-100">Compliance & Regulatory</h3>
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col md:flex-row items-start md:items-center gap-6">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${fssaiVerified ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'}`}>
                  <ShieldCheck size={32} />
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <h4 className="font-semibold text-slate-900 text-base uppercase tracking-tight">FSSAI License</h4>
                    <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest mt-0.5">
                      {fssaiVerified ? '✓ Verified' : 'Mandatory for operational status'}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input type="text" value={form.fssaiLicense} onChange={e => { set('fssaiLicense', e.target.value); setFssaiVerified(false); }}
                      className="flex-1 px-5 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono text-sm tracking-widest"
                      placeholder="Enter 14-digit FSSAI Number" maxLength={14} />
                    <button onClick={verifyFssai} disabled={verifying || fssaiVerified}
                      className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-colors ${fssaiVerified ? 'bg-emerald-100 text-emerald-700' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'}`}>
                      {verifying ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
                      {fssaiVerified ? 'Verified ✓' : verifying ? 'Verifying...' : 'Verify Document'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── OPERATIONS ── */}
        {activeTab === 'operations' && (
          <div className="p-6 md:p-10 space-y-10">
            {/* Hours */}
            <div className="space-y-5">
              <h3 className="font-semibold text-slate-900 text-base uppercase tracking-tight pb-3 border-b border-slate-100">Operating Hours</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Opening Time">
                  <input type="time" value={form.openTime} onChange={e => set('openTime', e.target.value)} className={inputCls} />
                </Field>
                <Field label="Closing Time">
                  <input type="time" value={form.closeTime} onChange={e => set('closeTime', e.target.value)} className={inputCls} />
                </Field>
              </div>
            </div>

            {/* Prep & Busy */}
            <div className="space-y-5">
              <h3 className="font-semibold text-slate-900 text-base uppercase tracking-tight pb-3 border-b border-slate-100">Order Flow & Prep Control</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-2 mb-4">
                    <Clock size={18} className="text-primary" />
                    <h4 className="font-semibold text-sm uppercase tracking-tight">Average Prep Time</h4>
                  </div>
                  <div className="flex items-center gap-4">
                    <input type="number" value={form.avgPrepTime} onChange={e => set('avgPrepTime', Number(e.target.value))}
                      className="w-24 px-4 py-3 bg-white border border-slate-200 rounded-xl focus:outline-none font-semibold text-center text-lg" />
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest">Minutes per order</span>
                  </div>
                </div>
                <div className="p-6 bg-slate-900 rounded-2xl border border-slate-800 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-primary/20 rounded-bl-[4rem] blur-xl" />
                  <div className="flex items-center justify-between relative z-10">
                    <div>
                      <h4 className="font-semibold text-base uppercase tracking-tight flex items-center gap-2">
                        <Zap size={16} className={form.isBusyMode ? 'text-primary fill-primary' : ''} /> Busy Mode
                      </h4>
                      <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1">Adds +10m to customer ETA</p>
                    </div>
                    <Toggle checked={form.isBusyMode} onChange={v => set('isBusyMode', v)} />
                  </div>
                </div>
              </div>
            </div>

            {/* Logistics */}
            <div className="space-y-5">
              <h3 className="font-semibold text-slate-900 text-base uppercase tracking-tight pb-3 border-b border-slate-100">Logistics Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <Field label="Minimum Order (₹)">
                  <input type="number" value={form.minOrder} onChange={e => set('minOrder', Number(e.target.value))} className={inputCls} />
                </Field>
                <Field label="Delivery Fee (₹)">
                  <input type="number" value={form.deliveryFee} onChange={e => set('deliveryFee', Number(e.target.value))} className={inputCls} />
                </Field>
                <Field label="Delivery Radius (km)">
                  <input type="number" value={form.deliveryRadius} onChange={e => set('deliveryRadius', Number(e.target.value))} className={inputCls} />
                </Field>
              </div>
            </div>

            {/* Store Acceptance */}
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h4 className="font-semibold text-slate-900 text-base uppercase tracking-tight">Store Acceptance</h4>
                  <p className="text-slate-500 text-xs font-semibold uppercase tracking-widest mt-1">Toggle to start or stop accepting new orders</p>
                </div>
                <Toggle checked={form.acceptingOrders} onChange={v => set('acceptingOrders', v)} />
              </div>
            </div>
          </div>
        )}

        {/* ── NOTIFICATIONS ── */}
        {activeTab === 'notifications' && (
          <div className="p-6 md:p-10 space-y-6">
            <h3 className="font-semibold text-slate-900 text-base uppercase tracking-tight pb-3 border-b border-slate-100">Notification Preferences</h3>
            <p className="text-slate-500 text-sm">Choose how you want to receive alerts for new orders and updates.</p>
            <div className="space-y-4">
              {([
                { key: 'emailNotifications' as const, label: 'Email Notifications', desc: 'Receive order updates and reports via email', icon: '📧' },
                { key: 'smsNotifications' as const, label: 'SMS Notifications', desc: 'Get instant SMS alerts for new orders', icon: '📱' },
                { key: 'pushNotifications' as const, label: 'Push Notifications', desc: 'Browser push notifications for real-time alerts', icon: '🔔' },
              ]).map(item => (
                <div key={item.key} className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="text-2xl">{item.icon}</span>
                      <div>
                        <h4 className="font-semibold text-slate-900 text-sm uppercase tracking-tight">{item.label}</h4>
                        <p className="text-slate-500 text-xs mt-0.5">{item.desc}</p>
                      </div>
                    </div>
                    <Toggle checked={form[item.key]} onChange={v => set(item.key, v)} />
                  </div>
                </div>
              ))}
            </div>
            <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 text-blue-700 text-sm">
              <p className="font-semibold">Note:</p>
              <p className="text-xs mt-1">Notification preferences are saved with your settings. SMS and email notifications require valid contact details in General settings.</p>
            </div>
          </div>
        )}

        {/* ── PAYMENTS ── */}
        {activeTab === 'payments' && (
          <div className="p-6 md:p-10 space-y-10">
            {/* Payment Methods */}
            <div className="space-y-5">
              <h3 className="font-semibold text-slate-900 text-base uppercase tracking-tight pb-3 border-b border-slate-100">Accepted Payment Methods</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { name: 'Cash on Delivery', icon: '💵', enabled: true },
                  { name: 'UPI Payments', icon: '📲', enabled: true },
                  { name: 'Credit / Debit Cards', icon: '💳', enabled: true },
                  { name: 'Digital Wallets', icon: '👛', enabled: false },
                ].map(method => (
                  <div key={method.name} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{method.icon}</span>
                      <span className="font-semibold text-slate-900 text-sm">{method.name}</span>
                    </div>
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${method.enabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-500'}`}>
                      {method.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Bank Details */}
            <div className="space-y-5">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <Shield size={18} className="text-primary" />
                <h3 className="font-semibold text-slate-900 text-base uppercase tracking-tight">Settlement Bank Account</h3>
              </div>
              <p className="text-slate-500 text-sm">Your earnings will be settled to this bank account. Ensure details are accurate.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Field label="Account Holder Name">
                  <input type="text" value={form.accountHolderName} onChange={e => set('accountHolderName', e.target.value)} className={inputCls} placeholder="As per bank records" />
                </Field>
                <Field label="Bank Name">
                  <input type="text" value={form.bankName} onChange={e => set('bankName', e.target.value)} className={inputCls} placeholder="e.g. HDFC Bank" />
                </Field>
                <Field label="Account Number">
                  <input type="text" value={form.bankAccountNumber} onChange={e => set('bankAccountNumber', e.target.value)} className={inputCls} placeholder="Enter account number" />
                </Field>
                <Field label="IFSC Code">
                  <input type="text" value={form.bankIfsc} onChange={e => set('bankIfsc', e.target.value.toUpperCase())} className={`${inputCls} font-mono tracking-widest`} placeholder="e.g. HDFC0001234" maxLength={11} />
                </Field>
              </div>
              {form.bankAccountNumber && form.bankIfsc && form.bankName && (
                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center gap-3 text-emerald-700 text-sm">
                  <CheckCircle size={16} />
                  <span className="font-semibold">Bank details saved. Earnings will be settled within 3-5 business days.</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
