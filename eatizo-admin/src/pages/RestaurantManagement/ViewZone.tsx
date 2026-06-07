import { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Store, Bike, Loader2 } from 'lucide-react';
import { useAppDispatch } from '../../store/hooks';
import { fetchZoneRestaurants, fetchZoneDeliveryPartners } from '../../store/slices/zoneSlice';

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
  _count?: {
    restaurant_zones: number;
    delivery_partner_zones: number;
  };
}

interface Props {
  zone: Zone;
  onBack: () => void;
}

export default function ViewZone({ zone, onBack }: Props) {
  const dispatch = useAppDispatch();
  const [activeTab, setActiveTab] = useState<'details' | 'restaurants' | 'partners'>('details');
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [deliveryPartners, setDeliveryPartners] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'restaurants') {
      loadRestaurants();
    } else if (activeTab === 'partners') {
      loadDeliveryPartners();
    }
  }, [activeTab]);

  const loadRestaurants = async () => {
    setLoading(true);
    try {
      const result = await dispatch(fetchZoneRestaurants({ id: zone.id })).unwrap();
      setRestaurants(result.restaurants || []);
    } catch (err) {
      console.error('Failed to load restaurants:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadDeliveryPartners = async () => {
    setLoading(true);
    try {
      const result = await dispatch(fetchZoneDeliveryPartners({ id: zone.id })).unwrap();
      setDeliveryPartners(result.deliveryPartners || []);
    } catch (err) {
      console.error('Failed to load delivery partners:', err);
    } finally {
      setLoading(false);
    }
  };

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

      {/* Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="border-b border-slate-200">
          <div className="flex gap-4 px-6">
            <button
              onClick={() => setActiveTab('details')}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'details'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Zone Details
            </button>
            <button
              onClick={() => setActiveTab('restaurants')}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'restaurants'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Restaurants ({zone._count?.restaurant_zones || 0})
            </button>
            <button
              onClick={() => setActiveTab('partners')}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'partners'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Delivery Partners ({zone._count?.delivery_partner_zones || 0})
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Zone Details */}
              <div className="lg:col-span-1">
                <h2 className="text-base font-semibold text-slate-800 mb-4">Zone Information</h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Name</p>
                    <p className="text-sm text-slate-800">{zone.name}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">City</p>
                    <p className="text-sm text-slate-800">{zone.city}</p>
                  </div>
                  {zone.state && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1">State</p>
                      <p className="text-sm text-slate-800">{zone.state}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Country</p>
                    <p className="text-sm text-slate-800">{zone.country}</p>
                  </div>
                  {zone.description && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1">Description</p>
                      <p className="text-sm text-slate-600">{zone.description}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Status</p>
                    <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold ${zone.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                      {zone.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Delivery Settings */}
              <div className="lg:col-span-1">
                <h2 className="text-base font-semibold text-slate-800 mb-4">Delivery Settings</h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Delivery Charge</p>
                    <p className="text-sm font-semibold text-slate-800">₹{zone.deliveryCharge}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Minimum Order Amount</p>
                    <p className="text-sm font-semibold text-slate-800">₹{zone.minOrderAmount}</p>
                  </div>
                  {zone.estimatedDeliveryTime && (
                    <div>
                      <p className="text-xs font-semibold text-slate-500 mb-1">Estimated Delivery Time</p>
                      <p className="text-sm text-slate-800">{zone.estimatedDeliveryTime} minutes</p>
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Distance Unit</p>
                    <p className="text-sm text-slate-800 capitalize">{zone.unit}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 mb-1">Priority</p>
                    <p className="text-sm text-slate-800">{zone.priority}</p>
                  </div>
                </div>
              </div>

              {/* Zone Map */}
              <div className="lg:col-span-1">
                <h2 className="text-base font-semibold text-slate-800 mb-4">Zone Map</h2>
                <div className="w-full h-64 bg-slate-100 rounded-xl flex items-center justify-center">
                  <div className="text-center">
                    <MapPin size={32} className="text-slate-300 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">Map view for {zone.name}</p>
                    <p className="text-xs text-slate-300 mt-1">Google Maps integration</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Restaurants Tab */}
          {activeTab === 'restaurants' && (
            <div>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="animate-spin text-primary" size={32} />
                </div>
              ) : restaurants.length === 0 ? (
                <div className="text-center py-12">
                  <Store size={48} className="text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">No restaurants assigned to this zone yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {restaurants.map((restaurant) => (
                    <div key={restaurant.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center">
                          <Store size={18} className="text-slate-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-800 text-sm truncate">{restaurant.businessName}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">{restaurant.ownerName}</p>
                          <p className="text-xs text-slate-400 mt-1">{restaurant.phone}</p>
                          <span className={`inline-block mt-2 px-2 py-0.5 rounded-full text-xs font-semibold ${
                            restaurant.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                          }`}>
                            {restaurant.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Delivery Partners Tab */}
          {activeTab === 'partners' && (
            <div>
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="animate-spin text-primary" size={32} />
                </div>
              ) : deliveryPartners.length === 0 ? (
                <div className="text-center py-12">
                  <Bike size={48} className="text-slate-300 mx-auto mb-3" />
                  <p className="text-slate-500">No delivery partners assigned to this zone yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {deliveryPartners.map((partner) => (
                    <div key={partner.id} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-slate-200 flex items-center justify-center">
                          <Bike size={18} className="text-slate-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-800 text-sm truncate">{partner.fullName}</h3>
                          <p className="text-xs text-slate-400 mt-0.5">{partner.phone}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-slate-500">{partner.vehicleType}</span>
                            <span className="text-xs text-slate-300">•</span>
                            <span className="text-xs text-slate-500">{partner.totalDeliveries} deliveries</span>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                              partner.isAvailable ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {partner.isAvailable ? 'Available' : 'Busy'}
                            </span>
                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                              partner.status === 'APPROVED' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-500'
                            }`}>
                              {partner.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
