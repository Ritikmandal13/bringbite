import { useState } from 'react';
import { Search, Download, Settings, Star, Eye } from 'lucide-react';

const DeliverymanReviews = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const reviews = [
    {
      id: 1,
      orderId: 'ORD-1773672437984-87',
      deliverymanName: 'Ajay Deliver',
      deliveryBoyId: '695ec16d4aadc23e57ecbc7e',
      customerName: 'Sagar kher',
      reviewText: 'No review text',
      rating: 5,
      dateTime: '16 MAR 2026, 08:37 AM'
    },
    {
      id: 2,
      orderId: 'ORD-1773030810024-829',
      deliverymanName: 'Pradip',
      deliveryBoyId: '69aa6328e38e00b6a1a33f7b',
      customerName: 'Pk',
      reviewText: 'No review text',
      rating: 5,
      dateTime: '09 MAR 2026, 10:23 AM'
    },
    {
      id: 3,
      orderId: 'ORD-1772879062835-399',
      deliverymanName: 'Pradip',
      deliveryBoyId: '69aa6328e38e00b6a1a33f7b',
      customerName: 'Pk',
      reviewText: 'Good',
      rating: 5,
      dateTime: '07 MAR 2026, 05:54 PM'
    },
    {
      id: 4,
      orderId: 'ORD-1772781841169-138',
      deliverymanName: 'Ajay Deliver',
      deliveryBoyId: '695ec16d4aadc23e57ecbc7e',
      customerName: 'Sagar kher',
      reviewText: 'No review text',
      rating: 5,
      dateTime: '06 MAR 2026, 12:50 PM'
    },
    {
      id: 5,
      orderId: 'ORD-1772781582075-183',
      deliverymanName: 'Ajay Deliver',
      deliveryBoyId: '695ec16d4aadc23e57ecbc7e',
      customerName: 'Sagar kher',
      reviewText: 'No review text',
      rating: 5,
      dateTime: '06 MAR 2026, 12:46 PM'
    },
    {
      id: 6,
      orderId: 'ORD-1772775190026-682',
      deliverymanName: 'Pradip',
      deliveryBoyId: '69aa6328e38e00b6a1a33f7b',
      customerName: 'Sagar kher',
      reviewText: 'Good',
      rating: 5,
      dateTime: '06 MAR 2026, 11:00 AM'
    },
    {
      id: 7,
      orderId: 'ORD-1772774832859-518',
      deliverymanName: 'Pradip',
      deliveryBoyId: '69aa6328e38e00b6a1a33f7b',
      customerName: 'Sagar kher',
      reviewText: 'Good',
      rating: 5,
      dateTime: '06 MAR 2026, 10:53 AM'
    },
    {
      id: 8,
      orderId: 'ORD-1772193347664-869',
      deliverymanName: 'Ajay Deliver',
      deliveryBoyId: '695ec16d4aadc23e57ecbc7e',
      customerName: 'Swati Appzeto',
      reviewText: 'No review text',
      rating: 5,
      dateTime: '27 FEB 2026, 05:35 PM'
    },
    {
      id: 9,
      orderId: 'ORD-1772193375612-646',
      deliverymanName: 'Ajay Deliver',
      deliveryBoyId: '695ec16d4aadc23e57ecbc7e',
      customerName: 'Swati Appzeto',
      reviewText: 'No review text',
      rating: 5,
      dateTime: '27 FEB 2026, 05:36 PM'
    },
    {
      id: 10,
      orderId: 'ORD-1772107050307-153',
      deliverymanName: 'Ajay Deliver',
      deliveryBoyId: '695ec16d4aadc23e57ecbc7e',
      customerName: 'Swati Appzeto',
      reviewText: 'No review text',
      rating: 5,
      dateTime: '26 FEB 2026, 05:37 PM'
    },
    {
      id: 11,
      orderId: 'ORD-1771752392186-445',
      deliverymanName: 'IRFAAN',
      deliveryBoyId: '697b5af61aa7c28a2a0e9025',
      customerName: 'Irfan',
      reviewText: 'Good',
      rating: 5,
      dateTime: '22 FEB 2026, 03:06 PM'
    },
    {
      id: 12,
      orderId: 'ORD-1771474406499-913',
      deliverymanName: 'Sahin',
      deliveryBoyId: '698d4e3f803f160a0ef8d6efea',
      customerName: 'Sahin',
      reviewText: 'No review text',
      rating: 5,
      dateTime: '19 FEB 2026, 02:06 PM'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Star className="text-yellow-500" size={24} />
            Deliveryman Reviews
          </h1>
          <div className="mt-1 text-sm text-slate-600">
            <span className="font-medium">33</span> reviews
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            <Download size={16} />
            Export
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
                placeholder="Ex : search delivery man"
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
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Order ID</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Deliveryman</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Delivery Boy ID</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Customer</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Review</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Rating</th>
                  <th className="text-left py-3 px-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((review) => (
                  <tr key={review.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-4 px-4 text-sm text-slate-900">{review.id}</td>
                    <td className="py-4 px-4 text-sm text-slate-600">{review.orderId}</td>
                    <td className="py-4 px-4">
                      <span className="text-sm text-primary font-medium hover:underline cursor-pointer">
                        {review.deliverymanName}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">{review.deliveryBoyId}</td>
                    <td className="py-4 px-4">
                      <span className="text-sm text-primary font-medium hover:underline cursor-pointer">
                        {review.customerName}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">
                      <div className="flex items-center gap-2">
                        {review.reviewText}
                        {review.reviewText === 'Good' && (
                          <button className="text-slate-400 hover:text-slate-600">
                            <Eye size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-orange-500 fill-orange-500" />
                        <span className="text-sm font-medium text-slate-900">{review.rating}</span>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600">{review.dateTime}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliverymanReviews;
