import { useState } from 'react';
import { Search, FileDown, FileSpreadsheet, User, Eye, Trash2, Settings, X, MapPin, Phone, Mail, Calendar, FileText } from 'lucide-react';

const DeliverymanList = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDelivery, setSelectedDelivery] = useState<any>(null);

  const deliveryPartners = [
    {
      id: 1,
      name: 'Kalu ram',
      email: 'N/A',
      phone: '+91 9680252379',
      zone: 'Sanchore, Rajasthan, India',
      totalOrders: 0,
      activeStatus: 'Online',
      deliveryId: 'DEL00136',
      avatar: null,
      status: 'Approved',
      address: 'Sanchore',
      city: 'Sanchore',
      state: 'Rajasthan',
      vehicleBrand: '2025',
      vehicleModel: '2025',
      vehicleNumber: 'RJ46CA0925',
      vehicleType: 'Bike',
      aadharNumber: '123456789012',
      panNumber: 'DENPG5815K',
      drivingLicense: 'Available',
      signupMethod: 'Phone',
      phoneVerified: true,
      joinedDate: '20 Mar 2026'
    },
    {
      id: 2,
      name: 'Raushan',
      email: 'raushankumargupta701@gmail.com',
      phone: '+91 9123343823',
      zone: 'Muzaffarpur, Bihar, India',
      totalOrders: 0,
      activeStatus: 'Offline',
      deliveryId: 'DEL00137',
      avatar: null,
      status: 'Approved',
      address: 'Muzaffarpur',
      city: 'Muzaffarpur',
      state: 'Bihar',
      vehicleBrand: 'Hero',
      vehicleModel: 'Splendor',
      vehicleNumber: 'BR01AB1234',
      vehicleType: 'Bike',
      aadharNumber: '987654321098',
      panNumber: 'ABCDE1234F',
      drivingLicense: 'Available',
      signupMethod: 'Email',
      phoneVerified: true,
      joinedDate: '18 Mar 2026'
    },
    {
      id: 3,
      name: 'Ashik Yadav',
      email: 'ag808424@gmail.com',
      phone: '+91 9193213222',
      zone: 'Moradpur, Uttar Pradesh, India',
      totalOrders: 0,
      activeStatus: 'Online',
      deliveryId: 'DEL00138',
      avatar: null,
      status: 'Approved',
      address: 'Moradpur',
      city: 'Mainpuri',
      state: 'Uttar Pradesh',
      vehicleBrand: 'Bajaj',
      vehicleModel: 'Pulsar',
      vehicleNumber: 'UP84AV0846',
      vehicleType: 'Bike',
      aadharNumber: '460551640453',
      panNumber: 'FTYPA5900S',
      drivingLicense: 'Available',
      signupMethod: 'Phone',
      phoneVerified: true,
      joinedDate: '15 Mar 2026'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <User className="text-slate-600" size={24} />
            Deliveryman List
          </h1>
          <div className="mt-2 text-sm text-slate-600">
            Deliveryman <span className="ml-2 px-2 py-0.5 bg-slate-100 rounded text-slate-700 font-medium">13</span>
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

      <div className="bg-white rounded-lg shadow">
        <div className="p-6">
          <div className="mb-6">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search by name or restaurant..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none"
              />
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
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Total Orders</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Availability Status</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody>
                {deliveryPartners.map((partner) => (
                  <tr key={partner.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4 text-sm text-slate-900">{partner.id}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center">
                          <User size={18} className="text-slate-600" />
                        </div>
                        <span className="text-sm font-medium text-slate-900">{partner.name}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">
                      <div>{partner.email}</div>
                      <div className="text-slate-500">{partner.phone}</div>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">{partner.zone}</td>
                    <td className="py-4 px-4 text-sm font-medium text-slate-900">{partner.totalOrders}</td>
                    <td className="py-4 px-4">
                      <div className="text-sm text-slate-900">
                        Active Status: <span className="text-primary font-medium">{partner.activeStatus}</span>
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
                    <img src={selectedDelivery.avatar} alt={selectedDelivery.name} className="w-full h-full object-cover" />
                  ) : (
                    <User size={32} className="text-slate-600" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-slate-900 mb-1">{selectedDelivery.name}</h3>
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
                    <div className="text-xs text-slate-500">DELIVERY ID: <span className="text-slate-700 font-medium">{selectedDelivery.deliveryId}</span></div>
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
                <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-slate-500" />
                  Vehicle Details
                </h4>
                <div className="space-y-3">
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
                <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                  <FileText size={16} className="text-slate-500" />
                  Documents
                </h4>
                <div className="space-y-3">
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
                <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wide mb-1">Signup Method</div>
                  <div className="text-sm text-slate-900">{selectedDelivery.signupMethod}</div>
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

export default DeliverymanList;
