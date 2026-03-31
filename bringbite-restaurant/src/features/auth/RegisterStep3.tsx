import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Lock, Eye, EyeOff, Mail, Phone, CheckCircle } from 'lucide-react';

export interface Step3Data {
  // Auth credentials
  email: string;
  password: string;
  confirmPassword: string;
}

interface Props {
  data: Step3Data;
  partnerType: 'restaurant' | 'tiffin';
  onChange: (data: Step3Data) => void;
  onBack: () => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export default function RegisterStep3({ data, partnerType, onChange, onBack, onSubmit, isLoading }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    
    // Email
    if (!data.email.trim()) {
      e.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      e.email = 'Valid email required';
    }
    
    // Password
    if (!data.password) {
      e.password = 'Password is required';
    } else if (data.password.length < 8) {
      e.password = 'Password must be at least 8 characters';
    } else if (!/[A-Z]/.test(data.password)) {
      e.password = 'Password must contain an uppercase letter';
    } else if (!/[0-9]/.test(data.password)) {
      e.password = 'Password must contain a number';
    }
    
    // Confirm Password
    if (data.confirmPassword !== data.password) {
      e.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = () => {
    if (validate()) {
      onSubmit();
    }
  };

  const updateField = (field: keyof Step3Data, value: string) => {
    onChange({ ...data, [field]: value });
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      {/* Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <h2 className="text-base font-semibold text-slate-800 mb-1">Authentication Details</h2>
        <p className="text-xs text-slate-500 mb-5">Set up login credentials for your {partnerType === 'restaurant' ? 'restaurant' : 'tiffin service'} account</p>

        <div className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Email<span className="text-rose-500 ml-0.5">*</span>
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type="email"
                value={data.email}
                onChange={e => updateField('email', e.target.value)}
                placeholder="Login email address"
                className={`w-full px-4 py-3 pl-12 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-slate-400 ${errors.email ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
              />
            </div>
            {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Password<span className="text-rose-500 ml-0.5">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type={showPassword ? "text" : "password"}
                value={data.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="Min 8 characters with uppercase & number"
                className={`w-full px-4 py-3 pl-12 pr-12 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-slate-400 ${errors.password ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Confirm Password<span className="text-rose-500 ml-0.5">*</span>
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={data.confirmPassword}
                onChange={(e) => updateField('confirmPassword', e.target.value)}
                placeholder="Re-enter password"
                className={`w-full px-4 py-3 pl-12 pr-12 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-slate-400 ${errors.confirmPassword ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors"
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.confirmPassword && <p className="text-xs text-rose-500 mt-1">{errors.confirmPassword}</p>}
          </div>
        </div>

        {/* Password Requirements */}
        <div className="mt-4 p-3 bg-slate-50 rounded-xl">
          <p className="text-xs font-semibold text-slate-600 mb-2">Password requirements:</p>
          <ul className="text-xs text-slate-500 space-y-1">
            <li className="flex items-center gap-2">
              <CheckCircle size={12} className={data.password.length >= 8 ? 'text-green-500' : 'text-slate-300'} />
              At least 8 characters
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={12} className={/[A-Z]/.test(data.password) ? 'text-green-500' : 'text-slate-300'} />
              One uppercase letter
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle size={12} className={/[0-9]/.test(data.password) ? 'text-green-500' : 'text-slate-300'} />
              One number
            </li>
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2">
        <button 
          onClick={onBack} 
          className="text-sm text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 transition-colors"
        >
          <ChevronLeft size={16} />
          Back
        </button>
        <button 
          onClick={handleSubmit} 
          disabled={isLoading}
          className="px-8 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 flex items-center gap-2"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              Submit Application
            </>
          )}
        </button>
      </div>
    </motion.div>
  );
}
