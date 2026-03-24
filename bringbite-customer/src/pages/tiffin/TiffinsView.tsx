import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/component/Navbar';
import Footer from '../../components/layout/component/Footer';
import { Leaf, Clock, MapPin, ChevronRight, Search, Star, Calendar, ShieldCheck, HeartPulse, ChefHat } from 'lucide-react';
import api from '../../services/api';

interface TiffinProvider {
  id: string;
  name: string;
  address: string;
  city: string;
  pricePerMeal: number;
  isVeg: boolean;
  rating?: number;
  reviews?: number;
  cuisine?: string;
  deliveryTime?: string;
  tags?: string[];
  image?: string;
}

const TiffinsView = () => {
  const navigate = useNavigate();
  const [providers, setProviders] = useState<TiffinProvider[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterVeg, setFilterVeg] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState('All');
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    api.get('/customer/tiffin')
      .then(res => setProviders(res.data.data || []))
      .catch(() => setProviders([]))
      .finally(() => setLoading(false));
  }, []);

  const cuisines = ['All', 'North Indian', 'South Indian', 'Diet/Keto', 'Gujarati', 'Bengali'];

  const filteredProviders = providers.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVeg = filterVeg ? p.isVeg : true;
    const matchesCuisine = selectedCuisine === 'All' ? true : p.cuisine === selectedCuisine;
    return matchesSearch && matchesVeg && matchesCuisine;
  });

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">

        {/* Hero Section */}
        <div className="relative min-h-[350px] md:min-h-[400px] lg:min-h-[450px] flex items-center pt-32 lg:pt-44 pb-8 overflow-hidden group">
          <div className="absolute inset-0 z-0 scale-105 group-hover:scale-110 transition-transform duration-[10000ms] ease-out">
            <img src="/tiffin-bg-final.png" alt="Background" className="w-full h-full object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#03081F]/80 via-[#03081F]/60 to-transparent z-10" />
            <div className="absolute inset-0 bg-black/20 z-0" />
          </div>

          <div className="max-w-[1400px] mx-auto w-full px-4 lg:px-12 relative z-20 text-center">
            <div className="max-w-4xl mx-auto flex flex-col items-center">
              <div className="inline-flex items-center gap-2 bg-[#FF8A00]/20 backdrop-blur-md px-5 py-2.5 rounded-full text-[#FFB347] border border-[#FF8A00]/30 mb-6">
                <Star size={18} className="fill-[#FF8A00] text-[#FF8A00]" />
                <span className="text-xs font-black tracking-[0.2em] uppercase text-white/90">The Ultimate Tiffin Experience</span>
              </div>
              <h1 className="text-3xl md:text-5xl lg:text-7xl font-semibold mb-4 md:mb-6 leading-[1.2] md:leading-[1.1] tracking-tight text-white drop-shadow-lg">
                Daily Home-Cooked <br className="hidden sm:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF8A00] to-[#FFD600]">Comfort Meals.</span>
              </h1>
              <p className="text-base md:text-xl text-gray-200 max-w-2xl mb-6 md:mb-8 leading-relaxed font-semibold px-2">
                Authentic tiffin services from verified home chefs. <br className="hidden md:block" />
                Healthy, hot, and strictly on time—starting at just <span className="text-white font-black underline decoration-[#FF8A00] decoration-4 underline-offset-4">₹99/meal</span>.
              </p>
              <div className="w-full max-w-xl bg-white/10 backdrop-blur-2xl p-1.5 rounded-2xl border border-white/20 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.5)] flex flex-col sm:flex-row gap-1">
                <div className="flex-1 flex items-center px-4 py-2 sm:py-3">
                  <Search size={20} className="text-white/60 shrink-0" />
                  <input
                    type="text"
                    placeholder="Search kitchen or cuisine..."
                    className="w-full bg-transparent border-none outline-none text-white px-3 py-1 text-sm md:text-base placeholder-white/40 font-medium"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <button className="bg-[#FF8A00] text-[#03081F] px-8 py-3 rounded-xl font-black text-sm md:text-base hover:bg-white transition-all hover:scale-[1.03] active:scale-95 shadow-xl uppercase tracking-wider shrink-0">
                  Find Food
                </button>
              </div>
            </div>

            <div className="mt-10 md:mt-12 flex flex-wrap justify-center gap-6 md:gap-10">
              {[
                { icon: Leaf, color: 'text-[#028643]', value: '100%', label: 'Veg Options' },
                { icon: ChefHat, color: 'text-[#FF8A00]', value: '500+', label: 'Certified Chefs' },
                { icon: Star, color: 'text-yellow-400', value: '4.8/5', label: 'Avg. Rating' },
              ].map(({ icon: Icon, color, value, label }) => (
                <div key={label} className="flex items-center gap-2 md:gap-3">
                  <Icon size={20} className={`${color} md:w-6 md:h-6`} />
                  <div className="text-left">
                    <p className="text-lg md:text-xl font-black text-white leading-tight">{value}</p>
                    <p className="text-[10px] md:text-xs font-bold text-gray-400 uppercase">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* How It Works */}
        <div className="bg-white py-8 md:py-16 px-4">
          <div className="max-w-[1200px] mx-auto">
            <h2 className="text-xl md:text-3xl font-semibold text-center text-[#03081F] mb-6 md:mb-12">How Tiffin Subscriptions Work</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-12">
              {[
                { icon: Search, bg: 'bg-orange-50', color: 'text-[#FF8A00]', title: '1. Find a Chef', desc: 'Browse curated home chefs based on your taste.' },
                { icon: Calendar, bg: 'bg-green-50', color: 'text-[#028643]', title: '2. Pick a Plan', desc: 'Choose weekly or monthly. Select lunch, dinner, or both.' },
                { icon: ShieldCheck, bg: 'bg-blue-50', color: 'text-blue-500', title: '3. Flexible Pauses', desc: 'Pause your meal for the day easily from the app.' },
                { icon: Clock, bg: 'bg-red-50', color: 'text-red-500', title: '4. Daily Delivery', desc: 'Hot, fresh meals delivered in your chosen time slots.' },
              ].map(({ icon: Icon, bg, color, title, desc }) => (
                <div key={title} className="text-center group">
                  <div className={`w-12 h-12 md:w-20 md:h-20 ${bg} rounded-xl md:rounded-2xl flex items-center justify-center mx-auto mb-2.5 md:mb-6 group-hover:-translate-y-2 transition-transform shadow-sm`}>
                    <Icon size={20} className={`${color} md:hidden`} />
                    <Icon size={32} className={`${color} hidden md:block`} />
                  </div>
                  <h3 className="font-semibold text-sm md:text-lg text-[#03081F] mb-1 md:mb-2">{title}</h3>
                  <p className="text-gray-500 text-xs md:text-sm leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="max-w-[1400px] mx-auto w-full px-4 -mt-6 relative z-20 mb-3 md:mb-8">
          <div className="bg-white rounded-3xl p-4 shadow-xl border border-gray-100 flex items-center gap-6 overflow-x-auto no-scrollbar">
            <span className="font-semibold text-gray-400 uppercase tracking-widest text-sm shrink-0 whitespace-nowrap hidden lg:block">Top Categories:</span>
            {[
              { icon: ChefHat, label: 'North Indian', color: 'orange' },
              { icon: Leaf, label: 'Pure Veg', color: 'green' },
              { icon: HeartPulse, label: 'Healthy/Keto', color: 'rose' },
              { icon: Star, label: 'Premium', color: 'indigo' },
              { icon: Clock, label: 'Lunch Only', color: 'blue' },
            ].map((cat) => {
              const Icon = cat.icon;
              const isActive = selectedCuisine === cat.label || (cat.label === 'Pure Veg' && filterVeg);
              return (
                <button
                  key={cat.label}
                  onClick={() => {
                    if (cat.label === 'Pure Veg') { setFilterVeg(true); setSelectedCuisine('All'); }
                    else if (cat.label === 'Healthy/Keto') { setSelectedCuisine('Diet/Keto'); setFilterVeg(false); }
                    else if (cat.label === 'Premium' || cat.label === 'Lunch Only') { setSelectedCuisine('All'); }
                    else { setSelectedCuisine(cat.label); setFilterVeg(false); }
                  }}
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl border transition-all shrink-0 whitespace-nowrap ${isActive ? 'border-[#FF8A00] bg-orange-50/50 shadow-sm' : 'border-gray-100 hover:border-gray-300 hover:bg-gray-50'}`}
                >
                  <Icon size={18} className={isActive ? 'text-[#FF8A00]' : `text-${cat.color}-500`} />
                  <span className={`font-semibold ${isActive ? 'text-[#FF8A00]' : 'text-[#03081F]'}`}>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content */}
        <div className="min-h-[50vh] max-w-[1400px] mx-auto w-full px-4 py-4 md:py-8">
          <div className="flex flex-col lg:flex-row gap-8">

            {/* Mobile filter toggle */}
            <button
              onClick={() => setShowMobileFilters(!showMobileFilters)}
              className="lg:hidden w-full bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between font-bold text-[#03081F]"
            >
              <div className="flex items-center gap-2">
                <Search size={20} className="text-[#FF8A00]" />
                <span className="font-semibold">Filters</span>
                {(filterVeg || selectedCuisine !== 'All') && <span className="w-2 h-2 bg-[#FF8A00] rounded-full" />}
              </div>
              <span className="text-[#FF8A00] text-sm">{showMobileFilters ? 'Hide' : 'Show'}</span>
            </button>

            {/* Sidebar */}
            <div className={`${showMobileFilters ? 'block' : 'hidden'} lg:block lg:w-1/4 border-r-0 lg:border-r border-gray-200 lg:pr-6`}>
              <div className="lg:sticky lg:top-28">
                <div className="flex items-center justify-between mb-4 md:mb-6 pb-2 md:pb-4 border-b border-gray-100">
                  <h2 className="text-lg md:text-xl font-semibold text-[#03081F]">Filters</h2>
                  <button onClick={() => { setSearchQuery(''); setFilterVeg(false); setSelectedCuisine('All'); }} className="text-xs md:text-sm text-gray-400 font-semibold hover:text-[#FF8A00] transition-colors">Clear All</button>
                </div>

                <div className="mb-4 md:mb-8">
                  <label className="flex items-center cursor-pointer p-3 md:p-4 rounded-xl border-2 border-green-50 bg-green-50/30 hover:bg-green-50 transition-colors">
                    <div className="relative">
                      <input type="checkbox" className="sr-only" checked={filterVeg} onChange={() => setFilterVeg(!filterVeg)} />
                      <div className={`block w-10 md:w-12 h-6 md:h-7 rounded-full transition-colors ${filterVeg ? 'bg-[#028643]' : 'bg-gray-300'}`}></div>
                      <div className={`dot absolute left-1 top-1 bg-white w-4 md:w-5 h-4 md:h-5 rounded-full transition-transform ${filterVeg ? 'translate-x-4 md:translate-x-5' : ''}`}></div>
                    </div>
                    <div className="ml-3 font-semibold text-[#03081F] flex items-center gap-2 text-sm md:text-base">
                      Pure Veg Only <Leaf size={14} className="text-[#028643] md:w-4 md:h-4" />
                    </div>
                  </label>
                </div>

                <div className="mb-6 md:mb-8">
                  <h3 className="font-semibold text-gray-800 mb-3 md:mb-4 text-base md:text-lg">Cuisines</h3>
                  <div className="flex flex-wrap lg:flex-col gap-2">
                    {cuisines.map(cuisine => (
                      <label key={cuisine} className={`flex items-center gap-2 md:gap-3 cursor-pointer px-3 py-2 md:p-3 rounded-xl border-2 transition-all ${selectedCuisine === cuisine ? 'border-[#FF8A00] bg-orange-50/20' : 'border-transparent hover:bg-gray-50'}`} onClick={() => setSelectedCuisine(cuisine)}>
                        <div className="relative flex items-center justify-center shrink-0">
                          <div className={`w-4 h-4 md:w-5 md:h-5 rounded-md border-2 transition-colors ${selectedCuisine === cuisine ? 'border-[#FF8A00] bg-[#FF8A00]' : 'border-gray-300'}`} />
                          {selectedCuisine === cuisine && <div className="absolute w-1.5 h-1.5 md:w-2 md:h-2 bg-white rounded-sm" />}
                        </div>
                        <span className={`text-sm md:text-base font-semibold ${selectedCuisine === cuisine ? 'text-[#03081F]' : 'text-gray-600'}`}>{cuisine}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-[#03081F] to-[#1a2347] rounded-2xl p-6 text-white overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-[20px] -mr-10 -mt-10" />
                  <h4 className="font-semibold text-lg mb-2 relative z-10">Tiffins from ₹99</h4>
                  <p className="text-gray-300 text-sm mb-4 relative z-10">Subscribe monthly and save up to 20% on daily meals.</p>
                  <button className="bg-white text-[#03081F] px-4 py-2 rounded-lg font-bold text-sm w-full hover:bg-gray-100 transition-colors relative z-10">View Offers</button>
                </div>
              </div>
            </div>

            {/* Listing Grid */}
            <div className="lg:w-3/4">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-semibold text-[#03081F] mb-1">Featured Kitchens</h2>
                  <p className="text-gray-500 font-medium">
                    {loading ? 'Loading...' : `Showing ${filteredProviders.length} tiffin services near you`}
                  </p>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {[1, 2, 3, 4].map(i => (
                    <div key={i} className="bg-white rounded-[24px] p-4 border border-gray-100 animate-pulse">
                      <div className="h-48 bg-gray-100 rounded-[16px] mb-5" />
                      <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
                      <div className="h-3 bg-gray-100 rounded w-1/2" />
                    </div>
                  ))}
                </div>
              ) : filteredProviders.length === 0 ? (
                <div className="bg-white rounded-3xl p-16 text-center border border-gray-100 shadow-sm flex flex-col items-center">
                  <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                    <Search size={40} className="text-gray-300" />
                  </div>
                  <h3 className="text-2xl font-semibold text-[#03081F] mb-2">No tiffins found</h3>
                  <p className="text-gray-500 mb-6 max-w-md mx-auto">
                    {providers.length === 0
                      ? 'No tiffin providers are available in your area yet.'
                      : "We couldn't find any providers matching your filters."}
                  </p>
                  {providers.length > 0 && (
                    <button onClick={() => { setSearchQuery(''); setFilterVeg(false); setSelectedCuisine('All'); }} className="bg-[#FF8A00] text-white px-8 py-3 rounded-full font-bold hover:bg-[#e67a00] transition-colors">
                      Clear all filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {filteredProviders.map(provider => (
                    <div
                      key={provider.id}
                      onClick={() => navigate(`/tiffin/${provider.id}`)}
                      className="bg-white rounded-[24px] p-4 shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer group flex flex-col"
                    >
                      <div className="relative h-48 md:h-56 rounded-[16px] overflow-hidden mb-5 bg-gray-100">
                        {provider.image ? (
                          <img src={provider.image} alt={provider.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <ChefHat size={48} className="text-gray-300" />
                          </div>
                        )}
                        {provider.isVeg && (
                          <div className="absolute top-3 left-3">
                            <span className="bg-white/95 backdrop-blur-sm px-2.5 py-1.5 rounded-lg text-xs font-black text-[#028643] flex items-center gap-1.5 shadow-sm">
                              <Leaf size={14} fill="currentColor" /> VEG ONLY
                            </span>
                          </div>
                        )}
                        {provider.deliveryTime && (
                          <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1.5 rounded-lg text-xs md:text-sm font-bold text-[#03081F] flex items-center gap-1.5 shadow-sm">
                            <Clock size={16} className="text-[#FF8A00]" /> {provider.deliveryTime}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 px-1">
                        <div className="flex justify-between items-start mb-2 border-b border-gray-50 pb-3">
                          <div className="pr-4">
                            <h3 className="text-lg md:text-xl font-semibold text-[#03081F] mb-1 line-clamp-1 group-hover:text-[#FF8A00] transition-colors">{provider.name}</h3>
                            <p className="text-gray-500 text-xs md:text-sm font-medium flex items-center gap-1">
                              <MapPin size={12} /> {provider.city || provider.address?.split(',').slice(-2, -1)[0]?.trim()}
                            </p>
                          </div>
                          {provider.rating && (
                            <div className="bg-[#028643] text-white px-2.5 py-1 rounded-lg flex items-center gap-1 text-sm font-bold shadow-sm shrink-0">
                              {provider.rating} <Star size={14} fill="currentColor" />
                            </div>
                          )}
                        </div>

                        {provider.tags && provider.tags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-4 mt-3">
                            {provider.tags.map(tag => (
                              <span key={tag} className="bg-gray-50 text-gray-600 border border-gray-100 px-2 py-0.5 md:py-1 rounded-md text-[10px] md:text-xs font-semibold">{tag}</span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-auto px-1">
                        <div>
                          <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-1">Starting from</p>
                          <div className="flex items-baseline gap-1">
                            <span className="text-xl md:text-2xl font-black text-[#03081F]">₹{provider.pricePerMeal || '—'}</span>
                            <span className="text-xs md:text-sm font-semibold text-gray-500">/meal</span>
                          </div>
                        </div>
                        <button className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-gray-100 flex items-center justify-center group-hover:bg-[#FF8A00] group-hover:border-[#FF8A00] transition-colors shrink-0">
                          <ChevronRight size={20} className="text-gray-400 group-hover:text-white transition-colors" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </>
  );
};

export default TiffinsView;
