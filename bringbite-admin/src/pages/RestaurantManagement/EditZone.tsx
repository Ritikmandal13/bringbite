import { useState } from 'react';
import { ArrowLeft, MapPin, Search, Pencil, X } from 'lucide-react';

interface Zone {
  id: string;
  name: string;
  country: string;
  unit: string;
  status: 'Active' | 'Inactive';
  points: number;
}

interface Props {
  zone: Zone;
  onBack: () => void;
  onSave: (updated: Zone) => void;
}

const COUNTRIES = ['India', 'USA', 'UK', 'UAE', 'Canada', 'Australia'];
const UNITS = ['Kilometers (km)', 'Miles (mi)', 'Meters (m)'];

export default function EditZone({ zone, onBack, onSave }: Props) {
  const [country, setCountry] = useState(zone.country);
  const [name, setName] = useState(zone.name);
  const [unit, setUnit] = useState(zone.unit === 'kilometer' ? 'Kilometers (km)' : zone.unit);
  const [mapSearch, setMapSearch] = useState('');
  const [isDrawing, setIsDrawing] = useState(false);
  const [points, setPoints] = useState(zone.points);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Zone name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSave({
      ...zone,
      name: name.trim(),
      country,
      unit: unit.includes('km') ? 'kilometer' : unit.includes('mi') ? 'mile' : 'meter',
      points,
    });
    onBack();
  };

  const handleStartDrawing = () => {
    setIsDrawing(true);
    setPoints(prev => prev + 1);
  };

  const handleClear = () => {
    setIsDrawing(false);
    setPoints(0);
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
            <p className="text-xs text-slate-500">Update delivery zone for customer</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left — Zone Details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-5">Zone Details</h2>

          {/* Country */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Country <span className="text-rose-500">*</span>
            </label>
            <select
              value={country}
              onChange={e => setCountry(e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
            >
              {COUNTRIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>

          {/* Zone Name */}
          <div className="mb-4">
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Create Zone name <span className="text-rose-500">*</span>
            </label>
            <input
              value={name}
              onChange={e => { setName(e.target.value); setErrors({}); }}
              placeholder="Zone name"
              className={`w-full px-4 py-3 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 ${errors.name ? 'border-rose-400 bg-rose-50' : 'border-slate-200'}`}
            />
            {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
          </div>

          {/* Unit */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Select Unit <span className="text-rose-500">*</span>
            </label>
            <select
              value={unit}
              onChange={e => setUnit(e.target.value)}
              className="w-full px-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 bg-white"
            >
              {UNITS.map(u => <option key={u}>{u}</option>)}
            </select>
          </div>
        </div>

        {/* Right — Draw Zone on Map */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800">Draw Zone on Map</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handleStartDrawing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                <Pencil size={14} />
                Start Drawing
              </button>
              <button
                onClick={handleClear}
                className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors"
              >
                <X size={14} />
                Clear
              </button>
            </div>
          </div>

          {/* Map Search */}
          <div className="relative mb-3">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={mapSearch}
              onChange={e => setMapSearch(e.target.value)}
              placeholder="Search location on map..."
              className="w-full pl-9 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 placeholder:text-slate-400"
            />
          </div>

          <p className="text-xs text-slate-500 mb-3">
            Points drawn: <span className="font-semibold text-slate-800">{points}</span>
          </p>

          {/* Map Placeholder */}
          <div className={`w-full h-64 rounded-xl flex items-center justify-center transition-colors ${isDrawing ? 'bg-blue-50 border-2 border-blue-200 border-dashed' : 'bg-slate-100'}`}>
            {isDrawing ? (
              <div className="text-center">
                <Pencil size={28} className="text-blue-400 mx-auto mb-2" />
                <p className="text-sm text-blue-500 font-medium">Drawing mode active</p>
                <p className="text-xs text-blue-400 mt-1">Click on map to add points</p>
              </div>
            ) : (
              <div className="text-center">
                <MapPin size={28} className="text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">Click "Start Drawing" to draw zone</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          onClick={onBack}
          className="px-6 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors"
        >
          <MapPin size={15} />
          Save Zone
        </button>
      </div>
    </div>
  );
}
