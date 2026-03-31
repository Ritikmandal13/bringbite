import { ArrowLeft, MapPin } from 'lucide-react';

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
}

export default function ViewZone({ zone, onBack }: Props) {
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={18} className="text-slate-600" />
          </button>
          <div className="w-10 h-10 rounded-xl bg-rose-500 flex items-center justify-center">
            <MapPin size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900">View Zone</h1>
            <p className="text-xs text-slate-500">{zone.name}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Zone Details */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-5">Zone Details</h2>
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Name</p>
              <p className="text-sm text-slate-800">{zone.name}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Country</p>
              <p className="text-sm text-slate-800">{zone.country}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Unit</p>
              <p className="text-sm text-slate-800">{zone.unit}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Status</p>
              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${zone.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                {zone.status}
              </span>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 mb-1">Points</p>
              <p className="text-sm font-semibold text-slate-800">{zone.points}</p>
            </div>
          </div>
        </div>

        {/* Zone Map */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-semibold text-slate-800 mb-4">Zone Map</h2>
          <div className="w-full h-80 bg-slate-100 rounded-xl flex items-center justify-center">
            <div className="text-center">
              <MapPin size={32} className="text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-400">Map view for {zone.name}</p>
              <p className="text-xs text-slate-300 mt-1">Google Maps integration required</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
