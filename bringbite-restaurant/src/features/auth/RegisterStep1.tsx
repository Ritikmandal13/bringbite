import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Store, ChefHat, ArrowRight, Image as ImageIcon,
  User, Mail, Phone, MapPin, Building2, CheckCircle2, AlertCircle
} from 'lucide-react';
import { step1Schema, validateSchema } from './schemas';

export interface Step1Data {
  partnerType: 'restaurant' | 'tiffin';
  restaurantName: string;
  profileImage: File | null;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  primaryContact: string;
  area: string;
  city: string;
  shopNo: string;
  floor: string;
  state: string;
  pinCode: string;
  landmark: string;
}

interface Props {
  data: Step1Data;
  onChange: (data: Step1Data) => void;
  onNext: () => void;
}

// ── Field Component ──────────────────────────────────────────
function Field({
  label, value, onChange, onBlur, placeholder, type = 'text',
  error, touched, icon: Icon, required = false, maxLength, hint, fieldRef
}: {
  label: string; value: string;
  onChange: (v: string) => void; onBlur?: () => void;
  placeholder: string; type?: string;
  error?: string; touched?: boolean;
  icon?: any; required?: boolean; maxLength?: number; hint?: string;
  fieldRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const isError = touched && !!error;
  const isValid = touched && !error && value.trim().length > 0;

  return (
    <div className="space-y-1" ref={fieldRef}>
      <label className="flex items-center gap-1 text-xs font-semibold text-slate-600">
        {label}
        {required && <span className="text-rose-500">*</span>}
        {hint && <span className="text-slate-400 font-normal ml-1">{hint}</span>}
      </label>
      <div className="relative">
        {Icon && (
          <Icon size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${
            isError ? 'text-rose-400' : isValid ? 'text-green-500' : 'text-slate-400'
          }`} />
        )}
        <input
          type={type} value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          className={`w-full ${Icon ? 'pl-9' : 'pl-3'} ${isValid ? 'pr-8' : 'pr-3'} py-2.5 text-sm border rounded-xl
            focus:outline-none focus:ring-2 transition-all placeholder:text-slate-300
            ${isError
              ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
              : isValid
              ? 'border-green-400 bg-green-50/30 focus:ring-green-200'
              : 'border-slate-200 bg-white focus:ring-primary/20 focus:border-primary/40'
            }`}
        />
        {isValid && <CheckCircle2 size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500" />}
      </div>
      {isError && (
        <p className="flex items-center gap-1 text-xs text-rose-500 animate-in slide-in-from-top-1 duration-150">
          <AlertCircle size={11} className="flex-shrink-0" /> {error}
        </p>
      )}
    </div>
  );
}

// ── Main Component ───────────────────────────────────────────
export default function RegisterStep1({ data, onChange, onNext }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [profilePreview, setProfilePreview] = useState<string>('');
  const [profileError, setProfileError] = useState('');
  const profileInputRef = useRef<HTMLInputElement>(null);

  const fieldRefs: Record<string, React.RefObject<HTMLDivElement | null>> = {
    profileImage:   useRef<HTMLDivElement>(null),
    restaurantName: useRef<HTMLDivElement>(null),
    ownerName:      useRef<HTMLDivElement>(null),
    ownerEmail:     useRef<HTMLDivElement>(null),
    ownerPhone:     useRef<HTMLDivElement>(null),
    primaryContact: useRef<HTMLDivElement>(null),
    area:           useRef<HTMLDivElement>(null),
    city:           useRef<HTMLDivElement>(null),
    pinCode:        useRef<HTMLDivElement>(null),
  };

  // Validate a single field via Zod and update errors state
  const validateField = (field: keyof typeof data, value: string) => {
    const result = validateSchema(step1Schema, { ...data, [field]: value });
    setErrors(prev => ({ ...prev, [field]: result[field] ?? '' }));
  };

  // Update value + auto-touch + live validate
  const update = (field: keyof Step1Data, value: string) => {
    onChange({ ...data, [field]: value });
    if (value.length > 0 || touched[field]) {
      setTouched(prev => ({ ...prev, [field]: true }));
      const result = validateSchema(step1Schema, { ...data, [field]: value });
      setErrors(prev => ({ ...prev, [field]: result[field] ?? '' }));
    }
  };

  const touch = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    validateField(field as keyof typeof data, String(data[field as keyof typeof data] ?? ''));
  };

  const getErr = (field: string) => (touched[field] ? errors[field] ?? '' : '');

  const handleProfileFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setProfileError('Only image files allowed'); return; }
    if (file.size > 5 * 1024 * 1024) { setProfileError('Image must be under 5MB'); return; }
    onChange({ ...data, profileImage: file });
    setProfilePreview(URL.createObjectURL(file));
    setProfileError('');
  };

  const handleNext = () => {
    // Validate all fields at once with Zod
    const allErrors = validateSchema(step1Schema, data);
    const requiredFields = ['restaurantName', 'ownerName', 'ownerEmail', 'ownerPhone', 'primaryContact', 'area', 'city', 'pinCode'];

    const newTouched: Record<string, boolean> = {};
    requiredFields.forEach(f => { newTouched[f] = true; });
    setTouched(prev => ({ ...prev, ...newTouched }));
    setErrors(allErrors);

    const errorFields: string[] = Object.keys(allErrors).filter(f => requiredFields.includes(f));

    if (!data.profileImage) {
      setProfileError('Profile image is required');
      errorFields.unshift('profileImage');
    }

    if (errorFields.length > 0) {
      const order = ['profileImage', 'restaurantName', 'ownerName', 'ownerEmail', 'ownerPhone', 'primaryContact', 'area', 'city', 'pinCode'];
      setTimeout(() => {
        for (const f of order) {
          if (errorFields.includes(f) && fieldRefs[f]?.current) {
            fieldRefs[f].current!.scrollIntoView({ behavior: 'smooth', block: 'center' });
            break;
          }
        }
      }, 60);
      return;
    }

    onNext();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Partner Type */}
      <div className="grid grid-cols-2 gap-3">
        {([
          { type: 'restaurant', label: 'Restaurant', Icon: Store },
          { type: 'tiffin',     label: 'Tiffin Service', Icon: ChefHat },
        ] as const).map(({ type, label, Icon }) => (
          <button key={type} type="button"
            onClick={() => onChange({ ...data, partnerType: type })}
            className={`p-3.5 rounded-xl border-2 transition-all flex items-center gap-3 ${
              data.partnerType === type
                ? 'border-primary bg-primary/5 text-primary'
                : 'border-slate-200 text-slate-500 hover:border-slate-300 bg-white'
            }`}
          >
            <Icon size={20} />
            <span className="text-xs font-bold uppercase tracking-wider">{label}</span>
          </button>
        ))}
      </div>

      {/* Business Info */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Business Info</p>
        <div className="flex gap-3 items-start">
          {/* Logo */}
          <div className="flex-shrink-0 space-y-1" ref={fieldRefs.profileImage as React.RefObject<HTMLDivElement>}>
            <div
              onClick={() => profileInputRef.current?.click()}
              className={`w-16 h-16 rounded-xl border-2 flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-all hover:border-primary/50 ${
                profileError ? 'border-rose-400 bg-rose-50'
                : data.profileImage ? 'border-green-400'
                : 'border-dashed border-slate-300 bg-slate-50'
              }`}
            >
              {profilePreview
                ? <img src={profilePreview} alt="preview" className="w-full h-full object-cover" />
                : <><ImageIcon size={18} className="text-slate-300 mb-1" /><span className="text-[9px] text-slate-400 font-semibold">Logo</span></>
              }
            </div>
            <input ref={profileInputRef} type="file" accept="image/*" className="hidden" onChange={handleProfileFile} />
            {profileError
              ? <p className="flex items-center gap-0.5 text-[10px] text-rose-500 w-16 leading-tight"><AlertCircle size={9} className="flex-shrink-0" />{profileError}</p>
              : data.profileImage && <p className="text-[10px] text-green-500 w-16 text-center">✓ Added</p>
            }
          </div>

          <div className="flex-1">
            <Field
              label={data.partnerType === 'restaurant' ? 'Restaurant Name' : 'Service Name'}
              value={data.restaurantName}
              onChange={v => update('restaurantName', v)}
              onBlur={() => touch('restaurantName')}
              placeholder={data.partnerType === 'restaurant' ? 'Enter your restaurant name' : 'Enter your tiffin service name'}
              icon={Store} required maxLength={40}
              error={getErr('restaurantName')} touched={touched.restaurantName}
              fieldRef={fieldRefs.restaurantName as React.RefObject<HTMLDivElement>}
            />
          </div>
        </div>
      </div>

      {/* Owner Details */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Owner Details</p>
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Full Name" value={data.ownerName}
            onChange={v => update('ownerName', v)} onBlur={() => touch('ownerName')}
            placeholder="Enter your full name" icon={User} required maxLength={40}
            error={getErr('ownerName')} touched={touched.ownerName}
            fieldRef={fieldRefs.ownerName as React.RefObject<HTMLDivElement>}
          />
          <Field
            label="Email" value={data.ownerEmail}
            onChange={v => update('ownerEmail', v.trim())} onBlur={() => touch('ownerEmail')}
            placeholder="Enter your email address" icon={Mail} type="email" required maxLength={50}
            error={getErr('ownerEmail')} touched={touched.ownerEmail}
            fieldRef={fieldRefs.ownerEmail as React.RefObject<HTMLDivElement>}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Owner Phone */}
          <div className="space-y-1" ref={fieldRefs.ownerPhone as React.RefObject<HTMLDivElement>}>
            <label className="flex items-center gap-1 text-xs font-semibold text-slate-600">
              Owner Phone<span className="text-rose-500">*</span>
            </label>
            {(() => {
              const err = getErr('ownerPhone');
              const digits = data.ownerPhone.replace(/^\+91\s*/, '').replace(/\D/g, '');
              const isErr = touched.ownerPhone && !!err;
              const isOk  = touched.ownerPhone && !err && digits.length === 10;
              return (
                <>
                  <div className={`flex items-center border rounded-xl overflow-hidden transition-all focus-within:ring-2 ${
                    isErr ? 'border-rose-400 bg-rose-50/40 focus-within:ring-rose-200'
                    : isOk ? 'border-green-400 bg-green-50/30 focus-within:ring-green-200'
                    : 'border-slate-200 bg-white focus-within:ring-primary/20'
                  }`}>
                    <span className="pl-3 pr-2 text-xs font-bold text-slate-500 border-r border-slate-200 py-2.5 bg-slate-50">+91</span>
                    <input
                      type="tel" maxLength={10}
                      value={data.ownerPhone.replace(/^\+91\s*/, '')}
                      onChange={e => update('ownerPhone', '+91 ' + e.target.value.replace(/\D/g, '').slice(0, 10))}
                      onBlur={() => touch('ownerPhone')}
                      placeholder="9876543210"
                      className="flex-1 px-3 py-2.5 text-sm focus:outline-none placeholder:text-slate-300 bg-transparent"
                    />
                    {isOk && <CheckCircle2 size={14} className="mr-3 text-green-500 flex-shrink-0" />}
                  </div>
                  {isErr && (
                    <p className="flex items-center gap-1 text-xs text-rose-500 animate-in slide-in-from-top-1 duration-150">
                      <AlertCircle size={11} className="flex-shrink-0" />{err}
                    </p>
                  )}
                </>
              );
            })()}
          </div>

          {/* Primary Contact */}
          <div className="space-y-1" ref={fieldRefs.primaryContact as React.RefObject<HTMLDivElement>}>
            <label className="flex items-center gap-1 text-xs font-semibold text-slate-600">
              Restaurant Contact<span className="text-rose-500">*</span>
            </label>
            {(() => {
              const err = getErr('primaryContact');
              const digits = data.primaryContact.replace(/\D/g, '');
              const isErr = touched.primaryContact && !!err;
              const isOk  = touched.primaryContact && !err && digits.length === 10;
              return (
                <>
                  <div className={`flex items-center border rounded-xl overflow-hidden transition-all focus-within:ring-2 ${
                    isErr ? 'border-rose-400 bg-rose-50/40 focus-within:ring-rose-200'
                    : isOk ? 'border-green-400 bg-green-50/30 focus-within:ring-green-200'
                    : 'border-slate-200 bg-white focus-within:ring-primary/20'
                  }`}>
                    <Phone size={15} className={`ml-3 flex-shrink-0 ${isErr ? 'text-rose-400' : isOk ? 'text-green-500' : 'text-slate-400'}`} />
                    <input
                      type="tel" maxLength={10}
                      value={data.primaryContact}
                      onChange={e => update('primaryContact', e.target.value.replace(/\D/g, '').slice(0, 10))}
                      onBlur={() => touch('primaryContact')}
                      placeholder="9876543210"
                      className="flex-1 px-3 py-2.5 text-sm focus:outline-none placeholder:text-slate-300 bg-transparent"
                    />
                    {isOk && <CheckCircle2 size={14} className="mr-3 text-green-500 flex-shrink-0" />}
                  </div>
                  {isErr && (
                    <p className="flex items-center gap-1 text-xs text-rose-500 animate-in slide-in-from-top-1 duration-150">
                      <AlertCircle size={11} className="flex-shrink-0" />{err}
                    </p>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Location</p>
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Area / Locality" value={data.area}
            onChange={v => update('area', v)} onBlur={() => touch('area')}
            placeholder="Enter area or locality" icon={MapPin} required maxLength={100}
            error={getErr('area')} touched={touched.area}
            fieldRef={fieldRefs.area as React.RefObject<HTMLDivElement>}
          />
          <Field
            label="City" value={data.city}
            onChange={v => update('city', v)} onBlur={() => touch('city')}
            placeholder="Enter your city" icon={MapPin} required maxLength={50}
            error={getErr('city')} touched={touched.city}
            fieldRef={fieldRefs.city as React.RefObject<HTMLDivElement>}
          />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Shop No." value={data.shopNo} onChange={v => update('shopNo', v)} placeholder="Shop / unit number" icon={Building2} hint="(opt)" maxLength={20} />
          <Field label="Floor"    value={data.floor}  onChange={v => update('floor', v)}  placeholder="Floor number"  hint="(opt)" maxLength={20} />
          <Field label="State"    value={data.state}  onChange={v => update('state', v)}  placeholder="Enter state"   hint="(opt)" maxLength={30} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Pin Code" value={data.pinCode}
            onChange={v => update('pinCode', v.replace(/\D/g, '').slice(0, 6))}
            onBlur={() => touch('pinCode')}
            placeholder="201301" maxLength={6} required
            error={getErr('pinCode')} touched={touched.pinCode}
            fieldRef={fieldRefs.pinCode as React.RefObject<HTMLDivElement>}
          />
          <Field label="Landmark" value={data.landmark} onChange={v => update('landmark', v)} placeholder="Nearby landmark" hint="(opt)" maxLength={100} />
        </div>
      </div>

      <button
        type="button" onClick={handleNext}
        className="w-full py-3 rounded-xl bg-primary text-white text-xs font-bold uppercase tracking-widest shadow-lg shadow-primary/25 flex items-center justify-center gap-2 hover:bg-primary/90 transition-all"
      >
        Continue <ArrowRight size={14} />
      </button>
    </motion.div>
  );
}
