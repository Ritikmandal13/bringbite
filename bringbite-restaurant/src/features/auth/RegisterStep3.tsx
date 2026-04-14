import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Lock, Eye, EyeOff, Smartphone, CheckCircle2, ArrowRight, AlertCircle } from 'lucide-react';
import { step3PhoneSchema, step3PasswordSchema, validateSchema } from './schemas';

export interface Step3Data {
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
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const update = (field: keyof Step3Data, value: string) => {
    const updated = { ...data, [field]: value };
    onChange(updated);
    if (value.length > 0 || touched[field]) {
      setTouched(prev => ({ ...prev, [field]: true }));
      // Validate with appropriate schema
      if (field === 'phone') {
        const result = validateSchema(step3PhoneSchema, { phone: value });
        setErrors(prev => ({ ...prev, phone: result.phone ?? '' }));
      } else if (field === 'password' || field === 'confirmPassword') {
        const result = validateSchema(step3PasswordSchema, updated);
        setErrors(prev => ({ ...prev, password: result.password ?? '', confirmPassword: result.confirmPassword ?? '' }));
      }
    }
  };

  const getErr = (field: string) => (touched[field] ? errors[field] ?? '' : '');

  const handleSendOtp = () => {
    setTouched(prev => ({ ...prev, phone: true }));
    const result = validateSchema(step3PhoneSchema, { phone: data.phone });
    setErrors(result);
    if (!result.phone) setSubStep('otp');
  };

  const handleVerifyOtp = () => {
    setTouched(prev => ({ ...prev, otp: true }));
    if (!data.otp.trim()) { setErrors(prev => ({ ...prev, otp: 'OTP is required' })); return; }
    if (data.otp !== '1234') { setErrors(prev => ({ ...prev, otp: 'Invalid OTP. Use 1234 for demo' })); return; }
    setErrors(prev => ({ ...prev, otp: '' }));
    setSubStep('password');
  };

  const handleSubmit = () => {
    setTouched(prev => ({ ...prev, password: true, confirmPassword: true }));
    const result = validateSchema(step3PasswordSchema, data);
    setErrors(result);
    if (!result.password && !result.confirmPassword) onSubmit();
  };

  // Password strength
  const getStrength = (pw: string) => {
    if (!pw) return { level: 0, label: '', color: '' };
    let s = 0;
    if (pw.length >= 8) s++;
    if (/[A-Z]/.test(pw)) s++;
    if (/[a-z]/.test(pw)) s++;
    if (/[0-9]/.test(pw)) s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    if (s <= 2) return { level: 1, label: 'Weak', color: 'bg-rose-400' };
    if (s <= 3) return { level: 2, label: 'Fair', color: 'bg-yellow-400' };
    return { level: 3, label: 'Strong', color: 'bg-green-400' };
  };

