import { useState } from 'react';
import { Search, Clock, ChevronDown } from 'lucide-react';

interface Complaint {
  id: string;
  title: string;
  orderId: string;
  customerName: string;
  restaurantName: string;
  complaintType: string;
  description: string;
  date: string;
  status: 'pending' | 'resolved' | 'rejected';
}

const MOCK: Complaint[] = [
  { 
    id: '1', 
    title: 'abcd',
    orderId: '#ORD-1769940516285-447',
    customerName: 'Ajay Panchal', 
    restaurantName: 'Sagar Restro',
    complaintType: 'Food Quality',
    description: 'This is issue',
    date: '1 Feb 2026, 6:52 pm', 
    status: 'pending' 
  },
  { 
    id: '2', 
    title: 'Late delivery complaint',
    orderId: '#ORD-1769940516286-448',
    customerName: 'Priya Sharma', 
    restaurantName: 'Spice Hub',
    complaintType: 'Delivery',
    description: 'Order delivered 30 minutes late',
    date: '2 Feb 2026, 3:15 pm', 
    status: 'resolved' 
  },
  { 
    id: '3', 
    title: 'Wrong item received',
    orderId: '#ORD-1769940516287-449',
    customerName: 'Rahul Kumar', 
    restaurantName: 'Burger King',
    complaintType: 'Wrong Order',
    description: 'Ordered veg burger but received non-veg',
    date: '3 Feb 2026, 8:30 pm', 
    status: 'pending' 
  },
  { 
    id: '4', 
    title: 'Cold food',
    orderId: '#ORD-1769940516288-450',
    customerName: 'Neha Gupta', 
    restaurantName: 'Biryani By Kilo',
    complaintType: 'Food Quality',
    description: 'Food was completely cold when delivered',
    date: '4 Feb 2026, 1:45 pm', 
    status: 'rejected' 
  },
];

const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-700',
  resolved: 'bg-emerald-100 text-emerald-700',
  rejected: 'bg-rose-100 text-rose-700',
};

export default function RestaurantComplaints() {
  const [items, setItems] = useState<Complaint[]>(MOCK);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [typeFilter, setTypeFilter] = useState('All Types');

  const filtered = items.filter(i => {
    const matchesSearch = i.restaurantName.toLowerCase().includes(search.toLowerCase()) ||
      i.customerName.toLowerCase().includes(search.toLowerCase()) ||
      i.orderId.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All Status' || i.status === statusFilter.toLowerCase();
    const matchesType = typeFilter === 'All Types' || i.complaintType === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Restaurant Complaints</h1>
        <p className="text-slate-500 mt-1">Manage and track customer complaints</p>
      </div>

      {/* Filters Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="relative flex-1 min-w-[280px]">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by order, customer, restaurant..." 
              value={search} 
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 placeholder:text-slate-400" 
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select 
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="appearance-none px-4 py-3 pr-10 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white cursor-pointer"
            >
              <option>All Status</option>
              <option>Pending</option>
              <option>Resolved</option>
              <option>Rejected</option>
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>

          {/* Type Filter */}
          <div className="relative">
            <select 
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value)}
              className="appearance-none px-4 py-3 pr-10 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white cursor-pointer"
            >
              <option>All Types</option>
              <option>Food Quality</option>
              <option>Delivery</option>
              <option>Wrong Order</option>
              <option>Other</option>
            </select>
            <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Complaints List */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center">
            <p className="text-slate-400">No complaints found</p>
          </div>
        ) : (
          filtered.map((item) => (
            <div key={item.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow">
              {/* Header with title and status */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Clock size={20} className="text-slate-400" />
                  <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${STATUS_STYLES[item.status as keyof typeof STATUS_STYLES]}`}>
                  {item.status}
                </span>
              </div>

              {/* Complaint details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">Order</p>
                  <p className="text-sm font-medium text-slate-900">{item.orderId}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">Customer</p>
                  <p className="text-sm font-medium text-slate-900">{item.customerName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">Restaurant</p>
                  <p className="text-sm font-medium text-slate-900">{item.restaurantName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wide">Type</p>
                  <p className="text-sm font-medium text-slate-900">{item.complaintType}</p>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-slate-600 mb-3">{item.description}</p>

              {/* Date */}
              <p className="text-xs text-slate-400">{item.date}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
