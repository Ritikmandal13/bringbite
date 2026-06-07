import { useState } from 'react';
import { Building2, ChevronLeft, CheckCircle, Smartphone, Lock, Eye, EyeOff, Loader2 } from 'lucide-react';
import type { Step1Data } from './AddRestaurant';
import type { Step2Data } from './AddRestaurantStep2';
import { useAppDispatch } from '../../../store/hooks';
import { createRestaurant } from '../../../store/slices/restaurantSlice';

interface Props { 
  step1Data: Step1Data;
  step2Data: Step2Data;
  onBack: () => void; 
  onSuccess?: () => void; 
}

type Step = 'phone' | 'otp' | 'password' | 'creating' | 'success' | 'error';

export default function AddRestaurantStep3({ step1Data, step2Data, onBack, onSuccess }: Props) {
  const dispatch = useAppDispatch();
  const [step, setStep] = useState<Step>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [errorMessage, setErrorMessage] = useState('');

  const validatePhone = () => {
    const e: Record<string, string> = {};
    if (!phone.trim()) e.phone = 'Phone number is required';
    else if (!/^\+?[0-9]{10,12}$/.test(phone.replace(/\s/g, ''))) e.phone = 'Valid phone number required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validateOtp = () => {
    const e: Record<string, string> = {};
    if (!otp.trim()) e.otp = 'OTP is required';
    else if (otp !== '1234') e.otp = 'Invalid OTP. Try 1234';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const validatePassword = () => {
    const e: Record<string, string> = {};
    if (!password) e.password = 'Password is required';
    else if (password.length < 6) e.password = 'Password must be at least 6 characters';
    if (password !== confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSendOtp = () => {
    if (!validatePhone()) return;
    setStep('otp');
  };

  const handleVerifyOtp = () => {
    if (!validateOtp()) return;
    setStep('password');
  };

  const handleCreate = async () => {
    if (!validatePassword()) return;
    setStep('creating');
    
    try {
      // Build full address
      const fullAddress = [
        step1Data.shopNo,
        step1Data.floor,
        step1Data.area,
        step1Data.landmark,
      ].filter(Boolean).join(', ');

      const result = await dispatch(createRestaurant({
        email: step1Data.ownerEmail,
        password: password,
        businessName: step1Data.restaurantName,
        ownerName: step1Data.ownerName,
        phone: step1Data.ownerPhone,
        address: fullAddress || step1Data.area,
        city: step1Data.city,
        state: step1Data.state,
        pincode: step1Data.pinCode,
        shopNo: step1Data.shopNo,
        floor: step1Data.floor,
        landmark: step1Data.landmark,
        profileImage: step1Data.profileImage,
        panNumber: step2Data.panNumber,
        panName: step2Data.panName,
        gstNumber: step2Data.gstNumber,
        fssaiNumber: step2Data.fssaiNumber,
        fssaiExpiry: step2Data.fssaiExpiry,
        accountHolderName: step2Data.accountHolderName,
        accountNumber: step2Data.accountNumber,
        ifscCode: step2Data.ifscCode,
        accountType: step2Data.accountType,
      })).unwrap();

      if (result) {
        setStep('success');
        setTimeout(() => onSuccess?.(), 2000);
      }
    } catch (error: any) {
      setStep('error');
      setErrorMessage(error.message || 'Failed to create restaurant');
    }
  };

  if (step === 'creating') {
    return (
      <div className="max-w-3xl mx-auto flex flex-col items-center justify-center py-24 gap-4">
        <Loader2 size={48} className="animate-spin text-blue-600" />
        <h2 className="text-xl font-semibold text-slate-900">Creating Restaurant...</h2>
        <p className="text-sm text-slate-500">Please wait while we set up the restaurant account.</p>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="max-w-3xl mx-auto flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
          <CheckCircle size={40} className="text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Restaurant Created!</h2>
        <p className="text-sm text-slate-500 text-center max-w-sm">
          The restaurant has been successfully registered and approved.
        </p>
        <button onClick={onSuccess} className="mt-2 px-8 py-3 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors">
          Back to Restaurants List
        </button>
      </div>
    );
  }

  if (step === 'error') {
    return (
      <div className="max-w-3xl mx-auto flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-20 h-20 rounded-full bg-rose-100 flex items-center justify-center">
          <span className="text-rose-500 text-3xl">!</span>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Failed to Create</h2>
        <p className="text-sm text-rose-500 text-center max-w-sm">{errorMessage}</p>
        <div className="flex gap-3">
          <button onClick={() => setStep('password')} className="px-6 py-2 border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
            Try Again
          </button>
          <button onClick={onBack} className="px-6 py-2 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-slate-800 transition-colors">
            Go Back
          </button>
        </div>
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
        {step === 'phone' && (
          <>
            <h2 className="text-base font-semibold text-slate-800 mb-1">Verify Phone Number</h2>
            <p className="text-xs text-slate-500 mb-5">Enter the restaurant's phone number to send OTP</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Phone Number<span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative">
                  <Smartphone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => { setPhone(e.target.value); setErrors({}); }}
                    placeholder="+91 9876543210"
                    className={`w-full pl-11 pr-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400 ${errors.phone ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                  />
                </div>
                {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
              </div>

              <button
                onClick={handleSendOtp}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                Send OTP
              </button>
            </div>
          </>
        )}

        {step === 'otp' && (
          <>
            <h2 className="text-base font-semibold text-slate-800 mb-1">Enter OTP</h2>
            <p className="text-xs text-slate-500 mb-5">Enter the 4-digit OTP sent to {phone}</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  OTP<span className="text-rose-500 ml-0.5">*</span>
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={e => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 4)); setErrors({}); }}
                  placeholder="1234"
                  maxLength={4}
                  className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400 text-center tracking-widest text-lg ${errors.otp ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                />
                {errors.otp && <p className="text-xs text-rose-500 mt-1">{errors.otp}</p>}
                <p className="text-xs text-slate-400 mt-2 text-center">Mock OTP: <span className="font-mono font-semibold text-slate-600">1234</span></p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setStep('phone')}
                  className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleVerifyOtp}
                  className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  Verify OTP
                </button>
              </div>
            </div>
          </>
        )}

        {step === 'password' && (
          <>
            <h2 className="text-base font-semibold text-slate-800 mb-1">Set Password</h2>
            <p className="text-xs text-slate-500 mb-5">Create a secure password for the restaurant account</p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Password<span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={e => { setPassword(e.target.value); setErrors({}); }}
                    placeholder="Enter password"
                    className={`w-full pl-11 pr-11 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400 ${errors.password ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Confirm Password<span className="text-rose-500 ml-0.5">*</span>
                </label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => { setConfirmPassword(e.target.value); setErrors({}); }}
                    placeholder="Confirm password"
                    className={`w-full pl-11 pr-11 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400 ${errors.confirmPassword ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                {errors.confirmPassword && <p className="text-xs text-rose-500 mt-1">{errors.confirmPassword}</p>}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setStep('otp')}
                  className="flex-1 py-3 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-sm font-semibold transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleCreate}
                  className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                  Create Restaurant
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Footer */}
      {step === 'phone' && (
        <div className="flex items-center justify-between mt-6 pt-4">
          <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 transition-colors">
            <ChevronLeft size={16} />
            Back
          </button>
        </div>
      )}
    </div>
  );
}
