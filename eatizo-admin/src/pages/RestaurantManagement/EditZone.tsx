import { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Loader2, X } from 'lucide-react';
import { useAppDispatch } from '../../store/hooks';
import { updateZone } from '../../store/slices/zoneSlice';

interface Zone {
  id: string;
  name: string;
  city: string;
  state?: string;
  country: string;
  description?: string;
  unit: string;
  deliveryCharge: number;
  minOrderAmount: number;
  estimatedDeliveryTime?: number;
  priority: number;
  isActive: boolean;
  centerLat?: number;
  centerLng?: number;
}

interface Props {
  zone: Zone;
  onBack: () => void;
  onSave: (updated: Zone) => void;
}

const COUNTRIES = ['India', 'USA', 'UK', 'UAE', 'Canada', 'Australia'];
const UNITS = ['kilometer', 'mile', 'meter'];

export default function EditZone({ zone, onBack, onSave }: Props) {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form state
  const [formData, setFormData] = useState({
    name: zone.name,
    city: zone.city,
    state: zone.state || '',
    country: zone.country,
    description: zone.description || '',
    unit: zone.unit,
    deliveryCharge: zone.deliveryCharge.toString(),
    minOrderAmount: zone.minOrderAmount.toString(),
    estimatedDeliveryTime: zone.estimatedDeliveryTime?.toString() || '',
    priority: zone.priority.toString(),
    isActive: zone.isActive,
  });

  const handleChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error for this field
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.name.trim()) {
      newErrors.name = 'Zone name is required';
    } else if (formData.name.length < 2 || formData.name.length > 100) {
      newErrors.name = 'Zone name must be between 2-100 characters';
    }

    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    } else if (formData.city.length < 2 || formData.city.length > 100) {
      newErrors.city = 'City must be between 2-100 characters';
    }

    if (formData.deliveryCharge && Number(formData.deliveryCharge) < 0) {
      newErrors.deliveryCharge = 'Delivery charge must be positive';
    }

    if (formData.minOrderAmount && Number(formData.minOrderAmount) < 0) {
      newErrors.minOrderAmount = 'Minimum order amount must be positive';
    }

    if (formData.estimatedDeliveryTime && Number(formData.estimatedDeliveryTime) < 1) {
      newErrors.estimatedDeliveryTime = 'Estimated time must be at least 1 minute';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setLoading(true);
    try {
      const updateData = {
        name: formData.name.trim(),
        city: formData.city.trim(),
        state: formData.state.trim() || undefined,
        country: formData.country,
        description: formData.description.trim() || undefined,
        unit: formData.unit,
        deliveryCharge: Number(formData.deliveryCharge),
        minOrderAmount: Number(formData.minOrderAmount),
        estimatedDeliveryTime: formData.estimatedDeliveryTime ? Number(formData.estimatedDeliveryTime) : undefined,
        priority: Number(formData.priority),
        isActive: formData.isActive,
      };

      await dispatch(updateZone({ id: zone.id, data: updateData })).unwrap();
      alert('Zone updated successfully!');
      onBack();
    } catch (err: any) {
      alert(`Failed to update zone: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center gap-3">
          <button onClick={onBack} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <ArrowLeft size={18} className="text-slate-600" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-rose-500 flex items-center justify-center">
            <MapPin size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">Edit Zone</h1>
            <p className="text-xs text-slate-500">Update delivery zone details</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left — Zone Details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-5">Zone Details</h2>

          {/* Zone Name */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Zone Name <span className="text-rose-500">*</span>
            </label>
            <input
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Zone name"
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.name ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
          </div>

          {/* City */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              City <span className="text-rose-500">*</span>
            </label>
            <input
              value={formData.city}
              onChange={(e) => handleChange('city', e.target.value)}
              placeholder="City"
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.city ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
            />
            {errors.city && <p className="text-xs text-rose-500 mt-1">{errors.city}</p>}
          </div>

          {/* State */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">State</label>
            <input
              value={formData.state}
              onChange={(e) => handleChange('state', e.target.value)}
              placeholder="State"
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Country */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Country</label>
            <select
              value={formData.country}
              onChange={(e) => handleChange('country', e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
            >
              {COUNTRIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Brief description..."
              rows={3}
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 resize-none"
            />
          </div>

          {/* Unit */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Distance Unit</label>
            <select
              value={formData.unit}
              onChange={(e) => handleChange('unit', e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
            >
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>

          {/* Active Status */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => handleChange('isActive', e.target.checked)}
                className="w-5 h-5 rounded border-slate-300 text-blue-600 focus:ring-2 focus:ring-blue-500/20"
              />
              <span className="text-sm font-semibold text-slate-700">Zone is Active</span>
            </label>
          </div>
        </div>

        {/* Right — Delivery Settings */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-5">Delivery Settings</h2>

          {/* Delivery Charge */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Delivery Charge (₹)</label>
            <input
              type="number"
              value={formData.deliveryCharge}
              onChange={(e) => handleChange('deliveryCharge', e.target.value)}
              min="0"
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.deliveryCharge ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
            />
            {errors.deliveryCharge && <p className="text-xs text-rose-500 mt-1">{errors.deliveryCharge}</p>}
          </div>

          {/* Min Order Amount */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Minimum Order Amount (₹)</label>
            <input
              type="number"
              value={formData.minOrderAmount}
              onChange={(e) => handleChange('minOrderAmount', e.target.value)}
              min="0"
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.minOrderAmount ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
            />
            {errors.minOrderAmount && <p className="text-xs text-rose-500 mt-1">{errors.minOrderAmount}</p>}
          </div>

          {/* Estimated Delivery Time */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">Estimated Delivery Time (minutes)</label>
            <input
              type="number"
              value={formData.estimatedDeliveryTime}
              onChange={(e) => handleChange('estimatedDeliveryTime', e.target.value)}
              min="1"
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.estimatedDeliveryTime ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
            />
            {errors.estimatedDeliveryTime && <p className="text-xs text-rose-500 mt-1">{errors.estimatedDeliveryTime}</p>}
          </div>

          {/* Priority */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Priority
              <span className="text-xs font-normal text-slate-400 ml-2">(Higher = More priority)</span>
            </label>
            <input
              type="number"
              value={formData.priority}
              onChange={(e) => handleChange('priority', e.target.value)}
              min="0"
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {/* Map Placeholder */}
          <div className="border-t border-slate-100 pt-4 mt-4">
            <label className="block text-xs font-semibold text-slate-600 mb-2">Zone Boundaries</label>
            <div className="w-full h-48 rounded-xl bg-slate-100 flex items-center justify-center">
              <div className="text-center">
                <MapPin size={28} className="text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">Google Maps integration</p>
                <p className="text-xs text-slate-300">Coming soon...</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          onClick={onBack}
          disabled={loading}
          className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={15} className="animate-spin" />
              Updating...
            </>
          ) : (
            <>
              <MapPin size={15} />
              Update Zone
            </>
          )}
        </button>
      </div>
    </div>
  );
}
