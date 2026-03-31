import { useState } from 'react';
import { Search, Filter, Eye, Check, X, Utensils, XIcon, User, Phone, Mail, MapPin, Clock, FileText, CreditCard, Calendar } from 'lucide-react';

interface JoinRequest {
  id: string;
  restaurantName: string;
  restaurantImage: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  zone: string;
  businessModel: string;
  status: 'pending' | 'rejected';
  address: string;
  cuisines: string[];
  deliveryTime: string;
  openDays: string[];
  accountNumber: string;
  ifscCode: string;
  accountHolderName: string;
  accountType: string;
  gstRegistered: string;
  fssaiNumber: string;
  fssaiExpiry: string;
  panNumber: string;
  registrationDate: string;
  restaurantId: string;
  phoneVerified: string;
  onboardingSteps: string;
}

const MOCK_REQUESTS: JoinRequest[] = [
  {
    id: '1',
    restaurantName: 'KUNU FOOD SHOP',
    restaurantImage: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=80&h=80&fit=crop',
    ownerName: 'Kunu dehuri',
    ownerPhone: '+919692616546',
    ownerEmail: 'kunudehuri4@gmail.com',
    zone: 'Bidyaharaour basta',
    businessModel: 'Commission Base',
    status: 'pending',
    address: '21, 12, Bidyaharaour basta, Balasore Odisha, Bidyaharaour basta, Balasore Odisha',
    cuisines: ['Chinese', 'South Indian', 'North Indian'],
    deliveryTime: '09:00 - 21:00',
    openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sun', 'Sat'],
    accountNumber: '33996921183',
    ifscCode: 'SBIN0013583',
    accountHolderName: 'KUNU DEHURI',
    accountType: 'Savings',
    gstRegistered: 'No',
    fssaiNumber: '22026011000173',
    fssaiExpiry: '28 October 2030',
    panNumber: 'INHPD5838M',
    registrationDate: '27 March 2026 at 03:25 pm',
    restaurantId: 'REST-1774605315669-3350',
    phoneVerified: 'Yes',
    onboardingSteps: '4 / 4',
  },
  {
    id: '2',
    restaurantName: 'NUmber',
    restaurantImage: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=80&h=80&fit=crop',
    ownerName: 'Arjun',
    ownerPhone: '917498537342',
    ownerEmail: 'arjun@gmail.com',
    zone: 'nirmal',
    businessModel: 'Commission Base',
    status: 'pending',
    address: 'Nirmal, Hyderabad',
    cuisines: ['North Indian', 'Biryani'],
    deliveryTime: '10:00 - 22:00',
    openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    accountNumber: '9876543210',
    ifscCode: 'HDFC0001234',
    accountHolderName: 'ARJUN KUMAR',
    accountType: 'Current',
    gstRegistered: 'Yes',
    fssaiNumber: '22026011000174',
    fssaiExpiry: '15 December 2028',
    panNumber: 'ABCDE1234F',
    registrationDate: '28 March 2026 at 10:15 am',
    restaurantId: 'REST-1774605315670-3351',
    phoneVerified: 'Yes',
    onboardingSteps: '4 / 4',
  },
  {
    id: '3',
    restaurantName: 'Oi',
    restaurantImage: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=80&h=80&fit=crop',
    ownerName: 'Ooo',
    ownerPhone: '+919585509573',
    ownerEmail: 'ooo@gmail.com',
    zone: 'Hdh',
    businessModel: 'Commission Base',
    status: 'pending',
    address: 'Hdh, Mumbai',
    cuisines: ['Italian', 'Pizza'],
    deliveryTime: '11:00 - 23:00',
    openDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    accountNumber: '1122334455',
    ifscCode: 'ICIC0005678',
    accountHolderName: 'OOO RESTAURANT',
    accountType: 'Current',
    gstRegistered: 'Yes',
    fssaiNumber: '22026011000175',
    fssaiExpiry: '20 June 2029',
    panNumber: 'FGHIJ5678K',
    registrationDate: '29 March 2026 at 02:30 pm',
    restaurantId: 'REST-1774605315671-3352',
    phoneVerified: 'Yes',
    onboardingSteps: '3 / 4',
  },
];

