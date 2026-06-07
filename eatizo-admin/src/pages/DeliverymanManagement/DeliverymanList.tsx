import { useEffect, useState } from 'react';
import { Search, FileDown, FileSpreadsheet, User, Eye, Trash2, Settings, X, MapPin, Phone, Mail, Calendar, FileText, Loader2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchApprovedPartners,
  deletePartner,
  clearError,
} from '../../store/slices/deliverySlice';

const DeliverymanList = () => {
  const dispatch = useAppDispatch();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDelivery, setSelectedDelivery] = useState<any>(null);

  // Redux state
  const { approvedPartners, loading, error } = useAppSelector((state) => state.delivery);

  // Fetch approved delivery partners on component mount
  useEffect(() => {
    dispatch(fetchApprovedPartners({}));
  }, [dispatch]);

  // Clear slice errors on unmount
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  // Handle active partner deletion
  const handleDelete = async (partner: any) => {
    if (!window.confirm(`Are you sure you want to delete delivery partner ${partner.fullName}?`)) {
      return;
    }
    try {
      await dispatch(deletePartner(partner.id)).unwrap();
      alert(`${partner.fullName} has been deleted successfully!`);
    } catch (err: any) {
      alert(`Failed to delete partner: ${err}`);
    }
  };

  // Filter approved partners based on the search query
  const filteredPartners = approvedPartners.filter(partner => {
    const query = searchQuery.toLowerCase();
    const matchesName = partner.fullName?.toLowerCase().includes(query);
    const matchesEmail = partner.email?.toLowerCase().includes(query);
    const matchesPhone = partner.phone?.toLowerCase().includes(query);
    const matchesZone = partner.zone?.toLowerCase().includes(query);
    return matchesName || matchesEmail || matchesPhone || matchesZone;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <User className="text-slate-600" size={24} />
            Deliveryman List
          </h1>
          <div className="mt-2 text-sm text-slate-600">
            Deliveryman <span className="ml-2 px-2 py-0.5 bg-slate-100 rounded text-slate-700 font-medium">{approvedPartners.length}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            <FileDown size={16} />
            PDF
          </button>
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            <FileSpreadsheet size={16} />
            Excel
          </button>
          <button className="p-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors">
            <Settings size={18} />
          </button>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search by name, email, phone or zone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="animate-spin text-primary" size={32} />
              </div>
            ) : filteredPartners.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                No approved delivery partners found
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">SI</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Name</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Contact</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Zone</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Total Orders</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Availability Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPartners.map((partner, index) => (
                    <tr key={partner.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-4 text-sm text-slate-900">{index + 1}</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
                            {partner.avatar ? (
                              <img src={partner.avatar} alt={partner.fullName} className="w-full h-full object-cover" />
                            ) : (
                              <User size={18} className="text-slate-600" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-slate-900">{partner.fullName}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm text-slate-600">
                        <div>{partner.email}</div>
                        <div className="text-slate-500">{partner.phone}</div>
                      </td>
                      <td className="py-4 px-4 text-sm text-slate-600">{partner.zone || 'N/A'}</td>
                      <td className="py-4 px-4 text-sm font-medium text-slate-900">{partner.totalDeliveries}</td>
                      <td className="py-4 px-4">
                        <div className="text-sm text-slate-900">
                          Active Status: <span className="text-primary font-medium">{partner.isAvailable ? 'Online' : 'Offline'}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setSelectedDelivery(partner)}
                            className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors flex items-center justify-center"
                            title="View Details"
                          >
                            <Eye size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(partner)}
                            className="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center justify-center"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* View Details Modal */}
      {selectedDelivery && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">Delivery Partner Details</h2>
              <button
                onClick={() => setSelectedDelivery(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Profile Section */}
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
                  {selectedDelivery.avatar ? (
                    <img src={selectedDelivery.avatar} alt={selectedDelivery.fullName} className="w-full h-full object-cover" />
                  ) : (
                    <User size={32} className="text-slate-600" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{selectedDelivery.fullName}</h3>
                  <div className="space-y-1 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Mail size={14} className="text-slate-400" />
                      <span>{selectedDelivery.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={14} className="text-slate-400" />
                      <span>{selectedDelivery.phone}</span>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="text-xs text-slate-500">DELIVERY ID: <span className="text-slate-700 font-medium">{selectedDelivery.id.slice(0, 8).toUpperCase()}</span></div>
                    <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-700">
                      STATUS: {selectedDelivery.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Location Details */}
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                  <MapPin size={16} className="text-slate-500" />
                  Location Details
                </h4>
                <div className="space-y-3">
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Address Line 1</div>
                    <div className="text-sm text-slate-900">{selectedDelivery.address || 'N/A'}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">City</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.city || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">State</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.state || 'N/A'}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Vehicle Details */}
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-slate-500" />
                  Vehicle Details
                </h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Brand</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.vehicleBrand || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Model</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.vehicleModel || 'N/A'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Vehicle Number</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.vehicleNumber || 'N/A'}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Vehicle Type</div>
                    <div className="text-sm text-slate-900">{selectedDelivery.vehicleType || 'N/A'}</div>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-slate-500" />
                  Documents
                </h4>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Aadhar Card</div>
                      <div className="text-sm text-slate-900 mb-1">Number: {selectedDelivery.aadharNumber || 'N/A'}</div>
                      <a href="#" className="text-xs text-primary hover:underline">View Document</a>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Pan Card</div>
                      <div className="text-sm text-slate-900 mb-1">Number: {selectedDelivery.panNumber || 'N/A'}</div>
                      <a href="#" className="text-xs text-primary hover:underline">View Document</a>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Driving License</div>
                    <div className="text-sm text-slate-900 mb-1">Number: {selectedDelivery.drivingLicenseNumber || 'Available'}</div>
                    <a href="#" className="text-xs text-primary hover:underline">View Document</a>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Signup Method</div>
                  <div className="text-sm text-slate-900">{selectedDelivery.signupMethod || 'Email'}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Phone Verified</div>
                  <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                    selectedDelivery.phoneVerified 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {selectedDelivery.phoneVerified ? 'Verified' : 'Not Verified'}
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500 uppercase tracking-wide mb-1">
                  <Calendar size={14} />
                  Joined Date
                </div>
                <div className="text-sm text-slate-900">
                  {selectedDelivery.createdAt ? new Date(selectedDelivery.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-4 flex justify-end">
              <button
                onClick={() => setSelectedDelivery(null)}
                className="px-6 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliverymanList;
