import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Store, ChefHat, FileText, Phone, Mail, ArrowRight, MapPin, Building2, Upload, Image as ImageIcon } from 'lucide-react';

export interface Step1Data {
  partnerType: 'restaurant' | 'tiffin';
  // Restaurant info
  restaurantName: string;
  profileImage: File | null;
  // Owner details
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  // Location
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

export default function RegisterStep1({ data, onChange, onNext }: Props) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [profilePreview, setProfilePreview] = useState<string>('');
  const profileInputRef = useRef<HTMLInputElement>(null);

  const handleProfileFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onChange({ ...data, profileImage: file });
    setProfilePreview(URL.createObjectURL(file));
    if (errors.profileImage) {
      setErrors(prev => ({ ...prev, profileImage: '' }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    // Restaurant Name
    if (!data.restaurantName.trim()) {
      newErrors.restaurantName = "Restaurant name is required";
    } else if (data.restaurantName.length < 3) {
      newErrors.restaurantName = "Restaurant name must be at least 3 characters";
    }

    // Profile Image
    if (!data.profileImage) {
      newErrors.profileImage = "Restaurant profile image is required";
    }

    // Owner Name
    if (!data.ownerName.trim()) {
      newErrors.ownerName = "Owner name is required";
    }

    // Owner Email
    if (!data.ownerEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.ownerEmail)) {
      newErrors.ownerEmail = "Valid email is required";
    }

    // Owner Phone
    const phoneDigits = data.ownerPhone.replace(/^\+91\s*/, '').replace(/\D/g, '');
    if (!phoneDigits) {
      newErrors.ownerPhone = "Phone number is required";
    } else if (!/^[6-9][0-9]{9}$/.test(phoneDigits)) {
      newErrors.ownerPhone = "Enter a valid 10-digit mobile number";
    }

    // Primary Contact
    if (!data.primaryContact.trim()) {
      newErrors.primaryContact = "Primary contact is required";
    }

    // Area
    if (!data.area.trim()) {
      newErrors.area = "Area is required";
    }

    // City
    if (!data.city.trim()) {
      newErrors.city = "City is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validate()) {
      onNext();
    }
  };

  const updateField = (field: keyof Step1Data, value: string) => {
    onChange({ ...data, [field]: value });
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      transition={{ duration: 0.25 }}
      className="space-y-4"
    >
      {/* Partner Type Selection */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onChange({ ...data, partnerType: 'restaurant' })}
          className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${data.partnerType === 'restaurant'
            ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10'
            : 'border-slate-200 hover:border-slate-300 text-slate-500 bg-slate-50/50'
            }`}
        >
          <Store size={24} />
          <span className="text-xs font-bold uppercase tracking-widest">Restaurant</span>
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...data, partnerType: 'tiffin' })}
          className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${data.partnerType === 'tiffin'
            ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10'
            : 'border-slate-200 hover:border-slate-300 text-slate-500 bg-slate-50/50'
            }`}
        >
          <ChefHat size={24} />
          <span className="text-xs font-bold uppercase tracking-widest">Tiffin Service</span>
        </button>
      </div>

      {/* Restaurant Information */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 pt-5 pb-2">
          <h2 className="text-sm font-semibold text-slate-800">Restaurant information</h2>
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            {data.partnerType === 'restaurant' ? 'Restaurant name' : 'Tiffin service name'}<span className="text-rose-500 ml-0.5">*</span>
          </label>
          <input
            type="text"
            value={data.restaurantName}
            onChange={(e) => updateField('restaurantName', e.target.value)}
            placeholder={data.partnerType === 'restaurant' ? "Customers will see this name" : "Your tiffin service name"}
            className={`w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 ${errors.restaurantName ? 'text-rose-500' : 'text-slate-800'}`}
          />
          {errors.restaurantName && <p className="text-xs text-rose-500 px-5 pb-2">{errors.restaurantName}</p>}
        </div>

        {/* Profile Image Upload */}
        <div className="px-5 py-4 border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 mb-3">
            {data.partnerType === 'restaurant' ? 'Restaurant' : 'Tiffin service'} profile image<span className="text-rose-500 ml-0.5">*</span>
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

      {/* Owner Details */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 pt-5 pb-2">
          <h2 className="text-sm font-semibold text-slate-800">Owner details</h2>
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            Full name<span className="text-rose-500 ml-0.5">*</span>
          </label>
          <input
            type="text"
            value={data.ownerName}
            onChange={(e) => updateField('ownerName', e.target.value)}
            placeholder="Owner's full name"
            className={`w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 ${errors.ownerName ? 'text-rose-500' : 'text-slate-800'}`}
          />
          {errors.ownerName && <p className="text-xs text-rose-500 px-5 pb-2">{errors.ownerName}</p>}
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            Email address<span className="text-rose-500 ml-0.5">*</span>
          </label>
          <input
            type="email"
            value={data.ownerEmail}
            onChange={(e) => updateField('ownerEmail', e.target.value.toLowerCase().trim())}
            placeholder="owner@example.com"
            className={`w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 ${errors.ownerEmail ? 'text-rose-500' : 'text-slate-800'}`}
          />
          {errors.ownerEmail && <p className="text-xs text-rose-500 px-5 pb-2">{errors.ownerEmail}</p>}
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            Phone number<span className="text-rose-500 ml-0.5">*</span>
          </label>
          <div className="flex items-center px-5">
            <span className="text-sm text-slate-600 font-medium mr-2">+91</span>
            <input
              type="tel"
              maxLength={10}
              value={data.ownerPhone.replace(/^\+91\s*/, '')}
              onChange={(e) => {
                const rawInput = e.target.value.replace(/\D/g, '').slice(0, 10);
                updateField('ownerPhone', '+91 ' + rawInput);
              }}
              placeholder="9876543210"
              className={`flex-1 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 ${errors.ownerPhone ? 'text-rose-500' : 'text-slate-800'}`}
            />
          </div>
          {errors.ownerPhone && <p className="text-xs text-rose-500 px-5 pb-2">{errors.ownerPhone}</p>}
        </div>
      </div>

      {/* Restaurant Contact & Location */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 pt-5 pb-2">
          <h2 className="text-sm font-semibold text-slate-800">Restaurant contact & location</h2>
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            Primary contact number<span className="text-rose-500 ml-0.5">*</span>
          </label>
          <input
            type="tel"
            value={data.primaryContact}
            onChange={(e) => updateField('primaryContact', e.target.value)}
            placeholder="Restaurant's primary contact number"
            className={`w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 ${errors.primaryContact ? 'text-rose-500' : 'text-slate-800'}`}
          />
          {errors.primaryContact && <p className="text-xs text-rose-500 px-5 pb-2">{errors.primaryContact}</p>}
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            Area / Sector / Locality<span className="text-rose-500 ml-0.5">*</span>
          </label>
          <input
            type="text"
            value={data.area}
            onChange={(e) => updateField('area', e.target.value)}
            placeholder="Area / Sector / Locality"
            className={`w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 ${errors.area ? 'text-rose-500' : 'text-slate-800'}`}
          />
          {errors.area && <p className="text-xs text-rose-500 px-5 pb-2">{errors.area}</p>}
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            City<span className="text-rose-500 ml-0.5">*</span>
          </label>
          <input
            type="text"
            value={data.city}
            onChange={(e) => updateField('city', e.target.value)}
            placeholder="City"
            className={`w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 ${errors.city ? 'text-rose-500' : 'text-slate-800'}`}
          />
          {errors.city && <p className="text-xs text-rose-500 px-5 pb-2">{errors.city}</p>}
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            Shop no. / building no. <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={data.shopNo}
            onChange={(e) => updateField('shopNo', e.target.value)}
            placeholder="Shop no. / building no."
            className="w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 text-slate-800"
          />
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            Floor / tower <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={data.floor}
            onChange={(e) => updateField('floor', e.target.value)}
            placeholder="Floor / tower"
            className="w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 text-slate-800"
          />
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            State <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={data.state}
            onChange={(e) => updateField('state', e.target.value)}
            placeholder="State"
            className="w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 text-slate-800"
          />
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            Pin code <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            maxLength={6}
            value={data.pinCode}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, '').slice(0, 6);
              updateField('pinCode', val);
            }}
            placeholder="Pin code"
            className="w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 text-slate-800"
          />
        </div>
        <div className="border-t border-slate-100">
          <label className="block text-xs font-semibold text-slate-600 pt-4 px-5">
            Nearby landmark <span className="text-slate-400 font-normal">(optional)</span>
          </label>
          <input
            type="text"
            value={data.landmark}
            onChange={(e) => updateField('landmark', e.target.value)}
            placeholder="Nearby landmark"
            className="w-full px-5 py-3 text-sm bg-transparent focus:outline-none placeholder:text-slate-400 text-slate-800"
          />
        </div>
      </div>

      {/* Continue Button */}
      <button
        type="button"
        onClick={handleNext}
        className="w-full py-3.5 rounded-xl bg-primary text-white text-xs font-semibold uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 mt-2 h-12 relative overflow-hidden group flex items-center justify-center gap-2 hover:bg-primary/90 transition-all"
      >
        Continue
        <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
      </button>
    </motion.div>
  );
}
