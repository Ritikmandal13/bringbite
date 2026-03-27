import { useState } from 'react';
import { Search, Filter, FileDown, FileSpreadsheet, User, Eye, Check, X, MapPin, FileText, Phone, Mail, Calendar } from 'lucide-react';

const NewJoinRequest = () => {
  const [activeTab, setActiveTab] = useState('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDelivery, setSelectedDelivery] = useState<any>(null);

  const pendingRequests = [
    {
      id: 1,
      name: 'Ashik Yadav',
      email: 'ag808424@gmail.com',
      phone: '+91 9193213222',
      zone: 'Moradpur, Uttar Pradesh, India',
      jobType: 'Freelance',
      vehicleType: 'Bike',
      status: 'Pendin',
      deliveryId: 'DEL000149',
      avatar: null,
      address: 'Shahpur Bairapur Mainpuri',
      city: 'Mainpuri',
      state: 'Uttar Pradesh',
      vehicleBrand: 'Hf deluxe',
      vehicleModel: 'Hf deluxe',
      vehicleNumber: 'UP84AV0846',
      aadharNumber: '460551640453',
      panNumber: 'FTYPA5900S',
      drivingLicense: 'Available',
      signupMethod: 'Phone',
      phoneVerified: true,
      joinedDate: '26 Mar 2026'
    },
    {
      id: 2,
      name: 'Delivery Partner',
      email: 'N/A',
      phone: '+91 9876543210',
      zone: 'All over the World',
      jobType: 'Freelance',
      vehicleType: 'N/A',
      status: 'Pendin',
      deliveryId: 'DEL000150',
      avatar: null,
      address: 'N/A',
      city: 'N/A',
      state: 'N/A',
      vehicleBrand: 'N/A',
      vehicleModel: 'N/A',
      vehicleNumber: 'N/A',
      aadharNumber: 'N/A',
      panNumber: 'N/A',
      drivingLicense: 'N/A',
      signupMethod: 'Phone',
      phoneVerified: false,
      joinedDate: '25 Mar 2026'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <User className="text-primary" size={28} />
          New Joining Request
        </h1>
      </div>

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
              <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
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
                {pendingRequests.map((request) => (
                  <tr key={request.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4 text-sm text-slate-900">{request.id}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                          <User size={16} className="text-slate-600" />
                        </div>
                        <span className="text-sm font-medium text-slate-900">{request.name}</span>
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
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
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
                        <button 
                          className="w-9 h-9 rounded-lg bg-green-50 text-green-600 hover:bg-green-100 transition-colors flex items-center justify-center"
                          title="Approve"
                        >
                          <Check size={18} />
                        </button>
                        <button 
                          className="w-9 h-9 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors flex items-center justify-center"
                          title="Reject"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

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
                    <h3 className="text-lg font-bold text-slate-900">{selectedDelivery.name}</h3>
                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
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
                      DELIVERY ID: {selectedDelivery.deliveryId}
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

              <div className="bg-slate-50 rounded-lg p-4">
                <div className="flex items-center gap-2 text-xs text-slate-500 uppercase tracking-wide mb-1">
                  <Calendar size={14} />
                  Joined Date
                </div>
                <div className="text-sm text-slate-900">{selectedDelivery.joinedDate}</div>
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

export default NewJoinRequest;