  const strength = getStrength(data.password);
  const steps: SubStep[] = ['phone', 'otp', 'password'];
  const stepIdx = steps.indexOf(subStep);

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Mini progress */}
      <div className="flex items-center gap-1">
        {steps.map((s, i) => (
          <div key={s} className="flex items-center gap-1 flex-1">
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold transition-all flex-shrink-0 ${
              i < stepIdx ? 'bg-green-500 text-white' : i === stepIdx ? 'bg-primary text-white' : 'bg-slate-100 text-slate-400'
            }`}>
              {i < stepIdx ? <CheckCircle2 size={13} /> : i + 1}
            </div>
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${i === stepIdx ? 'text-slate-700' : 'text-slate-400'}`}>
              {s === 'phone' ? 'Phone' : s === 'otp' ? 'Verify' : 'Password'}
            </span>
            {i < steps.length - 1 && <div className={`flex-1 h-0.5 rounded-full mx-1 ${i < stepIdx ? 'bg-green-400' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* Phone */}
        {subStep === 'phone' && (
          <motion.div key="phone" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-slate-800 mb-0.5">Verify your phone</p>
              <p className="text-xs text-slate-500">We'll send an OTP to confirm your number</p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">Phone Number<span className="text-rose-500">*</span></label>
              {(() => {
                const err = getErr('phone');
                const digits = data.phone.replace(/^\+91\s*/, '').replace(/\D/g, '');
                const isErr = touched.phone && !!err;
                const isOk  = touched.phone && !err && digits.length === 10;
                return (
                  <>
                    <div className={`flex items-center border rounded-xl overflow-hidden transition-all focus-within:ring-2 ${
                      isErr ? 'border-rose-400 bg-rose-50/40 focus-within:ring-rose-200'
                      : isOk ? 'border-green-400 bg-green-50/30 focus-within:ring-green-200'
                      : 'border-slate-200 bg-white focus-within:ring-primary/20'
                    }`}>
                      <div className="flex items-center gap-2 px-3 py-2.5 border-r border-slate-200 bg-slate-50">
                        <Smartphone size={14} className="text-slate-400" />
                        <span className="text-xs font-bold text-slate-600">+91</span>
                      </div>
                      <input type="tel" maxLength={10}
                        value={data.phone.replace(/^\+91\s*/, '')}
                        onChange={e => update('phone', '+91 ' + e.target.value.replace(/\D/g, '').slice(0, 10))}
                        onBlur={() => { setTouched(p => ({ ...p, phone: true })); const r = validateSchema(step3PhoneSchema, { phone: data.phone }); setErrors(r); }}
                        placeholder="9876543210"
                        className="flex-1 px-3 py-2.5 text-sm focus:outline-none placeholder:text-slate-300 bg-transparent"
                      />
                      {isOk && <CheckCircle2 size={14} className="mr-3 text-green-500" />}
                    </div>
                    {isErr && <p className="flex items-center gap-1 text-xs text-rose-500 animate-in slide-in-from-top-1 duration-150"><AlertCircle size={11} />{err}</p>}
                  </>
                );
              })()}
            </div>
            <button onClick={handleSendOtp} className="w-full py-2.5 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all flex items-center justify-center gap-2">
              Send OTP <ArrowRight size={13} />
            </button>
          </motion.div>
        )}

        {/* OTP */}
        {subStep === 'otp' && (
          <motion.div key="otp" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-slate-800 mb-0.5">Enter OTP</p>
              <p className="text-xs text-slate-500">Sent to <span className="font-semibold text-slate-700">{data.phone}</span></p>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-600">4-Digit OTP<span className="text-rose-500">*</span></label>
              <input type="text" value={data.otp}
                onChange={e => { const v = e.target.value.replace(/\D/g, '').slice(0, 4); onChange({ ...data, otp: v }); if (touched.otp) setErrors(p => ({ ...p, otp: v.length < 4 ? 'Enter 4-digit OTP' : '' })); }}
                onBlur={() => setTouched(p => ({ ...p, otp: true }))}
                placeholder="• • • •" maxLength={4}
                className={`w-full px-4 py-3 text-center text-2xl font-bold tracking-[0.5em] border rounded-xl focus:outline-none focus:ring-2 transition-all
                  ${touched.otp && getErr('otp') ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
                    : data.otp.length === 4 ? 'border-green-400 bg-green-50/30 focus:ring-green-200'
                    : 'border-slate-200 bg-white focus:ring-primary/20'}`}
              />
              {touched.otp && getErr('otp') && <p className="flex items-center gap-1 text-xs text-rose-500 animate-in slide-in-from-top-1 duration-150"><AlertCircle size={11} />{getErr('otp')}</p>}
              <p className="text-xs text-slate-400 text-center pt-1">Demo OTP: <span className="font-mono font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">1234</span></p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setSubStep('phone')} className="px-4 py-2.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-1">
                <ChevronLeft size={13} /> Back
              </button>
              <button onClick={handleVerifyOtp} className="flex-1 py-2.5 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all">
                Verify OTP
              </button>
            </div>
          </motion.div>
        )}

        {/* Password */}
        {subStep === 'password' && (
          <motion.div key="password" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-4">
            <div>
              <p className="text-sm font-semibold text-slate-800 mb-0.5">Set Password</p>
              <p className="text-xs text-slate-500">Create a secure password for your {partnerType === 'restaurant' ? 'restaurant' : 'tiffin service'}</p>
            </div>
            <div className="space-y-3">
              {/* Password field */}
              {[
                { field: 'password' as const, label: 'Password', show: showPassword, toggle: () => setShowPassword(p => !p), placeholder: 'Min 6 characters' },
                { field: 'confirmPassword' as const, label: 'Confirm Password', show: showConfirm, toggle: () => setShowConfirm(p => !p), placeholder: 'Re-enter password' },
              ].map(({ field, label, show, toggle, placeholder }) => {
                const err = getErr(field);
                const isErr = touched[field] && !!err;
                const isOk  = touched[field] && !err && data[field].length > 0;
                return (
                  <div key={field} className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">{label}<span className="text-rose-500">*</span></label>
                    <div className={`flex items-center border rounded-xl overflow-hidden transition-all focus-within:ring-2 ${
                      isErr ? 'border-rose-400 bg-rose-50/40 focus-within:ring-rose-200'
                      : isOk ? 'border-green-400 bg-green-50/30 focus-within:ring-green-200'
                      : 'border-slate-200 bg-white focus-within:ring-primary/20'
                    }`}>
                      <Lock size={14} className="ml-3 text-slate-400 flex-shrink-0" />
                      <input type={show ? 'text' : 'password'} value={data[field]}
                        onChange={e => update(field, e.target.value)}
                        onBlur={() => setTouched(p => ({ ...p, [field]: true }))}
                        placeholder={placeholder}
                        maxLength={32}
                        className="flex-1 px-3 py-2.5 text-sm focus:outline-none placeholder:text-slate-300 bg-transparent"
                      />
                      <button type="button" onClick={toggle} className="px-3 text-slate-400 hover:text-primary transition-colors">
                        {show ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                    </div>
                    {isErr && <p className="flex items-center gap-1 text-xs text-rose-500 animate-in slide-in-from-top-1 duration-150"><AlertCircle size={11} />{err}</p>}
                    {field === 'confirmPassword' && isOk && <p className="flex items-center gap-1 text-xs text-green-500"><CheckCircle2 size={11} />Passwords match</p>}
                  </div>
                );
              })}

              {/* Strength bar + live checklist */}
              {data.password.length > 0 && (
                <div className="space-y-2">
                  {/* Strength bar */}
                  <div className="flex items-center gap-2">
                    {[1, 2, 3].map(i => (
                      <div key={i} className={`flex-1 h-1 rounded-full transition-all ${i <= strength.level ? strength.color : 'bg-slate-200'}`} />
                    ))}
                    <span className={`text-[10px] font-bold ${strength.level === 1 ? 'text-rose-500' : strength.level === 2 ? 'text-yellow-500' : 'text-green-500'}`}>
                      {strength.label}
                    </span>
                  </div>
                  {/* Checklist */}
                  <div className="grid grid-cols-2 gap-1">
                    {[
                      { label: '8+ characters',       ok: data.password.length >= 8 },
                      { label: 'Uppercase (A-Z)',      ok: /[A-Z]/.test(data.password) },
                      { label: 'Lowercase (a-z)',      ok: /[a-z]/.test(data.password) },
                      { label: 'Number (0-9)',         ok: /[0-9]/.test(data.password) },
                      { label: 'Special (!@#$...)',    ok: /[^A-Za-z0-9]/.test(data.password) },
                    ].map(({ label, ok }) => (
                      <div key={label} className={`flex items-center gap-1.5 text-[10px] font-semibold transition-colors ${ok ? 'text-green-500' : 'text-slate-400'}`}>
                        <CheckCircle2 size={11} className={ok ? 'text-green-500' : 'text-slate-300'} />
                        {label}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 pt-1">
              <button onClick={() => setSubStep('otp')} className="px-4 py-2.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors flex items-center gap-1">
                <ChevronLeft size={13} /> Back
              </button>
              <button onClick={handleSubmit} disabled={isLoading}
                className="flex-1 py-2.5 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-primary/25 hover:bg-primary/90 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {isLoading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Submit Application'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {subStep === 'phone' && (
        <button onClick={onBack} className="flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 font-semibold transition-colors">
          <ChevronLeft size={13} /> Back to Documents
        </button>
      )}
    </motion.div>
  );
}
