import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/component/Navbar';
import Footer from '../../components/layout/component/Footer';
import { Leaf, Clock, MapPin, Star, Calendar, CheckCircle2, Info, ChevronLeft, CalendarDays } from 'lucide-react';
import { TIFFIN_PROVIDERS } from './TiffinsView';
import { useCart } from '../../hooks/useCart';

const TiffinDetailView = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { setIsCartOpen } = useCart();

    const [selectedPlan, setSelectedPlan] = useState<'weekly' | 'monthly' | null>('weekly');
    const [selectedSlot, setSelectedSlot] = useState<'lunch' | 'dinner' | 'both'>('lunch');

    const provider = TIFFIN_PROVIDERS.find(p => p.id === id) || TIFFIN_PROVIDERS[0]; // fallback to first if not found

    const weeklyPrice = provider.pricePerMeal * 7;
    const monthlyPrice = provider.pricePerMeal * 28; // Usually 4 weeks, with slight discount
    const monthlyDiscountPrice = Math.round(monthlyPrice * 0.9); // 10% discount for monthly

    const menuData = [
        { day: 'Mon', lunch: 'Rajma Chawal, Raita, Salad', dinner: 'Dal Makhani, 3 Roti, Sabzi' },
        { day: 'Tue', lunch: 'Chole Bhature, Onion Salad', dinner: 'Kadhai Paneer, 3 Roti, Rice' },
        { day: 'Wed', lunch: 'Kadhi Pakora, Rice, Papad', dinner: 'Mix Veg, Dal Fry, 3 Roti' },
        { day: 'Thu', lunch: 'Aloo Paratha (2), Curd, Pickle', dinner: 'Palak Paneer, 3 Roti' },
        { day: 'Fri', lunch: 'Jeera Rice, Yellow Dal, Sabzi', dinner: 'Mutter Paneer, 3 Roti, Dessert' },
        { day: 'Sat', lunch: 'Veg Biryani, Raita, Salan', dinner: 'Bhindi Masala, Dal, 3 Roti' },
        { day: 'Sun', lunch: 'Special Thali (Poori, Sabzi, Kheer)', dinner: 'Light Khichdi / Soup' },
    ];

    const getFinalPrice = () => {
        let price = selectedPlan === 'weekly' ? weeklyPrice : monthlyDiscountPrice;
        if (selectedSlot === 'both') {
            price = price * 1.8; // 10% discount for taking both meals
        }
        return price;
    };

    const [showSuccess, setShowSuccess] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    const handleSubscribe = () => {
        setIsProcessing(true);
        // Simulate processing
        setTimeout(() => {
            setIsProcessing(false);
            setShowSuccess(true);
        }, 1500);
    };

    return (
        <>
            <Navbar />
            <div className="min-h-screen bg-gray-50 flex-col">
                <div className="pt-24 lg:pt-32 pb-12 max-w-[1200px] mx-auto px-4 w-full min-h-[50vh]">
                    {/* Back button */}
                    <button
                        onClick={() => navigate('/tiffins')}
                        className="flex items-center gap-2 text-gray-600 hover:text-[#03081F] font-semibold mb-6 transition-colors w-fit"
                    >
                        <ChevronLeft size={20} /> Back to Tiffins
                    </button>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Left Column: Details & Menu */}
                        <div className="lg:col-span-2 space-y-8">

                            {/* Provider Header Info */}
                            <div className="bg-white rounded-[24px] p-5 md:p-6 shadow-sm border border-gray-100 flex flex-col md:flex-row gap-5 md:gap-6 items-center md:items-start text-center md:text-left">
                                <div className="w-40 h-40 md:w-48 md:h-48 rounded-[20px] overflow-hidden shrink-0 shadow-md">
                                    <img src={provider.image} alt={provider.name} className="w-full h-full object-cover" />
                                </div>
                                <div className="w-full">
                                    <div className="flex flex-col md:flex-row justify-between items-center md:items-start gap-4 mb-3">
                                        <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold text-[#03081F] leading-tight">{provider.name}</h1>
                                        <div className="bg-[#028643] text-white px-3 py-1.5 rounded-xl flex items-center gap-1.5 font-bold shadow-sm text-base md:text-lg">
                                            {provider.rating} <Star size={16} fill="currentColor" />
                                        </div>
                                    </div>
                                    <p className="text-gray-500 font-medium mb-5 text-sm md:text-base">{provider.cuisine} • {provider.isVeg ? 'Pure Veg' : 'Veg & Non-Veg'}</p>

                                    <div className="flex flex-wrap justify-center md:justify-start gap-3 md:gap-4 text-xs md:text-sm font-semibold text-gray-700">
                                        <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                                            <Clock size={14} className="text-[#FF8A00]" /> {provider.deliveryTime}
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-green-50 px-3 py-2 rounded-lg border border-green-100 text-green-700">
                                            <Leaf size={14} fill="currentColor" /> FSSAI Certified
                                        </div>
                                        <div className="flex items-center gap-1.5 bg-gray-50 px-3 py-2 rounded-lg border border-gray-100">
                                            <MapPin size={14} className="text-gray-400" /> 2.5 km
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Weekly Menu Calendar */}
                            <div className="bg-white rounded-[24px] p-5 md:p-6 shadow-sm border border-gray-100">
                                <div className="flex items-center gap-3 mb-4 md:mb-6">
                                    <CalendarDays className="text-[#FF8A00]" size={24} />
                                    <h2 className="text-lg md:text-2xl lg:text-3xl font-semibold text-[#03081F]">This Week's Menu</h2>
                                </div>

                                <div className="space-y-4">
                                    {menuData.map((item, index) => (
                                        <div key={item.day} className={`flex flex-col md:flex-row border-b border-gray-100 pb-4 md:pb-6 pt-2 last:border-0 last:pb-0 ${index === 0 ? 'bg-orange-50/40 p-4 md:p-6 -mx-4 md:-mx-6 rounded-3xl border-0' : ''}`}>
                                            <div className="md:w-32 font-black text-[#03081F] flex items-center justify-between md:justify-start mb-3 md:mb-0 text-base md:text-xl">
                                                {item.day} {index === 0 && <span className="bg-[#FF8A00] text-white text-[10px] font-black px-2 py-1 rounded border border-[#FF8A00]/20 uppercase tracking-widest shadow-sm md:ml-3">Today</span>}
                                            </div>
                                            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-5">
                                                <div className="bg-slate-50/80 p-3 md:p-4 rounded-2xl border border-slate-100 transition-all hover:bg-slate-100/50">
                                                    <div className="flex items-center gap-1.5 mb-1.5">
                                                        <div className="w-1.5 h-1.5 rounded-full bg-[#FF8A00]" />
                                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Lunch</p>
                                                    </div>
                                                    <p className="text-[#03081F] text-[13px] md:text-sm font-bold leading-snug">{item.lunch}</p>
                                                </div>
                                                <div className="bg-slate-50/80 p-3 md:p-4 rounded-2xl border border-slate-100 transition-all hover:bg-slate-100/50">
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
                            </div>
                        </div>

                        {/* Right Column: Subscription Box */}
                        <div className="lg:col-span-1">
                            <div className="bg-white rounded-[24px] p-5 md:p-6 shadow-xl border border-gray-100 lg:sticky lg:top-28">
                                <h3 className="text-xl font-semibold text-[#03081F] mb-6">Choose Your Plan</h3>

                                {/* Plan Duration */}
                                <div className="space-y-3 mb-6">
                                    <label className={`flex items-start p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPlan === 'weekly' ? 'border-[#028643] bg-green-50/30' : 'border-gray-100 hover:border-gray-200'}`}>
                                        <input
                                            type="radio"
                                            name="plan"
                                            className="mt-1 mr-3 w-4 h-4 text-[#028643] focus:ring-[#028643]"
                                            checked={selectedPlan === 'weekly'}
                                            onChange={() => setSelectedPlan('weekly')}
                                        />
                                        <div className="flex-1">
                                            <div className="flex justify-between w-full">
                                                <span className="font-bold text-[#03081F]">Weekly Plan</span>
                                                <span className="font-extrabold text-[#03081F]">₹{weeklyPrice}</span>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">7 Days • Cancel anytime</p>
                                        </div>
                                    </label>

                                    <label className={`flex items-start p-4 rounded-xl border-2 cursor-pointer transition-all relative ${selectedPlan === 'monthly' ? 'border-[#028643] bg-green-50/30' : 'border-gray-100 hover:border-gray-200'}`}>
                                        <div className="absolute -top-3 right-4 bg-[#FF8A00] text-white text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wide">Save 10%</div>
                                        <input
                                            type="radio"
                                            name="plan"
                                            className="mt-1 mr-3 w-4 h-4 text-[#028643] focus:ring-[#028643]"
                                            checked={selectedPlan === 'monthly'}
                                            onChange={() => setSelectedPlan('monthly')}
                                        />
                                        <div className="flex-1">
                                            <div className="flex justify-between w-full">
                                                <span className="font-bold text-[#03081F]">Monthly Plan</span>
                                                <div className="text-right">
                                                    <span className="text-xs text-gray-400 line-through block">₹{monthlyPrice}</span>
                                                    <span className="font-extrabold text-[#03081F]">₹{monthlyDiscountPrice}</span>
                                                </div>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">28 Days • Most popular</p>
                                        </div>
                                    </label>
                                </div>

                                {/* Meal Slots */}
                                <h4 className="font-semibold text-[#03081F] mb-3">Meal Slot</h4>
                                <div className="flex flex-wrap gap-2 mb-8">
                                    <button
                                        onClick={() => setSelectedSlot('lunch')}
                                        className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-colors border-2 ${selectedSlot === 'lunch' ? 'border-[#FF8A00] bg-orange-50 text-[#FF8A00]' : 'border-gray-100 text-gray-600 hover:border-gray-200'}`}
                                    >
                                        Lunch
                                    </button>
                                    <button
                                        onClick={() => setSelectedSlot('dinner')}
                                        className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-colors border-2 ${selectedSlot === 'dinner' ? 'border-[#FF8A00] bg-orange-50 text-[#FF8A00]' : 'border-gray-100 text-gray-600 hover:border-gray-200'}`}
                                    >
                                        Dinner
                                    </button>
                                    <button
                                        onClick={() => setSelectedSlot('both')}
                                        className={`w-full py-2.5 rounded-xl font-bold text-sm transition-colors border-2 ${selectedSlot === 'both' ? 'border-[#FF8A00] bg-orange-50 text-[#FF8A00]' : 'border-gray-100 text-gray-600 hover:border-gray-200'} mt-1`}
                                    >
                                        Both Meals (Extra 10% Off)
                                    </button>
                                </div>

                                {/* Features Check */}
                                <ul className="space-y-2 mb-8 border-y border-gray-100 py-4">
                                    <li className="flex items-center gap-2 text-sm text-gray-600 font-medium"><CheckCircle2 size={16} className="text-[#028643]" /> Free Home Delivery</li>
                                    <li className="flex items-center gap-2 text-sm text-gray-600 font-medium"><CheckCircle2 size={16} className="text-[#028643]" /> Pause any day easily</li>
                                    <li className="flex items-center gap-2 text-sm text-gray-600 font-medium"><CheckCircle2 size={16} className="text-[#028643]" /> 100% Home Cooked</li>
                                </ul>

                                {/* CTA */}
                                <div className="flex justify-between items-end mb-4">
                                    <p className="text-sm font-semibold text-gray-500">Total payable</p>
                                    <p className="text-3xl font-black text-[#03081F]">₹{getFinalPrice()}</p>
                                </div>

                                <button
                                    onClick={handleSubscribe}
                                    disabled={isProcessing}
                                    className={`w-full ${isProcessing ? 'bg-gray-400' : 'bg-[#028643] hover:bg-[#02743a]'} text-white py-4 rounded-xl font-bold text-lg transition-all hover:translate-y-[-2px] shadow-[0_8px_20px_rgba(2,134,67,0.3)] mb-3 flex items-center justify-center gap-3`}
                                >
                                    {isProcessing ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        'Subscribe Now'
                                    )}
                                </button>

                                <p className="text-xs text-center text-gray-400 flex items-center justify-center gap-1">
                                    <Info size={14} /> Subscription starts from tomorrow
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Subscription Success Modal */}
                {showSuccess && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <div
                            className="absolute inset-0 bg-[#03081F]/80 backdrop-blur-sm animate-in fade-in duration-300"
                            onClick={() => setShowSuccess(false)}
                        />
                        <div className="bg-white rounded-[32px] w-full max-w-md relative z-10 overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                            {/* Success Header */}
                            <div className="bg-[#028643] p-8 text-center text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                                <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-12 -mb-12 blur-xl" />

                                <div className="relative z-10">
                                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg animate-bounce">
                                        <CheckCircle2 size={40} className="text-[#028643]" />
                                    </div>
                                    <h2 className="text-3xl font-black mb-1">Subscription Active!</h2>
                                    <p className="text-white/80 font-medium">Your delicious journey begins tomorrow.</p>
                                </div>
                            </div>

                            {/* Order Summary */}
                            <div className="p-8">
                                <div className="space-y-4 mb-8">
                                    <div className="flex justify-between items-center py-3 border-b border-gray-50">
                                        <span className="text-gray-500 font-bold uppercase text-xs tracking-widest">Kitchen</span>
                                        <span className="text-[#03081F] font-black">{provider.name}</span>
                                    </div>
                                    <div className="flex justify-between items-center py-3 border-b border-gray-50">
                                        <span className="text-gray-500 font-bold uppercase text-xs tracking-widest">Plan</span>
                                        <span className="text-[#03081F] font-black capitalize">{selectedPlan} Subscription</span>
                                    </div>
                                    <div className="flex justify-between items-center py-3 border-b border-gray-50">
                                        <span className="text-gray-500 font-bold uppercase text-xs tracking-widest">Meal Slot</span>
                                        <span className="text-[#03081F] font-black capitalize">{selectedSlot}</span>
                                    </div>
                                    <div className="flex justify-between items-center pt-3">
                                        <span className="text-gray-500 font-bold uppercase text-xs tracking-widest">Total Paid</span>
                                        <span className="text-2xl font-black text-[#028643]">₹{getFinalPrice()}</span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <button
                                        onClick={() => navigate('/tiffins')}
                                        className="w-full bg-[#03081F] text-white py-4 rounded-2xl font-black text-lg hover:bg-gray-800 transition-all active:scale-95"
                                    >
                                        Manage Subscription
                                    </button>
                                    <button
                                        onClick={() => setShowSuccess(false)}
                                        className="w-full bg-gray-50 text-gray-500 py-4 rounded-2xl font-bold text-lg hover:bg-gray-100 transition-all"
                                    >
                                        Close
                                    </button>
                                </div>

                                <p className="text-center text-xs text-gray-400 mt-6 font-medium">
                                    A confirmation invoice has been sent to your email.
                                </p>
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
