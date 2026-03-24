import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, MapPin, Phone, Navigation, AlertCircle, Package, 
  IndianRupee, Clock, User, Store, ShoppingBag, FileText,
  CheckCircle2, Loader
} from 'lucide-react';
import Button from '../../../shared/Button';
import { useState } from 'react';

interface OrderDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: any;
  onAccept?: (orderId: string) => void;
  onPickup?: (orderId: string) => void;
  onDeliver?: (orderId: string) => void;
  onReportIssue?: (orderId: string) => void;
  isLoading?: boolean;
}

const OrderDetailsModal = ({ 
  isOpen, 
  onClose, 
  order, 
  onAccept,
  onPickup,
  onDeliver,
  onReportIssue,
  isLoading 
}: OrderDetailsModalProps) => {
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [issueType, setIssueType] = useState('');
  const [issueDescription, setIssueDescription] = useState('');

  if (!order) return null;

  const handleCallCustomer = () => {
    window.location.href = `tel:${order.customerPhone}`;
  };

  const handleCallRestaurant = () => {
    if (order.restaurant?.phone) {
      window.location.href = `tel:${order.restaurant.phone}`;
    }
  };

  const handleNavigate = (type: 'restaurant' | 'customer') => {
    const address = type === 'restaurant' 
      ? order.restaurant?.address 
      : order.deliveryAddress;
    const query = encodeURIComponent(address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  const getStatusColor = (status: string) => {
    const colors: any = {
      PENDING: 'bg-amber-100 text-amber-700',
      CONFIRMED: 'bg-blue-100 text-blue-700',
      PREPARING: 'bg-purple-100 text-purple-700',
      READY: 'bg-emerald-100 text-emerald-700',
      OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-700',
      DELIVERED: 'bg-green-100 text-green-700',
      CANCELLED: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-slate-100 text-slate-700';
  };

  const getDeliveryStatusColor = (status: string) => {
    const colors: any = {
      UNASSIGNED: 'bg-slate-100 text-slate-700',
      ASSIGNED: 'bg-blue-100 text-blue-700',
      PICKED_UP: 'bg-orange-100 text-orange-700',
      DELIVERED: 'bg-green-100 text-green-700',
      FAILED: 'bg-red-100 text-red-700',
    };
    return colors[status] || 'bg-slate-100 text-slate-700';
  };

  const issueTypes = [
    'Restaurant not ready',
    'Customer not available',
    'Wrong address',
    'Customer cancelled',
    'Food spilled',
    'Vehicle breakdown',
    'Other'
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto relative">
              {/* Close Button */}
              <button
                onClick={onClose}
                className="sticky top-4 right-4 float-right w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors z-10"
              >
                <X size={20} />
              </button>

              <div className="p-6">
                {/* Header */}
                <div className="mb-6">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
                      <Package className="text-primary" size={24} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-slate-900">Order Details</h2>
                      <p className="text-slate-500 text-sm">#{order.orderNumber}</p>
                    </div>
                  </div>

                  {/* Status Badges */}
                  <div className="flex flex-wrap gap-2">
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${getDeliveryStatusColor(order.deliveryStatus)}`}>
                      {order.deliveryStatus}
                    </span>
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${
                      order.paymentMethod === 'CASH' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                    }`}>
                      {order.paymentMethod}
                    </span>
                  </div>
                </div>

                {/* Restaurant Details */}
                <div className="bg-slate-50 rounded-2xl p-4 mb-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                        <Store className="text-orange-600" size={20} />
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 uppercase font-bold">Pickup From</p>
                        <h3 className="font-bold text-slate-900">{order.restaurant?.businessName || 'Restaurant'}</h3>
                      </div>
                    </div>
                    <button
                      onClick={handleCallRestaurant}
                      className="w-10 h-10 bg-white rounded-xl flex items-center justify-center hover:bg-slate-100 transition-colors"
                    >
                      <Phone size={18} className="text-slate-600" />
                    </button>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-600">
                    <MapPin size={16} className="mt-0.5 shrink-0" />
                    <p>{order.restaurant?.address || 'Address not available'}</p>
                  </div>
                  <button
                    onClick={() => handleNavigate('restaurant')}
                    className="mt-3 w-full py-2 bg-white rounded-xl text-sm font-bold text-primary hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <Navigation size={16} />
                    Navigate to Restaurant
                  </button>
                </div>

                {/* Customer Details */}
                <div className="bg-emerald-50 rounded-2xl p-4 mb-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
                        <User className="text-emerald-600" size={20} />
                      </div>
                      <div>
                        <p className="text-xs text-emerald-600 uppercase font-bold">Deliver To</p>
                        <h3 className="font-bold text-slate-900">{order.customerName}</h3>
                      </div>
                    </div>
                    <button
                      onClick={handleCallCustomer}
                      className="w-10 h-10 bg-white rounded-xl flex items-center justify-center hover:bg-emerald-100 transition-colors"
                    >
                      <Phone size={18} className="text-emerald-600" />
                    </button>
                  </div>
                  <div className="flex items-start gap-2 text-sm text-slate-600 mb-2">
                    <MapPin size={16} className="mt-0.5 shrink-0" />
                    <p>{order.deliveryAddress}</p>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Phone size={16} />
                    <p>{order.customerPhone}</p>
                  </div>
                  <button
                    onClick={() => handleNavigate('customer')}
                    className="mt-3 w-full py-2 bg-white rounded-xl text-sm font-bold text-emerald-600 hover:bg-emerald-100 transition-colors flex items-center justify-center gap-2"
                  >
                    <Navigation size={16} />
                    Navigate to Customer
                  </button>
                </div>

                {/* Order Items */}
                {order.items && order.items.length > 0 && (
                  <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 mb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <ShoppingBag size={18} className="text-slate-600" />
                      <h3 className="font-bold text-slate-900">Order Items ({order.items.length})</h3>
                    </div>
                    <div className="space-y-2">
                      {order.items.map((item: any, index: number) => (
                        <div key={index} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                          <div className="flex items-center gap-2">
                            <span className="w-6 h-6 bg-slate-100 rounded-lg flex items-center justify-center text-xs font-bold">
                              {item.quantity}×
                            </span>
                            <span className="text-sm font-medium text-slate-900">{item.name}</span>
                          </div>
                          <span className="text-sm font-bold text-slate-900">₹{item.subtotal}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Payment Summary */}
                <div className="bg-slate-50 rounded-2xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <IndianRupee size={18} className="text-slate-600" />
                    <h3 className="font-bold text-slate-900">Payment Summary</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Subtotal</span>
                      <span className="font-medium">₹{order.subtotal}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Delivery Charge</span>
                      <span className="font-medium">₹{order.deliveryCharge}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Tax</span>
                      <span className="font-medium">₹{order.tax}</span>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount</span>
                        <span className="font-medium">-₹{order.discount}</span>
                      </div>
                    )}
                    <div className="pt-2 border-t-2 border-slate-200 flex justify-between">
                      <span className="font-bold text-slate-900">Total Amount</span>
                      <span className="font-bold text-lg text-slate-900">₹{order.totalAmount}</span>
                    </div>
                    <div className="pt-2 border-t border-slate-200 flex justify-between text-emerald-600">
                      <span className="font-bold">Your Earning</span>
                      <span className="font-bold">₹{order.deliveryEarningAmount}</span>
                    </div>
                  </div>
                </div>

                {/* Timeline */}
                <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Clock size={18} className="text-slate-600" />
                    <h3 className="font-bold text-slate-900">Timeline</h3>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center shrink-0">
                        <CheckCircle2 size={16} className="text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">Order Placed</p>
                        <p className="text-xs text-slate-500">
                          {new Date(order.createdAt).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                    {order.acceptedAt && (
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center shrink-0">
                          <CheckCircle2 size={16} className="text-emerald-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">Accepted by You</p>
                          <p className="text-xs text-slate-500">
                            {new Date(order.acceptedAt).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    )}
                    {order.pickedUpAt && (
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
                          <CheckCircle2 size={16} className="text-orange-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">Picked Up</p>
                          <p className="text-xs text-slate-500">
                            {new Date(order.pickedUpAt).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    )}
                    {order.deliveredAt && (
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                          <CheckCircle2 size={16} className="text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">Delivered</p>
                          <p className="text-xs text-slate-500">
                            {new Date(order.deliveredAt).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Issue Report Form */}
                {showIssueForm && (
                  <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4 mb-4">
                    <h3 className="font-bold text-red-900 mb-3">Report Issue</h3>
                    <select
                      value={issueType}
                      onChange={(e) => setIssueType(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border-2 border-red-200 mb-3 focus:border-red-500 focus:outline-none"
                    >
                      <option value="">Select issue type</option>
                      {issueTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                    <textarea
                      value={issueDescription}
                      onChange={(e) => setIssueDescription(e.target.value)}
                      placeholder="Describe the issue..."
                      className="w-full px-4 py-3 rounded-xl border-2 border-red-200 mb-3 focus:border-red-500 focus:outline-none resize-none"
                      rows={3}
                    />
                    <div className="flex gap-2">
                      <Button
                        variant="secondary"
                        onClick={() => setShowIssueForm(false)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Button
                        variant="primary"
                        onClick={() => {
                          if (onReportIssue && issueType) {
                            onReportIssue(order.id);
                            setShowIssueForm(false);
                          }
                        }}
                        disabled={!issueType}
                        className="flex-1 bg-red-600 hover:bg-red-700"
                      >
                        Submit Issue
                      </Button>
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="space-y-3">
                  {order.deliveryStatus === 'UNASSIGNED' && onAccept && (
                    <Button
                      variant="primary"
                      onClick={() => onAccept(order.id)}
                      disabled={isLoading}
                      className="w-full py-4 text-base font-bold"
                    >
                      {isLoading ? <Loader className="animate-spin" size={20} /> : 'Accept Order'}
                    </Button>
                  )}

                  {order.deliveryStatus === 'ASSIGNED' && onPickup && (
                    <Button
                      variant="primary"
                      onClick={() => onPickup(order.id)}
                      disabled={isLoading}
                      className="w-full py-4 text-base font-bold"
                    >
                      {isLoading ? <Loader className="animate-spin" size={20} /> : 'Confirm Pickup'}
                    </Button>
                  )}

                  {order.deliveryStatus === 'PICKED_UP' && onDeliver && (
                    <Button
                      variant="primary"
                      onClick={() => onDeliver(order.id)}
                      disabled={isLoading}
                      className="w-full py-4 text-base font-bold bg-emerald-600 hover:bg-emerald-700"
                    >
                      {isLoading ? <Loader className="animate-spin" size={20} /> : 'Complete Delivery'}
                    </Button>
                  )}

                  {!showIssueForm && onReportIssue && order.deliveryStatus !== 'DELIVERED' && (
                    <button
                      onClick={() => setShowIssueForm(true)}
                      className="w-full py-3 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center justify-center gap-2"
                    >
                      <AlertCircle size={18} />
                      Report Issue
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default OrderDetailsModal;