export default function NewJoinRequests() {
  const [activeTab, setActiveTab] = useState<'pending' | 'rejected'>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [requests, setRequests] = useState<JoinRequest[]>(MOCK_REQUESTS);
  const [selectedRequest, setSelectedRequest] = useState<JoinRequest | null>(null);

  const filteredRequests = requests.filter(
    (req) =>
      req.status === activeTab &&
      (req.restaurantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.ownerName.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleApprove = (id: string) => {
    setRequests((prev) => prev.filter((req) => req.id !== id));
  };

  const handleReject = (id: string) => {
    setRequests((prev) =>
      prev.map((req) => (req.id === id ? { ...req, status: 'rejected' } : req))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center">
            <Utensils size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">New Restaurant Join Request</h1>
        </div>

        {/* Tabs */}
        <div className="flex gap-6 border-b border-slate-200">
          <button
            onClick={() => setActiveTab('pending')}
            className={`pb-3 text-sm font-medium transition-colors relative ${
              activeTab === 'pending'
                ? 'text-blue-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Pending Requests
            {activeTab === 'pending' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('rejected')}
            className={`pb-3 text-sm font-medium transition-colors relative ${
              activeTab === 'rejected'
                ? 'text-blue-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Rejected Request
            {activeTab === 'rejected' && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600" />
            )}
          </button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Ex: Search by restaurant name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-400 bg-white"
          />
        </div>
        <button className="flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors bg-white">
          <Filter size={18} />
          Filter
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  SL
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Restaurant Info
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Owner Info
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Zone
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Business Model
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Status
                </th>
                <th className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wide">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-16 text-center text-slate-400">
                    No {activeTab} requests found
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req, idx) => (
                  <tr key={req.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 text-slate-600 font-medium">{idx + 1}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={req.restaurantImage}
                          alt={req.restaurantName}
                          className="w-10 h-10 rounded-full object-cover border border-slate-200"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/40';
                          }}
                        />
                        <span className="font-semibold text-slate-900 uppercase">
                          {req.restaurantName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="space-y-0.5">
                        <p className="font-medium text-slate-900">{req.ownerName}</p>
                        <p className="text-xs text-slate-500">{req.ownerPhone}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{req.zone}</td>
                    <td className="px-6 py-4 text-slate-600">{req.businessModel}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${
                          req.status === 'pending'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {req.status === 'pending' ? 'Pending' : 'Rejected'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => setSelectedRequest(req)}
                          className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 text-blue-600 hover:bg-blue-50 transition-colors"
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        {req.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleApprove(req.id)}
                              className="w-8 h-8 flex items-center justify-center rounded-lg border border-green-200 text-green-600 hover:bg-green-50 transition-colors"
                              title="Approve"
                            >
                              <Check size={16} />
                            </button>
                            <button
                              onClick={() => handleReject(req.id)}
                              className="w-8 h-8 flex items-center justify-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                              title="Reject"
                            >
                              <X size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-xl font-bold text-slate-900">
                Restaurant Details - {selectedRequest.restaurantName}
              </h2>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <XIcon size={20} className="text-slate-500" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Restaurant Header Info */}
              <div className="flex items-start gap-4 pb-6 border-b border-slate-200">
                <img
                  src={selectedRequest.restaurantImage}
                  alt={selectedRequest.restaurantName}
                  className="w-20 h-20 rounded-xl object-cover border border-slate-200"
                />
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-900 uppercase">
                    {selectedRequest.restaurantName}
                  </h3>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-sm text-slate-500">0</span>
                    <span className="text-sm text-slate-500 flex items-center gap-1">
                      <FileText size={14} /> {selectedRequest.restaurantId}
                    </span>
                    <span className="inline-flex px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700">
                      Pending Approval
                    </span>
                  </div>
                </div>
              </div>

              {/* Owner & Location Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Owner Information */}
                <div>
                  <h4 className="text-lg font-semibold text-slate-900 mb-4">Owner Information</h4>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <User size={18} className="text-slate-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-500">Owner Name</p>
                        <p className="text-sm font-medium text-slate-900">{selectedRequest.ownerName}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone size={18} className="text-slate-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-500">Phone</p>
                        <p className="text-sm font-medium text-slate-900">{selectedRequest.ownerPhone}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail size={18} className="text-slate-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-500">Email</p>
                        <p className="text-sm font-medium text-slate-900">{selectedRequest.ownerEmail}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Location & Contact */}
                <div>
                  <h4 className="text-lg font-semibold text-slate-900 mb-4">Location & Contact</h4>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <MapPin size={18} className="text-slate-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-500">Address</p>
                        <p className="text-sm font-medium text-slate-900">{selectedRequest.address}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Phone size={18} className="text-slate-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-500">Primary Contact</p>
                        <p className="text-sm font-medium text-slate-900">{selectedRequest.ownerPhone}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Cuisine & Timings */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h4 className="text-lg font-semibold text-slate-900 mb-4">Cuisine & Details</h4>
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs text-slate-500 mb-2">Cuisines</p>
                      <div className="flex flex-wrap gap-2">
                        {selectedRequest.cuisines.map((cuisine) => (
                          <span
                            key={cuisine}
                            className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700"
                          >
                            {cuisine}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-lg font-semibold text-slate-900 mb-4">Timings & Status</h4>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Clock size={18} className="text-slate-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-slate-500">Delivery Timings</p>
                        <p className="text-sm font-medium text-slate-900">{selectedRequest.deliveryTime}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500 mb-2">Open Days</p>
                      <div className="flex flex-wrap gap-1">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => (
                          <span
                            key={day}
                            className={`px-2 py-1 text-xs font-medium rounded ${
                              selectedRequest.openDays.includes(day)
                                ? 'bg-slate-200 text-slate-700'
                                : 'bg-slate-100 text-slate-400'
                            }`}
                          >
                            {day}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Registration Documents */}
              <div className="border-t border-slate-200 pt-6">
                <h4 className="text-lg font-semibold text-slate-900 mb-4">Registration Documents</h4>
                
                {/* PAN Details */}
                <div className="bg-slate-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText size={18} className="text-slate-600" />
                    <h5 className="font-semibold text-slate-900">PAN Details</h5>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">PAN Number</p>
                      <p className="text-sm font-medium text-slate-900">{selectedRequest.panNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Name on PAN</p>
                      <p className="text-sm font-medium text-slate-900">{selectedRequest.ownerName.toUpperCase()}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-xs text-slate-500 mb-1">PAN Document</p>
                    <button className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                      <FileText size={14} /> View PAN Document
                    </button>
                  </div>
                </div>

                {/* GST Details */}
                <div className="bg-slate-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText size={18} className="text-slate-600" />
                    <h5 className="font-semibold text-slate-900">GST Details</h5>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">GST Registered</p>
                    <p className="text-sm font-medium text-slate-900">{selectedRequest.gstRegistered}</p>
                  </div>
                </div>

                {/* FSSAI Details */}
                <div className="bg-slate-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <FileText size={18} className="text-slate-600" />
                    <h5 className="font-semibold text-slate-900">FSSAI Details</h5>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">FSSAI Registration Number</p>
                      <p className="text-sm font-medium text-slate-900">{selectedRequest.fssaiNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">FSSAI Expiry Date</p>
                      <p className="text-sm font-medium text-slate-900">{selectedRequest.fssaiExpiry}</p>
                    </div>
                  </div>
                  <div className="mt-3">
                    <p className="text-xs text-slate-500 mb-1">FSSAI Document</p>
                    <button className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700">
                      <FileText size={14} /> View FSSAI Document
                    </button>
                  </div>
                </div>
              </div>

              {/* Bank Details */}
              <div className="border-t border-slate-200 pt-6">
                <h4 className="text-lg font-semibold text-slate-900 mb-4">Bank Details</h4>
                <div className="bg-slate-50 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CreditCard size={18} className="text-slate-600" />
                    <h5 className="font-semibold text-slate-900">Bank Details</h5>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-slate-500">Account Number</p>
                      <p className="text-sm font-medium text-slate-900">{selectedRequest.accountNumber}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">IFSC Code</p>
                      <p className="text-sm font-medium text-slate-900">{selectedRequest.ifscCode}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Account Holder Name</p>
                      <p className="text-sm font-medium text-slate-900">{selectedRequest.accountHolderName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Account Type</p>
                      <p className="text-sm font-medium text-slate-900">{selectedRequest.accountType}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Menu Images */}
              <div className="border-t border-slate-200 pt-6">
                <h4 className="text-lg font-semibold text-slate-900 mb-4">Menu Images</h4>
                <div className="flex gap-4 overflow-x-auto pb-2">
                  <img
                    src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=300&h=200&fit=crop"
                    alt="Menu"
                    className="w-48 h-32 rounded-xl object-cover border border-slate-200 flex-shrink-0"
                  />
                </div>
              </div>

              {/* Registration Information */}
              <div className="border-t border-slate-200 pt-6">
                <h4 className="text-lg font-semibold text-slate-900 mb-4">Registration Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <Calendar size={18} className="text-slate-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-slate-500">Registration Date & Time</p>
                      <p className="text-sm font-medium text-slate-900">{selectedRequest.registrationDate}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Restaurant ID</p>
                    <p className="text-sm font-medium text-slate-900">{selectedRequest.restaurantId}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Business Model</p>
                    <p className="text-sm font-medium text-slate-900">{selectedRequest.businessModel}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Phone Verified</p>
                    <p className="text-sm font-medium text-slate-900">{selectedRequest.phoneVerified}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Signup Method</p>
                    <p className="text-sm font-medium text-slate-900">Phone</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Onboarding Steps Completed</p>
                    <p className="text-sm font-medium text-slate-900">{selectedRequest.onboardingSteps}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50">
              <button
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Close
              </button>
              {selectedRequest.status === 'pending' && (
                <>
                  <button
                    onClick={() => { handleReject(selectedRequest.id); setSelectedRequest(null); }}
                    className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
                  >
                    Reject
                  </button>
                  <button
                    onClick={() => { handleApprove(selectedRequest.id); setSelectedRequest(null); }}
                    className="px-4 py-2 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-lg transition-colors"
                  >
                    Approve
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
