import { useState, useEffect } from 'react';
import { Search, Filter, FileDown, FileSpreadsheet, User, Eye, Check, X, MapPin, FileText, Phone, Mail, Calendar, Loader2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  fetchPendingPartners,
  fetchDeniedPartners,
  fetchFilterOptions,
  approvePartner,
  rejectPartner,
  clearError,
} from '../../store/slices/deliverySlice';

const NewJoinRequest = () => {
  const dispatch = useAppDispatch();
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDelivery, setSelectedDelivery] = useState<any>(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  
  // Filter states
  const [filters, setFilters] = useState({
    zone: 'all',
    jobType: 'all',
    vehicleType: 'all'
  });

  // Redux state
  const { pendingPartners, deniedPartners, filterOptions, loading, error } = useAppSelector((state) => state.delivery);

  // Fetch data on mount and tab change
  useEffect(() => {
    if (activeTab === 'pending') {
      dispatch(fetchPendingPartners({}));
      dispatch(fetchFilterOptions('PENDING'));
    } else {
      dispatch(fetchDeniedPartners({}));
      dispatch(fetchFilterOptions('REJECTED'));
    }
  }, [activeTab, dispatch]);

  // Clear error on unmount
  useEffect(() => {
    return () => {
      dispatch(clearError());
    };
  }, [dispatch]);

  const handleApplyFilters = () => {
    setShowFilterModal(false);
    
    // Fetch data with filters
    const filterParams = {
      zone: filters.zone,
      jobType: filters.jobType,
      vehicleType: filters.vehicleType
    };
    
    if (activeTab === 'pending') {
      dispatch(fetchPendingPartners(filterParams));
    } else {
      dispatch(fetchDeniedPartners(filterParams));
    }
  };

  const handleResetFilters = () => {
    setFilters({
      zone: 'all',
      jobType: 'all',
      vehicleType: 'all'
    });
    
    // Fetch data without filters
    if (activeTab === 'pending') {
      dispatch(fetchPendingPartners({}));
    } else {
      dispatch(fetchDeniedPartners({}));
    }
    
    setShowFilterModal(false);
  };

  const handleApprove = async (request: any) => {
    if (!window.confirm(`Approve ${request.fullName} as delivery partner?`)) return;

    try {
      await dispatch(approvePartner(request.id)).unwrap();
      alert(`${request.fullName} has been approved!`);
    } catch (err: any) {
      alert(`Failed to approve: ${err}`);
    }
  };

  const handleReject = async (request: any) => {
    if (!window.confirm(`Reject ${request.fullName}'s application?`)) return;

    const reason = prompt('Enter rejection reason (optional):');
    
    try {
      await dispatch(rejectPartner({ id: request.id, reason: reason || undefined })).unwrap();
      alert(`${request.fullName} has been rejected.`);
    } catch (err: any) {
      alert(`Failed to reject: ${err}`);
    }
  };

  const displayRequests = activeTab === 'pending' ? pendingPartners : deniedPartners;

  // Use filter options from Redux state
  const uniqueZones = filterOptions.zones;
  const uniqueJobTypes = filterOptions.jobTypes;
  const uniqueVehicleTypes = filterOptions.vehicleTypes;

  // Only apply search filter on frontend (backend handles zone, jobType, vehicleType)
  const filteredRequests = displayRequests.filter(request => {
    const matchesSearch = request.fullName?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <User className="text-primary" size={28} />
          New Joining Request
        </h1>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-slate-200">
          <div className="flex gap-4 px-6">
            <button
              onClick={() => setActiveTab('pending')}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'pending'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Pending Delivery Man
            </button>
            <button
              onClick={() => setActiveTab('denied')}
              className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                activeTab === 'denied'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Denied Deliveryman
            </button>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search by name"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              />
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowFilterModal(true)}
                className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                <Filter size={16} />
                Filter
              </button>
              <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <FileDown size={16} />
                PDF
              </button>
              <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                <FileSpreadsheet size={16} />
                Excel
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="animate-spin text-primary" size={32} />
              </div>
            ) : filteredRequests.length === 0 ? (
              <div className="text-center py-12 text-slate-500">
                No {activeTab} delivery partners found
              </div>
            ) : (
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200">
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">SI</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Name</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Contact</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Zone</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Job Type</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Vehicle Type</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Availability Status</th>
                    <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRequests.map((request, index) => (
                  <tr key={request.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4 text-sm text-slate-900">{index + 1}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                          <User size={16} className="text-slate-600" />
                        </div>
                        <span className="text-sm font-medium text-slate-900">{request.fullName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">
                      <div>{request.email}</div>
                      <div>{request.phone}</div>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">{request.zone}</td>
                    <td className="py-4 px-4 text-sm text-slate-600">{request.jobType}</td>
                    <td className="py-4 px-4 text-sm text-slate-600">{request.vehicleType}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        request.status === 'REJECTED' 
                          ? 'bg-red-100 text-red-700' 
                          : request.status === 'APPROVED'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {request.status}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-2">
                        <button 
                          onClick={() => setSelectedDelivery(request)}
                          className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors flex items-center justify-center"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        {activeTab === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleApprove(request)}
                              className="w-9 h-9 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors flex items-center justify-center"
                              title="Approve"
                            >
                              <Check size={18} />
                            </button>
                            <button 
                              onClick={() => handleReject(request)}
                              className="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center justify-center"
                              title="Reject"
                            >
                              <X size={18} />
                            </button>
                          </>
                        )}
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

      {/* Filter Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Filter size={20} />
                Filter Options
              </h2>
              <button
                onClick={() => setShowFilterModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Zone Filter */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Zone</label>
                <select
                  value={filters.zone}
                  onChange={(e) => setFilters({ ...filters, zone: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                >
                  <option value="all">All Zones</option>
                  {uniqueZones.map(zone => (
                    <option key={zone} value={zone}>{zone}</option>
                  ))}
                </select>
              </div>

              {/* Job Type Filter */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Job Type</label>
                <select
                  value={filters.jobType}
                  onChange={(e) => setFilters({ ...filters, jobType: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                >
                  <option value="all">All Job Types</option>
                  {uniqueJobTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* Vehicle Type Filter */}
              <div>
                <label className="block text-sm font-semibold text-slate-900 mb-2">Vehicle Type</label>
                <select
                  value={filters.vehicleType}
                  onChange={(e) => setFilters({ ...filters, vehicleType: e.target.value })}
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
                >
                  <option value="all">All Vehicle Types</option>
                  {uniqueVehicleTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={handleResetFilters}
                className="px-6 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Reset
              </button>
              <button
                onClick={handleApplyFilters}
                className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {selectedDelivery && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">Delivery Partner Details</h2>
              <button
                onClick={() => setSelectedDelivery(null)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Profile Section */}
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 rounded-full bg-slate-200 flex items-center justify-center overflow-hidden">
                  {selectedDelivery.avatar ? (
                    <img src={selectedDelivery.avatar} alt={selectedDelivery.name} className="w-full h-full object-cover" />
                  ) : (
                    <User size={32} className="text-slate-600" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold text-slate-900">{selectedDelivery.fullName}</h3>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                      selectedDelivery.status === 'REJECTED' 
                        ? 'bg-red-100 text-red-700' 
                        : selectedDelivery.status === 'APPROVED'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}>
                      {selectedDelivery.status}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Mail size={14} />
                      <span>{selectedDelivery.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone size={14} />
                      <span>{selectedDelivery.phone}</span>
                    </div>
                    <div className="text-xs text-slate-500 mt-2">
                      DELIVERY ID: {selectedDelivery.id}
                    </div>
                  </div>
                </div>
              </div>

              {/* Location Details */}
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <MapPin size={16} className="text-slate-600" />
                  Location Details
                </h4>
                <div className="bg-slate-50 rounded-lg p-4 space-y-2">
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Address Line 1</div>
                    <div className="text-sm text-slate-900">{selectedDelivery.address}</div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">City</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.city}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">State</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.state}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Vehicle Details */}
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-slate-600" />
                  Vehicle Details
                </h4>
                <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Brand</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.vehicleBrand}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Model</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.vehicleModel}</div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Vehicle Number</div>
                      <div className="text-sm text-slate-900">{selectedDelivery.vehicleNumber}</div>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Vehicle Type</div>
                    <div className="text-sm text-slate-900">{selectedDelivery.vehicleType}</div>
                  </div>
                </div>
              </div>

              {/* Documents */}
              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-slate-600" />
                  Documents
                </h4>
                <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Aadhar Card</div>
                      <div className="text-sm text-slate-900 mb-1">Number: {selectedDelivery.aadharNumber}</div>
                      <a href="#" className="text-xs text-primary hover:underline">View Document</a>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Pan Card</div>
                      <div className="text-sm text-slate-900 mb-1">Number: {selectedDelivery.panNumber}</div>
                      <a href="#" className="text-xs text-primary hover:underline">View Document</a>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Driving License</div>
                    <div className="text-sm text-slate-900 mb-1">Number: {selectedDelivery.drivingLicenseNumber}</div>
                    <a href="#" className="text-xs text-primary hover:underline">View Document</a>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Signup Method</div>
                  <div className="text-sm text-slate-900">{selectedDelivery.signupMethod}</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Phone Verified</div>
                  <div className="text-sm">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      selectedDelivery.phoneVerified 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {selectedDelivery.phoneVerified ? 'Verified' : 'Not Verified'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Job Type</div>
                  <div className="text-sm text-slate-900">{selectedDelivery.jobType}</div>
                </div>
                <div className="bg-slate-50 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 uppercase tracking-wide mb-1">
                    <Calendar size={14} />
                    Joined Date
                  </div>
                  <div className="text-sm text-slate-900">{new Date(selectedDelivery.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}</div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-4 flex justify-end gap-3">
              {activeTab === 'pending' && (
                <>
                  <button
                    onClick={() => {
                      handleApprove(selectedDelivery);
                      setSelectedDelivery(null);
                    }}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center gap-2"
                  >
                    <Check size={16} />
                    Approve
                  </button>
                  <button
                    onClick={() => {
                      handleReject(selectedDelivery);
                      setSelectedDelivery(null);
                    }}
                    className="px-6 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors flex items-center gap-2"
                  >
                    <X size={16} />
                    Reject
                  </button>
                </>
              )}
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

export default NewJoinRequest;
