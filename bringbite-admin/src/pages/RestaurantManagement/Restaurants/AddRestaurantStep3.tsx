import { useState } from 'react';
import { Building2, ChevronLeft, CheckCircle } from 'lucide-react';

interface Props { onBack: () => void; onSuccess: () => void; }

export default function AddRestaurantStep3({ onBack, onSuccess }: Props) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email.trim() && !phone.trim()) e.email = 'Email or phone is required';
    else if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Valid email required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleCreate = () => {
    if (!validate()) return;
    setSubmitted(true);
    setTimeout(() => onSuccess(), 2000);
  };

  if (submitted) {
    return (
      <div className="max-w-3xl mx-auto flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
          <CheckCircle size={40} className="text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Restaurant Created!</h2>
        <p className="text-sm text-slate-500 text-center max-w-sm">
          The restaurant has been successfully registered and is pending admin approval.
        </p>
        <button onClick={onSuccess} className="mt-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors">
          Back to Restaurants List
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-100 flex items-center justify-center">
            <Building2 size={18} className="text-blue-600" />
          </div>
          <h1 className="text-lg font-semibold text-slate-900">Add New Restaurant</h1>
        </div>
        <span className="text-sm text-slate-400">Step 3 of 3</span>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-base font-semibold text-slate-800 mb-1">Authentication Details</h2>
        <p className="text-xs text-slate-500 mb-5">Set up login credentials for the restaurant</p>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Email<span className="text-rose-500 ml-0.5">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={e => { setEmail(e.target.value); setErrors({}); }}
              placeholder="restaurant@example.com"
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400 ${errors.email ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
            />
            {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Phone (if no email)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={e => { setPhone(e.target.value); setErrors({}); }}
              placeholder="+91 9876543210"
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-6 pt-4">
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 transition-colors">
          <ChevronLeft size={16} />
          Back
        </button>
        <button onClick={handleCreate} className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors">
          Create Restaurant
        </button>
      </div>
    </div>
  );
}
