import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/component/Navbar';
import Footer from '../../components/layout/component/Footer';
import { Leaf, Clock, MapPin, Star, Calendar, CheckCircle2, Info, ChevronLeft, CalendarDays, ChefHat } from 'lucide-react';
import api from '../../services/api';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  mealType: 'LUNCH' | 'DINNER' | 'BOTH' | null;
  planType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | null;
  veg: boolean;
}

interface DayMenu {
  dayOfWeek: number;
  lunch: string;
  dinner: string;
}

interface Provider {
  id: string;
  businessName: string;
  address: string;
  city: string;
  cuisine: string | null;
  deliveryTimeSlot: string | null;
  rating: number | null;
  totalReviews: number;
  tags: string[];
  menuItems: MenuItem[];
  tiffinDayMenus: DayMenu[];
  isVeg: boolean;
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const TiffinDetailView = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [provider, setProvider] = useState<Provider | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<'WEEKLY' | 'MONTHLY'>('WEEKLY');
  const [selectedSlot, setSelectedSlot] = useState<'LUNCH' | 'DINNER' | 'BOTH'>('LUNCH');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get(`/customer/tiffin/${id}`)
      .then(res => setProvider(res.data.data))
      .catch(() => setProvider(null))
      .finally(() => setLoading(false));
  }, [id]);

  // Find the cheapest tiffin item for base price
  const basePrice = provider?.menuItems?.length
    ? Math.min(...provider.menuItems.map(m => m.price))
    : 120;

  const weeklyPrice = basePrice * 7;
  const monthlyPrice = Math.round(basePrice * 28 * 0.9); // 10% off

  const getFinalPrice = () => {
    let price = selectedPlan === 'WEEKLY' ? weeklyPrice : monthlyPrice;
    if (selectedSlot === 'BOTH') price = Math.round(price * 1.8);
    return price;
  };

  const handleSubscribe = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/auth');
      return;
    }

    setIsProcessing(true);
    setError(null);
    try {
      await api.post('/customer/tiffin/subscribe', {
        restaurantId: provider!.id,
        plan: selectedPlan,
        mealSlot: selectedSlot,
        totalAmount: getFinalPrice(),
      });
      setShowSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to subscribe. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 pt-32 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#FF8A00] border-t-transparent rounded-full animate-spin" />
        </div>
      </>
    );
  }

  if (!provider) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 pt-32 flex flex-col items-center justify-center gap-4">
          <ChefHat size={48} className="text-gray-300" />
          <p className="text-gray-500 font-semibold">Tiffin provider not found.</p>
          <button onClick={() => navigate('/tiffins')} className="text-[#FF8A00] font-bold hover:underline">Back to Tiffins</button>
        </div>
      </>
    );
  }


  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 flex-col">
        <div className="pt-24 lg:pt-32 pb-12 max-w-[1200px] mx-auto px-4 w-full min-h-[50vh]">
          <button onClick={() => navigate('/tiffins')} className="flex items-center gap-2 text-gray-600 hover:text-[#03081F] font-semibold mb-6 transition-colors w-fit">
            <ChevronLeft size={20} /> Back to Tiffins
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* Left: Details & Menu */}
            <div className="lg:col-span-2 space-y-8">

              {/* Provider Header */}
              <div className="bg-white rounded-[24px] p-5 md:p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-5 md:gap-6 items-center md:items-start text-center md:text-left">
                <div className="w-40 h-40 md:w-48 md:h-48 rounded-[20px] overflow-hidden shrink-0 shadow-md bg-gray-100 flex items-center justify-center">
                  <ChefHat size={48} className="text-gray-300" />
                </div>
                <div className="w-full">
                  <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-4 mb-3">
                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-[#03081F] leading-tight">{provider.businessName}</h1>
                    {provider.rating ? (
                      <div className="bg-[#028643] text-white px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold shadow-sm text-base md:text-lg shrink-0">
                        {provider.rating.toFixed(1)} <Star size={16} fill="currentColor" />
                        <span className="text-xs text-white/70 font-normal">({provider.totalReviews})</span>
                      </div>
                    ) : null}
                  </div>
                  <p className="text-gray-500 font-medium mb-3 text-sm md:text-base">
                    {provider.cuisine ?? 'Home Kitchen'} • {provider.isVeg ? 'Pure Veg' : 'Veg & Non-Veg'}
                  </p>
                  {provider.tags.length > 0 && (
                    <div className="flex flex-wrap justify-center md:justify-start gap-2 mb-4">
                      {provider.tags.map(tag => (
                        <span key={tag} className="bg-gray-50 text-gray-600 border border-gray-100 px-2.5 py-1 rounded-lg text-xs font-semibold">{tag}</span>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-wrap justify-center md:justify-start gap-3 md:gap-4 text-xs md:text-sm font-semibold text-gray-700">
                    {provider.isVeg && (
                      <div className="flex items-center gap-1.5 bg-green-50 px-3 py-2 rounded-lg border border-green-100 text-green-700">
                        <Leaf size={14} fill="currentColor" /> FSSAI Certified
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                      <MapPin size={14} className="text-gray-400" /> {provider.city}
                    </div>
                    <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                      <Clock size={14} className="text-[#FF8A00]" /> {provider.deliveryTimeSlot ?? '12:30 PM – 2:00 PM'}
                    </div>
                  </div>
                </div>
              </div>

              {/* Weekly Menu */}
              <div className="bg-white rounded-[24px] p-5 md:p-6 shadow-sm border border-gray-100">
                <div className="flex items-center gap-3 mb-4 md:mb-6">
                  <CalendarDays className="text-[#FF8A00]" size={24} />
                  <h2 className="text-lg md:text-2xl lg:text-3xl font-semibold text-[#03081F]">This Week's Menu</h2>
                </div>
                {provider.tiffinDayMenus.length === 0 ? (
                  <p className="text-gray-400 text-sm font-medium text-center py-8">Menu not available yet.</p>
                ) : (
                  <div className="space-y-4">
                    {provider.tiffinDayMenus.map((item, index) => (
                      <div key={item.dayOfWeek} className={`flex flex-col md:flex-row border-b border-gray-100 pb-4 md:pb-6 pt-2 last:border-0 last:pb-0 ${index === 0 ? 'bg-orange-50/40 p-4 md:p-6 -mx-4 md:-mx-6 rounded-3xl border-0' : ''}`}>
                        <div className="md:w-32 font-black text-[#03081F] flex items-center justify-between md:justify-start mb-3 md:mb-0 text-base md:text-xl">
                          {DAY_NAMES[item.dayOfWeek]}
                          {index === 0 && <span className="bg-[#FF8A00] text-white text-[10px] font-black px-2 py-1 rounded border border-[#FF8A00]/20 uppercase tracking-widest shadow-sm md:ml-3">Today</span>}
                        </div>
                        <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-5">
                          <div className="bg-slate-50/80 p-3 md:p-4 rounded-2xl border border-slate-100">
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#FF8A00]" />
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Lunch</p>
                            </div>
                            <p className="text-[#03081F] text-[13px] md:text-sm font-bold leading-snug">{item.lunch}</p>
                          </div>
                          <div className="bg-slate-50/80 p-3 md:p-4 rounded-2xl border border-slate-100">
                            <div className="flex items-center gap-1.5 mb-1.5">
                              <div className="w-1.5 h-1.5 rounded-full bg-[#03081F]" />
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dinner</p>
                            </div>
                            <p className="text-[#03081F] text-[13px] md:text-sm font-bold leading-snug">{item.dinner}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Subscription Box */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-[24px] p-5 md:p-6 shadow-xl border border-gray-100 lg:sticky lg:top-28">
                <h3 className="text-xl font-semibold text-[#03081F] mb-6">Choose Your Plan</h3>

                {/* Plan */}
                <div className="space-y-3 mb-6">
                  <label className={`flex items-start p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPlan === 'WEEKLY' ? 'border-[#028643] bg-green-50/30' : 'border-gray-100 hover:border-gray-200'}`}>
                    <input type="radio" name="plan" className="mt-1 mr-3 w-4 h-4 text-[#028643]" checked={selectedPlan === 'WEEKLY'} onChange={() => setSelectedPlan('WEEKLY')} />
                    <div className="flex-1">
                      <div className="flex justify-between w-full">
                        <span className="font-bold text-[#03081F]">Weekly Plan</span>
                        <span className="font-extrabold text-[#03081F]">₹{weeklyPrice}</span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">7 Days • Cancel anytime</p>
                    </div>
                  </label>

                  <label className={`flex items-start p-4 rounded-xl border-2 cursor-pointer transition-all relative ${selectedPlan === 'MONTHLY' ? 'border-[#028643] bg-green-50/30' : 'border-gray-100 hover:border-gray-200'}`}>
                    <div className="absolute -top-3 right-4 bg-[#FF8A00] text-white text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wide">Save 10%</div>
                    <input type="radio" name="plan" className="mt-1 mr-3 w-4 h-4 text-[#028643]" checked={selectedPlan === 'MONTHLY'} onChange={() => setSelectedPlan('MONTHLY')} />
                    <div className="flex-1">
                      <div className="flex justify-between w-full">
                        <span className="font-bold text-[#03081F]">Monthly Plan</span>
                        <div className="text-right">
                          <span className="text-xs text-gray-400 line-through block">₹{basePrice * 28}</span>
                          <span className="font-extrabold text-[#03081F]">₹{monthlyPrice}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">28 Days • Most popular</p>
                    </div>
                  </label>
                </div>

                {/* Meal Slot */}
                <h4 className="font-semibold text-[#03081F] mb-3">Meal Slot</h4>
                <div className="flex flex-wrap gap-2 mb-8">
                  {(['LUNCH', 'DINNER'] as const).map(slot => (
                    <button key={slot} onClick={() => setSelectedSlot(slot)}
                      className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-colors border-2 ${selectedSlot === slot ? 'border-[#FF8A00] bg-orange-50 text-[#FF8A00]' : 'border-gray-100 text-gray-600 hover:border-gray-200'}`}>
                      {slot.charAt(0) + slot.slice(1).toLowerCase()}
                    </button>
                  ))}
                  <button onClick={() => setSelectedSlot('BOTH')}
                    className={`w-full py-2.5 rounded-xl font-bold text-sm transition-colors border-2 mt-1 ${selectedSlot === 'BOTH' ? 'border-[#FF8A00] bg-orange-50 text-[#FF8A00]' : 'border-gray-100 text-gray-600 hover:border-gray-200'}`}>
                    Both Meals (Extra 10% Off)
                  </button>
                </div>

                {/* Features */}
                <ul className="space-y-2 mb-8 border-y border-gray-100 py-4">
                  <li className="flex items-center gap-2 text-sm text-gray-600 font-medium"><CheckCircle2 size={16} className="text-[#028643]" /> Free Home Delivery</li>
                  <li className="flex items-center gap-2 text-sm text-gray-600 font-medium"><CheckCircle2 size={16} className="text-[#028643]" /> Pause any day easily</li>
                  <li className="flex items-center gap-2 text-sm text-gray-600 font-medium"><CheckCircle2 size={16} className="text-[#028643]" /> 100% Home Cooked</li>
                </ul>

                <div className="flex justify-between items-end mb-4">
                  <p className="text-sm font-semibold text-gray-500">Total payable</p>
                  <p className="text-3xl font-black text-[#03081F]">₹{getFinalPrice()}</p>
                </div>

                {error && <p className="text-red-500 text-xs font-bold mb-3 text-center">{error}</p>}

                <button onClick={handleSubscribe} disabled={isProcessing}
                  className={`w-full ${isProcessing ? 'bg-gray-400' : 'bg-[#028643] hover:bg-[#02743a]'} text-white py-4 rounded-xl font-bold text-lg transition-all hover:-translate-y-0.5 shadow-[0_8px_20px_rgba(2,134,67,0.3)] mb-3 flex items-center justify-center gap-3`}>
                  {isProcessing ? (
                    <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing...</>
                  ) : 'Subscribe Now'}
                </button>

                <p className="text-xs text-center text-gray-400 flex items-center justify-center gap-1">
                  <Info size={14} /> Subscription starts from tomorrow
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Success Modal */}
        {showSuccess && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[#03081F]/80 backdrop-blur-sm" onClick={() => setShowSuccess(false)} />
            <div className="bg-white rounded-[32px] w-full max-w-md relative z-10 overflow-hidden shadow-2xl">
              <div className="bg-[#028643] p-8 text-center text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                <div className="relative z-10">
                  <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                    <CheckCircle2 size={40} className="text-[#028643]" />
                  </div>
                  <h2 className="text-3xl font-black mb-1">Subscription Active!</h2>
                  <p className="text-white/80 font-medium">Your delicious journey begins tomorrow.</p>
                </div>
              </div>
              <div className="p-8">
                <div className="space-y-4 mb-8">
                  {[
                    { label: 'Kitchen', value: provider.businessName },
                    { label: 'Plan', value: `${selectedPlan.charAt(0) + selectedPlan.slice(1).toLowerCase()} Subscription` },
                    { label: 'Meal Slot', value: selectedSlot.charAt(0) + selectedSlot.slice(1).toLowerCase() },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between items-center py-3 border-b border-gray-50">
                      <span className="text-gray-500 font-bold uppercase text-xs tracking-widest">{label}</span>
                      <span className="text-[#03081F] font-black">{value}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-3">
                    <span className="text-gray-500 font-bold uppercase text-xs tracking-widest">Total Paid</span>
                    <span className="text-2xl font-black text-[#028643]">₹{getFinalPrice()}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <button onClick={() => navigate('/tiffins')} className="w-full bg-[#03081F] text-white py-4 rounded-2xl font-black text-lg hover:bg-gray-800 transition-all">
                    Back to Tiffins
                  </button>
                  <button onClick={() => setShowSuccess(false)} className="w-full bg-gray-50 text-gray-500 py-4 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all">
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <Footer />
      </div>
    </>
  );
};

export default TiffinDetailView;
