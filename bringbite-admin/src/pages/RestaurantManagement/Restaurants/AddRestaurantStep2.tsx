import { useState, useRef } from 'react';
import { Building2, ChevronLeft } from 'lucide-react';
import AddRestaurantStep3 from './AddRestaurantStep3';
import type { Step1Data } from './AddRestaurant';

interface Props { 
  step1Data: Step1Data;
  onBack: () => void; 
  onSuccess?: () => void; 
}

// Combined data from steps 1 and 2
export interface Step2Data {
  panNumber: string;
  panName: string;
  gstNumber: string;
  fssaiNumber: string;
  fssaiExpiry: string;
  accountNumber: string;
  ifscCode: string;
  accountType: string;
  accountHolderName: string;
}

interface Step3FieldProps {
  label: string; value: string; onChange: (v: string) => void;
  placeholder: string; type?: string; err?: string;
}

function Step3Field({ label, value, onChange, placeholder, type = 'text', err }: Step3FieldProps) {
  return (
    <div>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400 ${err ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
      />
      {err && <p className="text-xs text-rose-500 mt-1">{err}</p>}
    </div>
  );
}

export default function AddRestaurantStep2({ step1Data, onBack, onSuccess }: Props) {
  const [panNumber, setPanNumber] = useState('');
  const [panName, setPanName] = useState('');
  const [panFile, setPanFile] = useState<File | null>(null);
  const [gstRegistered, setGstRegistered] = useState<'yes' | 'no'>('no');
  const [gstNumber, setGstNumber] = useState('');
  const [fssaiNumber, setFssaiNumber] = useState('');
  const [fssaiExpiry, setFssaiExpiry] = useState('');
  const [fssaiFile, setFssaiFile] = useState<File | null>(null);
  const [accountNumber, setAccountNumber] = useState('');
  const [reAccountNumber, setReAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [accountType, setAccountType] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const panFileRef = useRef<HTMLInputElement>(null);
  const fssaiFileRef = useRef<HTMLInputElement>(null);

  const [showStep3, setShowStep3] = useState(false);

  const getStep2Data = (): Step2Data => ({
    panNumber,
    panName,
    gstNumber: gstRegistered === 'yes' ? gstNumber : '',
    fssaiNumber,
    fssaiExpiry,
    accountNumber,
    ifscCode: ifsc,
    accountType,
    accountHolderName: accountHolder,
  });

  if (showStep3) {
    return (
      <AddRestaurantStep3 
        step1Data={step1Data} 
        step2Data={getStep2Data()} 
        onBack={() => setShowStep3(false)} 
        onSuccess={onSuccess} 
      />
    );
  }

  const validate = () => {
    const e: Record<string, string> = {};
    if (!panNumber.trim()) e.panNumber = 'Required';
    if (!panName.trim()) e.panName = 'Required';
    if (!fssaiNumber.trim()) e.fssaiNumber = 'Required';
    if (!fssaiExpiry) e.fssaiExpiry = 'Required';
    if (!accountNumber.trim()) e.accountNumber = 'Required';
    if (accountNumber !== reAccountNumber) e.reAccountNumber = 'Account numbers do not match';
    if (!ifsc.trim()) e.ifsc = 'Required';
    if (!accountType.trim()) e.accountType = 'Required';
    if (!accountHolder.trim()) e.accountHolder = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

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
        <span className="text-sm text-slate-400">Step 2 of 3</span>
      </div>

      <div className="space-y-4">
        {/* PAN details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">PAN details</h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Step3Field label="PAN number*" value={panNumber} onChange={v => { setPanNumber(v); setErrors(p => ({ ...p, panNumber: '' })); }} placeholder="PAN number*" err={errors.panNumber} />
            <Step3Field label="Name on PAN*" value={panName} onChange={v => { setPanName(v); setErrors(p => ({ ...p, panName: '' })); }} placeholder="Name on PAN*" err={errors.panName} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">PAN image*</label>
            <button
              type="button"
              onClick={() => panFileRef.current?.click()}
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl text-left text-slate-400 hover:bg-slate-50 transition-colors"
            >
              Choose File &nbsp;{panFile ? panFile.name : 'No file chosen'}
            </button>
            <input ref={panFileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={e => setPanFile(e.target.files?.[0] || null)} />
          </div>
        </div>

        {/* GST details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">GST details</h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-600">GST registered?</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setGstRegistered('yes')}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${gstRegistered === 'yes' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setGstRegistered('no')}
                className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${gstRegistered === 'no' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'}`}
              >
                No
              </button>
            </div>
          </div>
          {gstRegistered === 'yes' && (
            <div className="mt-4">
              <Step3Field label="GST number*" value={gstNumber} onChange={setGstNumber} placeholder="e.g. 22AAAAA0000A1Z5" />
            </div>
          )}
        </div>

        {/* FSSAI details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">FSSAI details</h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Step3Field label="FSSAI number*" value={fssaiNumber} onChange={v => { setFssaiNumber(v); setErrors(p => ({ ...p, fssaiNumber: '' })); }} placeholder="FSSAI number*" err={errors.fssaiNumber} />
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">FSSAI expiry date*</label>
              <input
                type="date"
                value={fssaiExpiry}
                onChange={e => { setFssaiExpiry(e.target.value); setErrors(p => ({ ...p, fssaiExpiry: '' })); }}
                className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.fssaiExpiry ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
              />
              {errors.fssaiExpiry && <p className="text-xs text-rose-500 mt-1">{errors.fssaiExpiry}</p>}
            </div>
          </div>
          <button
            type="button"
            onClick={() => fssaiFileRef.current?.click()}
            className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl text-left text-slate-400 hover:bg-slate-50 transition-colors"
          >
            Choose File &nbsp;{fssaiFile ? fssaiFile.name : 'No file chosen'}
          </button>
          <input ref={fssaiFileRef} type="file" accept="image/*,.pdf" className="hidden" onChange={e => setFssaiFile(e.target.files?.[0] || null)} />
        </div>

        {/* Bank account details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Bank account details</h2>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Step3Field label="Account number*" value={accountNumber} onChange={v => { setAccountNumber(v); setErrors(p => ({ ...p, accountNumber: '' })); }} placeholder="Account number*" err={errors.accountNumber} />
            <Step3Field label="Re-enter account number*" value={reAccountNumber} onChange={v => { setReAccountNumber(v); setErrors(p => ({ ...p, reAccountNumber: '' })); }} placeholder="Re-enter account number*" err={errors.reAccountNumber} />
          </div>
          <div className="grid grid-cols-2 gap-3 mb-3">
            <Step3Field label="IFSC code*" value={ifsc} onChange={v => { setIfsc(v); setErrors(p => ({ ...p, ifsc: '' })); }} placeholder="IFSC code*" err={errors.ifsc} />
            <Step3Field label="Account type (savings / current)*" value={accountType} onChange={v => { setAccountType(v); setErrors(p => ({ ...p, accountType: '' })); }} placeholder="Account type (savings / current)*" err={errors.accountType} />
          </div>
          <Step3Field label="Account holder name*" value={accountHolder} onChange={v => { setAccountHolder(v); setErrors(p => ({ ...p, accountHolder: '' })); }} placeholder="Account holder name*" err={errors.accountHolder} />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-6 pt-4">
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 transition-colors">
          <ChevronLeft size={16} />
          Back
        </button>
        <button onClick={() => { if (validate()) setShowStep3(true); }} className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors">
          Continue
        </button>
      </div>
    </div>
  );
}
