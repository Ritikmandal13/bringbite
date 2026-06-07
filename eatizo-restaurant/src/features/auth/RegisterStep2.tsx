import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Upload, FileText, CreditCard, Building2, CheckCircle2, AlertCircle } from 'lucide-react';
import { step2Schema, validateSchema } from './schemas';

export interface Step2Data {
  panNumber: string;
  panName: string;
  panFile: File | null;
  gstRegistered: 'yes' | 'no';
  gstNumber: string;
  fssaiNumber: string;
  fssaiExpiry: string;
  fssaiFile: File | null;
  accountNumber: string;
  reAccountNumber: string;
  ifsc: string;
  accountType: string;
  accountHolder: string;
}

interface Props {
  data: Step2Data;
  onChange: (data: Step2Data) => void;
  onNext: () => void;
  onBack: () => void;
}

function Field({
  label, value, onChange, onBlur, placeholder, type = 'text',
  error, touched, icon: Icon, required = false, hint, maxLength, fieldRef
}: {
  label: string; value: string; onChange: (v: string) => void; onBlur?: () => void;
  placeholder: string; type?: string; error?: string; touched?: boolean;
  icon?: any; required?: boolean; hint?: string; maxLength?: number;
  fieldRef?: React.RefObject<HTMLDivElement | null>;
}) {
  const isError = touched && !!error;
  const isValid = touched && !error && value.trim().length > 0;

  return (
    <div className="space-y-1" ref={fieldRef}>
      <label className="flex items-center gap-1 text-xs font-semibold text-slate-600">
        {label}{required && <span className="text-rose-500">*</span>}
        {hint && <span className="text-slate-400 font-normal ml-1">{hint}</span>}
      </label>
      <div className="relative">
        {Icon && <Icon size={15} className={`absolute left-3 top-1/2 -translate-y-1/2 transition-colors ${isError ? 'text-rose-400' : isValid ? 'text-green-500' : 'text-slate-400'}`} />}
        <input
          type={type} value={value}
          onChange={e => onChange(e.target.value)}
          onBlur={onBlur} placeholder={placeholder} maxLength={maxLength}
          className={`w-full ${Icon ? 'pl-9' : 'pl-3'} ${isValid ? 'pr-8' : 'pr-3'} py-2.5 text-sm border rounded-xl
            focus:outline-none focus:ring-2 transition-all placeholder:text-slate-300
            ${isError ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
              : isValid ? 'border-green-400 bg-green-50/30 focus:ring-green-200'
              : 'border-slate-200 bg-white focus:ring-primary/20 focus:border-primary/40'}`}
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

export default function RegisterStep2({ data, onChange, onNext, onBack }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const panFileRef  = useRef<HTMLInputElement>(null);
  const fssaiFileRef = useRef<HTMLInputElement>(null);

  const fieldRefs: Record<string, React.RefObject<HTMLDivElement | null>> = {
    panNumber:      useRef<HTMLDivElement>(null),
    panName:        useRef<HTMLDivElement>(null),
    gstNumber:      useRef<HTMLDivElement>(null),
    fssaiNumber:    useRef<HTMLDivElement>(null),
    fssaiExpiry:    useRef<HTMLDivElement>(null),
    accountNumber:  useRef<HTMLDivElement>(null),
    reAccountNumber:useRef<HTMLDivElement>(null),
    ifsc:           useRef<HTMLDivElement>(null),
    accountType:    useRef<HTMLDivElement>(null),
    accountHolder:  useRef<HTMLDivElement>(null),
  };

  const update = (field: keyof Step2Data, value: string | 'yes' | 'no') => {
    const updated = { ...data, [field]: value };
    onChange(updated);
    if (String(value).length > 0 || touched[field]) {
      setTouched(prev => ({ ...prev, [field]: true }));
      const result = validateSchema(step2Schema, updated);
      setErrors(prev => ({ ...prev, [field]: result[field] ?? '' }));
    }
  };

  const touch = (field: string) => {
    setTouched(prev => ({ ...prev, [field]: true }));
    const result = validateSchema(step2Schema, data);
    setErrors(prev => ({ ...prev, [field]: result[field] ?? '' }));
  };

  const getErr = (field: string) => (touched[field] ? errors[field] ?? '' : '');

  const handleNext = () => {
    const allErrors = validateSchema(step2Schema, data);
    const required = ['panNumber', 'panName', 'fssaiNumber', 'fssaiExpiry', 'accountNumber', 'reAccountNumber', 'ifsc', 'accountType', 'accountHolder'];
    if (data.gstRegistered === 'yes' && data.gstNumber) required.push('gstNumber');

    const newTouched: Record<string, boolean> = {};
    required.forEach(f => { newTouched[f] = true; });
    setTouched(prev => ({ ...prev, ...newTouched }));
    setErrors(allErrors);

    const errorFields = required.filter(f => allErrors[f]);
    if (errorFields.length > 0) {
      const order = ['panNumber', 'panName', 'gstNumber', 'fssaiNumber', 'fssaiExpiry', 'accountNumber', 'reAccountNumber', 'ifsc', 'accountType', 'accountHolder'];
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
      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* PAN */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">PAN Details</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="PAN Number" value={data.panNumber}
            onChange={v => update('panNumber', v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))}
            onBlur={() => touch('panNumber')}
            placeholder="ABCDE1234F" icon={FileText} required maxLength={10}
            error={getErr('panNumber')} touched={touched.panNumber}
            fieldRef={fieldRefs.panNumber}
          />
          <Field label="Name on PAN" value={data.panName}
            onChange={v => update('panName', v)} onBlur={() => touch('panName')}
            placeholder="Name as on PAN card" required maxLength={60}
            error={getErr('panName')} touched={touched.panName}
            fieldRef={fieldRefs.panName}
          />
        </div>
        <div
          onClick={() => panFileRef.current?.click()}
          className={`w-full px-4 py-2.5 text-xs border rounded-xl transition-colors flex items-center gap-2 cursor-pointer ${
            data.panFile
              ? 'border-green-400 bg-green-50/40 text-green-600'
              : 'border-dashed border-slate-300 text-slate-400 hover:bg-slate-50 hover:border-slate-400'
          }`}
        >
          {data.panFile ? (
            <><CheckCircle2 size={13} className="text-green-500 flex-shrink-0" /><span className="truncate">{data.panFile.name}</span></>
          ) : (
            <><Upload size={13} />Upload PAN image <span className="text-slate-300">(optional)</span></>
          )}
        </div>
        <input ref={panFileRef} type="file" accept="image/*,.pdf" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) onChange({ ...data, panFile: f }); }}
        />
      </div>

      {/* GST */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">GST Details</p>
          <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5">
            {(['yes', 'no'] as const).map(opt => (
              <button key={opt} type="button" onClick={() => update('gstRegistered', opt)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${data.gstRegistered === opt ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'}`}
              >
                {opt === 'yes' ? 'Registered' : 'Not Registered'}
              </button>
            ))}
          </div>
        </div>
        {data.gstRegistered === 'yes' && (
          <Field label="GST Number" value={data.gstNumber}
            onChange={v => update('gstNumber', v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 15))}
            onBlur={() => touch('gstNumber')}
            placeholder="22AAAAA0000A1Z5" icon={FileText} maxLength={15}
            error={getErr('gstNumber')} touched={touched.gstNumber}
            fieldRef={fieldRefs.gstNumber}
          />
        )}
      </div>

      {/* FSSAI */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">FSSAI Details</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="FSSAI Number" value={data.fssaiNumber}
            onChange={v => update('fssaiNumber', v.replace(/\D/g, '').slice(0, 14))}
            onBlur={() => touch('fssaiNumber')}
            placeholder="14-digit number" icon={FileText} required maxLength={14}
            error={getErr('fssaiNumber')} touched={touched.fssaiNumber}
            fieldRef={fieldRefs.fssaiNumber}
          />
          <div className="space-y-1" ref={fieldRefs.fssaiExpiry as React.RefObject<HTMLDivElement>}>
            <label className="flex items-center gap-1 text-xs font-semibold text-slate-600">
              Expiry Date<span className="text-rose-500">*</span>
            </label>
            <input type="date" value={data.fssaiExpiry}
              onChange={e => update('fssaiExpiry', e.target.value)}
              onBlur={() => touch('fssaiExpiry')}
              className={`w-full px-3 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 transition-all
                ${touched.fssaiExpiry && getErr('fssaiExpiry') ? 'border-rose-400 bg-rose-50/40 focus:ring-rose-200'
                  : touched.fssaiExpiry && !getErr('fssaiExpiry') && data.fssaiExpiry ? 'border-green-400 bg-green-50/30 focus:ring-green-200'
                  : 'border-slate-200 bg-white focus:ring-primary/20'}`}
            />
            {touched.fssaiExpiry && getErr('fssaiExpiry') && (
              <p className="flex items-center gap-1 text-xs text-rose-500 animate-in slide-in-from-top-1 duration-150">
                <AlertCircle size={11} />{getErr('fssaiExpiry')}
              </p>
            )}
          </div>
        </div>
        <div
          onClick={() => fssaiFileRef.current?.click()}
          className={`w-full px-4 py-2.5 text-xs border rounded-xl transition-colors flex items-center gap-2 cursor-pointer ${
            data.fssaiFile
              ? 'border-green-400 bg-green-50/40 text-green-600'
              : 'border-dashed border-slate-300 text-slate-400 hover:bg-slate-50 hover:border-slate-400'
          }`}
        >
          {data.fssaiFile ? (
            <><CheckCircle2 size={13} className="text-green-500 flex-shrink-0" /><span className="truncate">{data.fssaiFile.name}</span></>
          ) : (
            <><Upload size={13} />Upload FSSAI image <span className="text-slate-300">(optional)</span></>
          )}
        </div>
        <input ref={fssaiFileRef} type="file" accept="image/*,.pdf" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) onChange({ ...data, fssaiFile: f }); }}
        />
      </div>

      {/* Bank */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Bank Account</p>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Account Number" value={data.accountNumber}
            onChange={v => update('accountNumber', v.replace(/\D/g, ''))}
            onBlur={() => touch('accountNumber')}
            placeholder="Enter account number" icon={CreditCard} required maxLength={16}
            error={getErr('accountNumber')} touched={touched.accountNumber}
            fieldRef={fieldRefs.accountNumber}
          />
          <Field label="Re-enter Account No." value={data.reAccountNumber}
            onChange={v => update('reAccountNumber', v.replace(/\D/g, ''))}
            onBlur={() => touch('reAccountNumber')}
            placeholder="Re-enter account number" required maxLength={16}
            error={getErr('reAccountNumber')} touched={touched.reAccountNumber}
            fieldRef={fieldRefs.reAccountNumber}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="IFSC Code" value={data.ifsc}
            onChange={v => update('ifsc', v.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11))}
            onBlur={() => touch('ifsc')}
            placeholder="HDFC0001234" icon={Building2} required maxLength={11}
            error={getErr('ifsc')} touched={touched.ifsc}
            fieldRef={fieldRefs.ifsc}
          />
          <div className="space-y-1" ref={fieldRefs.accountType as React.RefObject<HTMLDivElement>}>
            <label className="flex items-center gap-1 text-xs font-semibold text-slate-600">
              Account Type<span className="text-rose-500">*</span>
            </label>
            <select value={data.accountType}
              onChange={e => update('accountType', e.target.value)}
              onBlur={() => touch('accountType')}
              className={`w-full px-3 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 transition-all bg-white
                ${touched.accountType && getErr('accountType') ? 'border-rose-400 focus:ring-rose-200'
                  : touched.accountType && data.accountType ? 'border-green-400 focus:ring-green-200'
                  : 'border-slate-200 focus:ring-primary/20'}`}
            >
              <option value="">Select type</option>
              <option value="savings">Savings</option>
              <option value="current">Current</option>
            </select>
            {touched.accountType && getErr('accountType') && (
              <p className="flex items-center gap-1 text-xs text-rose-500 animate-in slide-in-from-top-1 duration-150">
                <AlertCircle size={11} />{getErr('accountType')}
              </p>
            )}
          </div>
        </div>
        <Field label="Account Holder Name" value={data.accountHolder}
          onChange={v => update('accountHolder', v)} onBlur={() => touch('accountHolder')}
          placeholder="Name as per bank records" required maxLength={60}
          error={getErr('accountHolder')} touched={touched.accountHolder}
          fieldRef={fieldRefs.accountHolder}
        />
      </div>

      <div className="flex items-center gap-3 pt-1">
        <button onClick={onBack} className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
          <ChevronLeft size={14} /> Back
        </button>
        <button onClick={handleNext}
          className="flex-1 py-2.5 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-primary/25 flex items-center justify-center gap-2 hover:bg-primary/90 transition-all"
        >
          Continue <ArrowRight size={14} />
        </button>
      </div>
    </motion.div>
  );
}
