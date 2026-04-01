import { useState, useRef } from 'react';
import { Building2, ChevronLeft, Upload, Image as ImageIcon } from 'lucide-react';
import AddRestaurantStep2 from './AddRestaurantStep2';

interface Props { onBack?: () => void; onSuccess?: () => void; }

// Data passed between steps
export interface Step1Data {
  restaurantName: string;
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
  profileImage: string; // base64 or URL
}

interface Form {
  restaurantName: string;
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

interface FormErrors extends Partial<Form> {
  profileImage?: string;
}

const EMPTY: Form = {
  restaurantName: '', ownerName: '', ownerEmail: '', ownerPhone: '',
  primaryContact: '', area: '', city: '', shopNo: '', floor: '', state: '', pinCode: '', landmark: '',
};

interface FormFieldProps {
  label: string; k: keyof Form; placeholder: string; type?: string;
  required?: boolean; form: Form; errors: Partial<Form>;
  onChange: (k: keyof Form, v: string) => void;
}

function FormField({ label, k, placeholder, type = 'text', required, form, errors, onChange }: FormFieldProps) {
  return (
    <div className="border-b border-slate-100 last:border-0">
      <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
        {label}{required && <span className="text-rose-500 ml-0.5">*</span>}
      </label>
      <input
        type={type}
        value={form[k]}
        onChange={e => onChange(k, e.target.value)}
        placeholder={placeholder}
        className={`w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 ${errors[k] ? 'text-rose-500' : 'text-slate-800'}`}
      />
      {errors[k] && <p className="text-xs text-rose-500 px-5 pb-2">{errors[k]}</p>}
    </div>
  );
}

export default function AddRestaurant({ onBack, onSuccess }: Props) {
  const [form, setForm] = useState<Form>(EMPTY);
  const [errors, setErrors] = useState<FormErrors>({});
  const [step, setStep] = useState(1);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profilePreview, setProfilePreview] = useState<string>('');
  const profileInputRef = useRef<HTMLInputElement>(null);

  const set = (k: keyof Form, v: string) => {
    setForm(p => ({ ...p, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  };

  const handleProfileFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileImage(file);
    setProfilePreview(URL.createObjectURL(file));
    setErrors(e => ({ ...e, profileImage: '' }));
  };

  const validate = () => {
    const e: FormErrors = {};
    if (!form.restaurantName.trim()) e.restaurantName = 'Required';
    if (!form.ownerName.trim()) e.ownerName = 'Required';
    if (!form.ownerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.ownerEmail)) e.ownerEmail = 'Valid email required';
    if (!form.ownerPhone.trim()) e.ownerPhone = 'Required';
    if (!form.primaryContact.trim()) e.primaryContact = 'Required';
    if (!form.area.trim()) e.area = 'Required';
    if (!form.city.trim()) e.city = 'Required';
    if (!profileImage) e.profileImage = 'Profile image is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleContinue = () => {
    if (!validate()) return;
    setStep(2);
  };

  // Convert image to base64 for passing to next step
  const getStep1Data = (): Step1Data => {
    return {
      ...form,
      profileImage: profilePreview, // In production, upload to server and get URL
    };
  };

  if (step === 2) {
    return (
      <AddRestaurantStep2 
        step1Data={getStep1Data()} 
        onBack={() => setStep(1)} 
        onSuccess={onSuccess} 
      />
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
        <span className="text-sm text-slate-400">Step 1 of 3</span>
      </div>

      <div className="space-y-4">
        {/* Restaurant information */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 pt-5 pb-2">
            <h2 className="text-base font-semibold text-slate-800">Restaurant information</h2>
          </div>
          <FormField form={form} errors={errors} onChange={set} label="Restaurant name*" k="restaurantName" placeholder="Customers will see this name" required />
          
          {/* Profile Image */}
          <div className="px-5 py-4 border-t border-slate-100">
            <label className="block text-xs font-semibold text-slate-600 mb-3">
              Restaurant profile image<span className="text-rose-500 ml-0.5">*</span>
            </label>
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-xl border-2 flex items-center justify-center overflow-hidden flex-shrink-0 ${errors.profileImage ? 'border-rose-400' : 'border-slate-200'}`}>
                {profilePreview ? (
                  <img src={profilePreview} alt="profile" className="w-full h-full object-cover" />
                ) : (
                  <ImageIcon size={24} className="text-slate-300" />
                )}
              </div>
              <button
                type="button"
                onClick={() => profileInputRef.current?.click()}
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:text-slate-900 font-medium border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                <Upload size={16} />
                Upload Image
              </button>
              <input ref={profileInputRef} type="file" accept="image/*" className="hidden" onChange={handleProfileFile} />
            </div>
            {errors.profileImage && <p className="text-xs text-rose-500 mt-2">{errors.profileImage}</p>}
          </div>
        </div>

        {/* Owner details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 pt-5 pb-2">
            <h2 className="text-base font-semibold text-slate-800">Owner details</h2>
          </div>
          <FormField form={form} errors={errors} onChange={set} label="Full name*" k="ownerName" placeholder="Owner full name" required />
          <FormField form={form} errors={errors} onChange={set} label="Email address*" k="ownerEmail" placeholder="owner@example.com" type="email" required />
          <FormField form={form} errors={errors} onChange={set} label="Phone number*" k="ownerPhone" placeholder="+91 98XXXXXX" required />
        </div>

        {/* Restaurant contact & location */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 pt-5 pb-2">
            <h2 className="text-base font-semibold text-slate-800">Restaurant contact & location</h2>
          </div>
          <FormField form={form} errors={errors} onChange={set} label="Primary contact number*" k="primaryContact" placeholder="Restaurant's primary contact number" required />
          <FormField form={form} errors={errors} onChange={set} label="Area / Sector / Locality*" k="area" placeholder="Area / Sector / Locality" required />
          <FormField form={form} errors={errors} onChange={set} label="City*" k="city" placeholder="City" required />
          <FormField form={form} errors={errors} onChange={set} label="Shop no. / building no. (optional)" k="shopNo" placeholder="Shop no. / building no." />
          <FormField form={form} errors={errors} onChange={set} label="Floor / tower (optional)" k="floor" placeholder="Floor / tower" />
          <FormField form={form} errors={errors} onChange={set} label="State (optional)" k="state" placeholder="State" />
          <FormField form={form} errors={errors} onChange={set} label="Pin code (optional)" k="pinCode" placeholder="Pin code" />
          <FormField form={form} errors={errors} onChange={set} label="Nearby landmark (optional)" k="landmark" placeholder="Nearby landmark" />
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-6 pt-4">
        <button onClick={onBack} className="text-sm text-slate-500 hover:text-slate-800 font-medium flex items-center gap-1 transition-colors">
          <ChevronLeft size={16} />
          Back
        </button>
        <button onClick={handleContinue} className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors">
          Continue
        </button>
      </div>
    </div>
  );
}
