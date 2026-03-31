import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, Upload } from 'lucide-react';

export interface Step2Data {
  // PAN
  panNumber: string;
  panName: string;
  // GST
  gstRegistered: 'yes' | 'no';
  gstNumber: string;
  // FSSAI
  fssaiNumber: string;
  fssaiExpiry: string;
  // Bank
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

function StepField({ 
  value, 
  onChange, 
  placeholder, 
  type = 'text', 
  err 
}: { 
  value: string; 
  onChange: (v: string) => void; 
  placeholder: string; 
  type?: string; 
  err?: string;
}) {
  return (
    <div>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-slate-400 ${err ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
      />
      {err && <p className="text-xs text-rose-500 mt-1">{err}</p>}
    </div>
  );
}

export default function RegisterStep2({ data, onChange, onNext, onBack }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const panFileRef = useRef<HTMLInputElement>(null);
  const fssaiFileRef = useRef<HTMLInputElement>(null);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!data.panNumber.trim()) e.panNumber = 'Required';
    else if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(data.panNumber.toUpperCase())) e.panNumber = 'Valid PAN required (e.g. ABCDE1234F)';
    if (!data.panName.trim()) e.panName = 'Required';
    if (!data.fssaiNumber.trim()) e.fssaiNumber = 'Required';
    else if (!/^\d{14}$/.test(data.fssaiNumber)) e.fssaiNumber = 'FSSAI must be 14 digits';
    if (!data.fssaiExpiry) e.fssaiExpiry = 'Required';
    if (!data.accountNumber.trim()) e.accountNumber = 'Required';
    if (data.accountNumber !== data.reAccountNumber) e.reAccountNumber = 'Account numbers do not match';
    if (!data.ifsc.trim()) e.ifsc = 'Required';
    else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(data.ifsc.toUpperCase())) e.ifsc = 'Valid IFSC required';
    if (!data.accountType.trim()) e.accountType = 'Required';
    if (!data.accountHolder.trim()) e.accountHolder = 'Required';
    
    // GST validation if registered
    if (data.gstRegistered === 'yes' && data.gstNumber.trim()) {
      if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(data.gstNumber.toUpperCase())) {
        e.gstNumber = 'Valid GST number required';
      }
    }
    
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const updateField = (field: keyof Step2Data, value: string | 'yes' | 'no') => {
    onChange({ ...data, [field]: value });
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleNext = () => {
    if (validate()) {
      onNext();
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
      {/* PAN Details */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-slate-800 mb-4">PAN details</h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <StepField 
            value={data.panNumber} 
            onChange={v => updateField('panNumber', v.toUpperCase())} 
            placeholder="PAN number*" 
            err={errors.panNumber} 
          />
          <StepField 
            value={data.panName} 
            onChange={v => updateField('panName', v)} 
            placeholder="Name on PAN*" 
            err={errors.panName} 
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">PAN image <span className="text-slate-400 font-normal">(optional)</span></label>
          <button
            type="button"
            onClick={() => panFileRef.current?.click()}
            className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl text-left text-slate-400 hover:bg-slate-50 transition-colors"
          >
            <Upload size={14} className="inline mr-2" />
            Upload PAN image
          </button>
          <input ref={panFileRef} type="file" accept="image/*,.pdf" className="hidden" />
        </div>
      </div>

      {/* GST Details */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-slate-800 mb-4">GST details</h2>
        <div className="flex items-center gap-4 mb-3">
          <span className="text-sm text-slate-600">GST registered?</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateField('gstRegistered', 'yes')}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${data.gstRegistered === 'yes' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => updateField('gstRegistered', 'no')}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${data.gstRegistered === 'no' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
            >
              No
            </button>
          </div>
        </div>
        {data.gstRegistered === 'yes' && (
          <StepField 
            value={data.gstNumber} 
            onChange={v => updateField('gstNumber', v.toUpperCase())} 
            placeholder="GST number (e.g. 22AAAAA0000A1Z5)" 
            err={errors.gstNumber} 
          />
        )}
      </div>

      {/* FSSAI Details */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-slate-800 mb-4">FSSAI details</h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <StepField 
            value={data.fssaiNumber} 
            onChange={v => updateField('fssaiNumber', v.replace(/\D/g, '').slice(0, 14))} 
            placeholder="FSSAI number*" 
            err={errors.fssaiNumber} 
          />
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">FSSAI expiry date*</label>
            <input
              type="date"
              value={data.fssaiExpiry}
              onChange={e => { updateField('fssaiExpiry', e.target.value); }}
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 ${errors.fssaiExpiry ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
            />
            {errors.fssaiExpiry && <p className="text-xs text-rose-500 mt-1">{errors.fssaiExpiry}</p>}
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1.5">FSSAI image <span className="text-slate-400 font-normal">(optional)</span></label>
          <button
            type="button"
            onClick={() => fssaiFileRef.current?.click()}
            className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl text-left text-slate-400 hover:bg-slate-50 transition-colors"
          >
            <Upload size={14} className="inline mr-2" />
            Upload FSSAI image
          </button>
          <input ref={fssaiFileRef} type="file" accept="image/*,.pdf" className="hidden" />
        </div>
      </div>

      {/* Bank Account Details */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <h2 className="text-sm font-semibold text-slate-800 mb-4">Bank account details</h2>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <StepField 
            value={data.accountNumber} 
            onChange={v => updateField('accountNumber', v.replace(/\D/g, ''))} 
            placeholder="Account number*" 
            err={errors.accountNumber} 
          />
          <StepField 
            value={data.reAccountNumber} 
            onChange={v => updateField('reAccountNumber', v.replace(/\D/g, ''))} 
            placeholder="Re-enter account number*" 
            err={errors.reAccountNumber} 
          />
        </div>
        <div className="grid grid-cols-2 gap-3 mb-3">
          <StepField 
            value={data.ifsc} 
            onChange={v => updateField('ifsc', v.toUpperCase())} 
            placeholder="IFSC code*" 
            err={errors.ifsc} 
          />
          <StepField 
            value={data.accountType} 
            onChange={v => updateField('accountType', v)} 
            placeholder="Account type (savings/current)*" 
            err={errors.accountType} 
          />
        </div>
        <StepField 
          value={data.accountHolder} 
          onChange={v => updateField('accountHolder', v)} 
          placeholder="Account holder name*" 
          err={errors.accountHolder} 
        />
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between pt-2">
        <button 
          onClick={onBack} 
          className="text-sm text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 transition-colors"
        >
          <ChevronLeft size={16} />
          Back
        </button>
        <button 
          onClick={handleNext} 
          className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors flex items-center gap-2"
        >
          Continue
          <ArrowRight size={14} />
        </button>
      </div>
    </motion.div>
  );
}
