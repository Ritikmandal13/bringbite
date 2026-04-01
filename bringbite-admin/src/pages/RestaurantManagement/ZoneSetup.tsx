import { useState } from 'react';
import { Search, MapPin, Eye, Pencil, Trash2, X, Plus, Map, Bike } from 'lucide-react';
import ViewZone from './ViewZone';
import EditZone from './EditZone';
import AddZone from './AddZone';

interface Zone {
  id: string;
  name: string;
  country: string;
  unit: string;
  status: 'Active' | 'Inactive';
  points: number;
}

const MOCK: Zone[] = [
  { id: '1', name: 'Sount-Western Rajasthan', country: 'India', unit: 'kilometer', status: 'Active', points: 15 },
  { id: '2', name: 'Nagpur', country: 'India', unit: 'kilometer', status: 'Active', points: 10 },
  { id: '3', name: 'eastern Rajasthan', country: 'India', unit: 'kilometer', status: 'Active', points: 10 },
  { id: '4', name: 'Jaunpur', country: 'India', unit: 'kilometer', status: 'Active', points: 8 },
  { id: '5', name: 'supaul', country: 'India', unit: 'kilometer', status: 'Active', points: 11 },
  { id: '6', name: 'sikandrabad', country: 'India', unit: 'kilometer', status: 'Active', points: 8 },
  { id: '7', name: 'Indore', country: 'India', unit: 'kilometer', status: 'Active', points: 12 },
  { id: '8', name: 'Chagga', country: 'India', unit: 'kilometer', status: 'Inactive', points: 6 },
  { id: '9', name: 'Patran', country: 'India', unit: 'kilometer', status: 'Active', points: 9 },
];

export default function ZoneSetup() {
  const [zones, setZones] = useState<Zone[]>(MOCK);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [viewZone, setViewZone] = useState<Zone | null>(null);
  const [viewZonePage, setViewZonePage] = useState<Zone | null>(null);
  const [editZonePage, setEditZonePage] = useState<Zone | null>(null);
  const [showAddZonePage, setShowAddZonePage] = useState(false);
  const [editZone, setEditZone] = useState<Zone | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newZone, setNewZone] = useState({ name: '', country: 'India', unit: 'kilometer', points: '' });

  const filtered = zones.filter(z =>
    z.name.toLowerCase().includes(search.toLowerCase()) ||
    z.country.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (id: string) => {
    setZones(prev => prev.filter(z => z.id !== id));
    setDeleteId(null);
  };

  const handleEdit = () => {
    if (!editZone) return;
    setZones(prev => prev.map(z => z.id === editZone.id ? editZone : z));
    setEditZone(null);
  };

  const handleAdd = () => {
    if (!newZone.name.trim()) return;
    setZones(prev => [...prev, {
      id: Date.now().toString(),
      name: newZone.name.trim(),
      country: newZone.country,
      unit: newZone.unit,
      status: 'Active',
      points: Number(newZone.points) || 0,
    }]);
    setNewZone({ name: '', country: 'India', unit: 'kilometer', points: '' });
    setShowAdd(false);
  };

  if (viewZonePage) {
    return <ViewZone zone={viewZonePage} onBack={() => setViewZonePage(null)} />;
  }

  if (editZonePage) {
    return <EditZone zone={editZonePage} onBack={() => setEditZonePage(null)} onSave={updated => {
      setZones(prev => prev.map(z => z.id === updated.id ? updated : z));
      setEditZonePage(null);
    }} />;
  }

  if (showAddZonePage) {
    return <AddZone onBack={() => setShowAddZonePage(false)} onSave={newZoneData => {
      setZones(prev => [...prev, newZoneData]);
    }} />;
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-rose-500 flex items-center justify-center">
            <MapPin size={22} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Zone Setup Restaurant</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage delivery zones for restaurants</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button className="flex items-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-sm font-semibold transition-colors">
            <Bike size={15} />
            Delivery Boy View
          </button>
          <button className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-colors">
            <Map size={15} />
            View Map
          </button>
          <button onClick={() => setShowAddZonePage(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors">
            <Plus size={15} />
            Add Zone
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-5 py-3">
        <div className="relative">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search zones by name or location..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Zone Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(zone => (
          <div key={zone.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-slate-800 text-base">{zone.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{zone.country}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => setViewZonePage(zone)} className="p-1.5 text-slate-500 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                  <Eye size={15} />
                </button>
                <button onClick={() => setEditZonePage({ ...zone })} className="p-1.5 text-slate-500 hover:text-emerald-500 hover:bg-emerald-50 rounded-lg transition-colors">
                  <Pencil size={15} />
                </button>
                <button onClick={() => setDeleteId(zone.id)} className="p-1.5 text-slate-500 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
            <div className="space-y-2 text-sm border-t border-slate-50 pt-3">
              <div className="flex justify-between">
                <span className="text-slate-500">Unit:</span>
                <span className="font-medium text-slate-700">{zone.unit}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${zone.status === 'Active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {zone.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Points:</span>
                <span className="font-semibold text-slate-800">{zone.points}</span>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-3 py-16 text-center text-slate-400 text-sm">No zones found</div>
        )}
      </div>

      {/* View Modal */}
      {viewZone && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900">Zone Details</h2>
              <button onClick={() => setViewZone(null)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X size={16} className="text-slate-500" /></button>
            </div>
            <div className="space-y-3 text-sm">
              {[['Zone Name', viewZone.name], ['Country', viewZone.country], ['Unit', viewZone.unit], ['Status', viewZone.status], ['Points', String(viewZone.points)]].map(([l, v]) => (
                <div key={l} className="flex justify-between py-2 border-b border-slate-50">
                  <span className="text-slate-500">{l}</span>
                  <span className="font-semibold text-slate-800">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editZone && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900">Edit Zone</h2>
              <button onClick={() => setEditZone(null)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X size={16} className="text-slate-500" /></button>
            </div>
            <div className="space-y-4">
              {[['Zone Name', 'name', 'text'], ['Country', 'country', 'text'], ['Points', 'points', 'number']].map(([label, key, type]) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">{label}</label>
                  <input type={type} value={(editZone as any)[key]} onChange={e => setEditZone({ ...editZone, [key]: type === 'number' ? Number(e.target.value) : e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20" />
                </div>
              ))}
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Status</label>
                <select value={editZone.status} onChange={e => setEditZone({ ...editZone, status: e.target.value as any })}
                  className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20">
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditZone(null)} className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50">Cancel</button>
              <button onClick={handleEdit} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">Save</button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900">Add New Zone</h2>
              <button onClick={() => setShowAdd(false)} className="p-1.5 hover:bg-slate-100 rounded-lg"><X size={16} className="text-slate-500" /></button>
            </div>
            <div className="space-y-4">
              {[['Zone Name', 'name', 'text'], ['Country', 'country', 'text'], ['Points', 'points', 'number']].map(([label, key, type]) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">{label}</label>
                  <input type={type} value={(newZone as any)[key]} onChange={e => setNewZone({ ...newZone, [key]: e.target.value })}
                    placeholder={label} className="w-full px-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowAdd(false)} className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50">Cancel</button>
              <button onClick={handleAdd} className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold">Add Zone</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-rose-100 flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} className="text-rose-500" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Delete Zone?</h3>
            <p className="text-sm text-slate-500 mb-6">This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl text-sm font-semibold hover:bg-slate-50">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-sm font-semibold">Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
