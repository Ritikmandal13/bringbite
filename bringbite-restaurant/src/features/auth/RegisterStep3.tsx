import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Lock, Eye, EyeOff, Smartphone, CheckCircle } from 'lucide-react';

export interface Step3Data {
  // Auth credentials
  phone: string;
  otp: string;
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

type SubStep = 'phone' | 'otp' | 'password';

export default function RegisterStep3({ data, partnerType, onChange, onBack, onSubmit, isLoading }: Props) {
  const [subStep, setSubStep] = useState<SubStep>('phone');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validatePhone = () => {
    const e: Record<string, string> = {};
    const phoneDigits = data.phone.replace(/^\+91\s*/, '').replace(/\D/g, '');
    if (!phoneDigits) {
      e.phone = 'Phone number is required';
    } else if (!/^[6-9][0-9]{9}$/.test(phoneDigits)) {
      e.phone = 'Enter a valid 10-digit mobile number';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateOtp = () => {
    const e: Record<string, string> = {};
    if (!data.otp.trim()) {
      e.otp = 'OTP is required';
    } else if (data.otp !== '1234') {
      e.otp = 'Invalid OTP. Try 1234';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePassword = () => {
    const e: Record<string, string> = {};
    
    if (!data.password) {
      e.password = 'Password is required';
    } else if (data.password.length < 6) {
      e.password = 'Password must be at least 6 characters';
    }
    
    if (data.confirmPassword !== data.password) {
      e.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSendOtp = () => {
    if (validatePhone()) {
      setSubStep('otp');
    }
  };

  const handleVerifyOtp = () => {
    if (validateOtp()) {
      setSubStep('password');
    }
  };

  const handleSubmit = () => {
    if (validatePassword()) {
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
        {subStep === 'phone' && (
          <>
            <h2 className="text-base font-semibold text-slate-800 mb-1">Verify Phone Number</h2>
            <p className="text-xs text-slate-500 mb-5">Enter your phone number to receive OTP</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Phone Number<span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative">
                  <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                  <div className="flex items-center">
                    <span className="absolute left-11 text-sm text-slate-600 font-medium">+91</span>
                    <input
                      type="tel"
                      value={data.phone.replace(/^\+91\s*/, '')}
                      onChange={(e) => {
                        const rawInput = e.target.value.replace(/\D/g, '').slice(0, 10);
                        updateField('phone', '+91 ' + rawInput);
                      }}
                      placeholder="9876543210"
                      className={`w-full pl-16 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-slate-400 ${errors.phone ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                    />
                  </div>
                </div>
                {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
              </div>

              <button
                onClick={handleSendOtp}
                className="w-full py-3 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                Send OTP
              </button>
            </div>
          </>
        )}

        {subStep === 'otp' && (
          <>
            <h2 className="text-base font-semibold text-slate-800 mb-1">Enter OTP</h2>
            <p className="text-xs text-slate-500 mb-5">Enter the 4-digit OTP sent to {data.phone}</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  OTP<span className="text-rose-500 ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  value={data.otp}
                  onChange={(e) => updateField('otp', e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="1234"
                  maxLength={4}
                  className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-slate-400 text-center tracking-widest text-lg ${errors.otp ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                />
                {errors.otp && <p className="text-xs text-rose-500 mt-1">{errors.otp}</p>}
                <p className="text-xs text-slate-400 mt-2 text-center">Mock OTP: <span className="font-mono font-semibold text-slate-600">1234</span></p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setSubStep('phone')}
                  className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleVerifyOtp}
                  className="flex-1 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  Verify OTP
                </button>
              </div>
            </div>
          </>
        )}

        {subStep === 'password' && (
          <>
            <h2 className="text-base font-semibold text-slate-800 mb-1">Set Password</h2>
            <p className="text-xs text-slate-500 mb-5">Create a secure password for your {partnerType === 'restaurant' ? 'restaurant' : 'tiffin service'} account</p>

            <div className="space-y-4">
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
                    placeholder="Min 6 characters"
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

              {/* Password Requirements */}
              <div className="p-3 bg-slate-50 rounded-xl">
                <p className="text-xs font-semibold text-slate-600 mb-2">Password requirements:</p>
                <ul className="text-xs text-slate-500 space-y-1">
                  <li className="flex items-center gap-2">
                    <CheckCircle size={12} className={data.password.length >= 6 ? 'text-green-500' : 'text-slate-300'} />
                    At least 6 characters
                  </li>
                </ul>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setSubStep('otp')}
                  className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={isLoading}
                  className="flex-1 py-3 bg-primary hover:bg-primary/90 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>Submit Application</>
                  )}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer - Only show Back button on phone step */}
      {subStep === 'phone' && (
        <div className="flex items-center justify-between pt-2">
          <button 
            onClick={onBack} 
            className="text-sm text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 transition-colors"
          >
            <ChevronLeft size={16} />
            Back
          </button>
        </div>
      )}
    </motion.div>
  );
}
