import { useState, useEffect } from 'react';
import { Search, MapPin, Eye, Pencil, Trash2, X, Plus, Map, Bike, Loader2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchZones, createZone, updateZone, deleteZone, clearError } from '../../store/slices/zoneSlice';
import ViewZone from './ViewZone';
import EditZone from './EditZone';
import AddZone from './AddZone';

export default function ZoneSetup() {
  const dispatch = useAppDispatch();
  const { zones, loading, error } = useAppSelector((state) => state.zones);
  
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [viewZonePage, setViewZonePage] = useState<any | null>(null);
  const [editZonePage, setEditZonePage] = useState<any | null>(null);
  const [showAddZonePage, setShowAddZonePage] = useState(false);

  // Fetch zones on mount
  useEffect(() => {
    dispatch(fetchZones({}));
  }, [dispatch]);

  // Clear error on unmount
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // Filter zones by search
  const filtered = zones.filter(z =>
    z.name.toLowerCase().includes(search.toLowerCase()) ||
    z.city?.toLowerCase().includes(search.toLowerCase()) ||
    z.state?.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    try {
      await dispatch(deleteZone(id)).unwrap();
      alert('Zone deleted successfully');
      setDeleteId(null);
    } catch (err: any) {
      alert(`Failed to delete zone: ${err}`);
      setDeleteId(null);
    }
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    if (value.length > 2 || value.length === 0) {
      dispatch(fetchZones({ search: value }));
    }
  };

  if (viewZonePage) {
    return <ViewZone zone={viewZonePage} onBack={() => setViewZonePage(null)} />;
  }

  if (editZonePage) {
    return <EditZone zone={editZonePage} onBack={() => setEditZonePage(null)} onSave={async (updated) => {
      try {
        await dispatch(updateZone({ id: updated.id, data: updated })).unwrap();
        alert('Zone updated successfully');
        setEditZonePage(null);
      } catch (err: any) {
        alert(`Failed to update zone: ${err}`);
      }
    }} />;
  }

  if (showAddZonePage) {
    return <AddZone onBack={() => setShowAddZonePage(false)} onSave={async (newZoneData) => {
      try {
        await dispatch(createZone(newZoneData)).unwrap();
        alert('Zone created successfully');
        setShowAddZonePage(false);
      } catch (err: any) {
        alert(`Failed to create zone: ${err}`);
      }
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

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Search */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-5 py-3">
        <div className="relative">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search zones by name or location..."
            value={search}
            onChange={e => handleSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-slate-400"
          />
        </div>
      </div>

      {/* Zone Cards Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(zone => (
            <div key={zone.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-slate-800 text-base">{zone.name}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">{zone.city}, {zone.state || zone.country}</p>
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
                  <span className="text-slate-500">Delivery Charge:</span>
                  <span className="font-medium text-slate-700">₹{zone.deliveryCharge}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Min Order:</span>
                  <span className="font-medium text-slate-700">₹{zone.minOrderAmount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status:</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${zone.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {zone.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Restaurants:</span>
                  <span className="font-semibold text-slate-800">{zone._count?.restaurant_zones || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Delivery Partners:</span>
                  <span className="font-semibold text-slate-800">{zone._count?.delivery_partner_zones || 0}</span>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && !loading && (
            <div className="col-span-3 py-16 text-center text-slate-400 text-sm">
              {search ? 'No zones found matching your search' : 'No zones created yet. Click "Add Zone" to create one.'}
            </div>
          )}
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
            <p className="text-sm text-slate-500 mb-6">This action cannot be undone. Make sure no restaurants or delivery partners are assigned to this zone.</p>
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
