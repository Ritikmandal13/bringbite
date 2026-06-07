import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ChevronRight, Star, Leaf, Clock, ChefHat } from 'lucide-react';
import api from '../../../services/api';

interface TiffinProvider {
  id: string;
  name: string;
  pricePerMeal: number;
  isVeg: boolean;
  rating?: number;
  cuisine?: string;
  deliveryTime?: string;
  image?: string;
}

const TiffinPromoSection = () => {
    const navigate = useNavigate();
    const [featuredTiffins, setFeaturedTiffins] = useState<TiffinProvider[]>([]);

    useEffect(() => {
        api.get('/customer/tiffin')
            .then(res => setFeaturedTiffins((res.data.data || []).slice(0, 4)))
            .catch(() => setFeaturedTiffins([]));
    }, []);

    return (
        <section className="pt-16 pb-8 md:pb-10 bg-white overflow-hidden relative">
            {/* Background Pattern */}
            <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-orange-50 to-transparent pointer-events-none" />

            <div className="max-w-[1400px] mx-auto px-4 relative z-10">
                {/* Promo Header / Banner */}
                <div className="bg-[#03081F] rounded-3xl p-8 md:p-12 mb-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
                    {/* Decorative Circles */}
                    <div className="absolute -top-24 -right-24 w-64 h-64 bg-[#FF8A00] rounded-full blur-[80px] opacity-20" />
                    <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-[#028643] rounded-full blur-[80px] opacity-20" />

                    <div className="md:w-3/5 relative z-10 text-center md:text-left">
                        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-white text-sm font-bold mb-6 border border-white/20">
                            <Calendar size={16} className="text-[#FF8A00]" />
                            <span>New Feature</span>
                        </div>
                        <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-4 leading-tight">
                            Daily Meals, Sorted. <br className="hidden md:block" />
                            <span className="text-[#FF8A00]">Tiffin Subscriptions</span>
                        </h2>
                        <p className="text-gray-300 text-lg mb-8 max-w-xl mx-auto md:mx-0">
                            Missing home food? Get authentic, home-cooked daily meals from verified chefs delivered at your selected time slots.
                        </p>
                        <button
                            onClick={() => navigate('/tiffins')}
                            className="bg-[#FF8A00] hover:bg-[#e67a00] text-white px-8 py-3.5 rounded-full font-bold text-lg transition-transform hover:scale-105 shadow-[0_8px_20px_rgba(255,138,0,0.3)] flex items-center justify-center gap-2 mx-auto md:mx-0 w-full md:w-auto"
                        >
                            Explore Tiffin Plans <ChevronRight size={20} />
                        </button>
                    </div>

                    <div className="md:w-2/5 relative z-10 flex justify-center">
                        <div className="relative w-[300px] h-[300px]">
                            {/* Outer rotating dashed circle */}
                            <div className="absolute inset-0 border-2 border-dashed border-white/20 rounded-full animate-[spin_20s_linear_infinite]" />
                            {/* Inner image container */}
                            <div className="absolute inset-4 rounded-full overflow-hidden border-4 border-white shadow-2xl bg-[#03081F]/5">
                                <img
                                    src="/animated-tiffin.png"
                                    alt="Delicious Home Cooked Meal"
                                    className="w-full h-full object-cover"
                                />
                            </div>

                            {/* Floating Badges */}
                            <div className="absolute top-10 -left-6 bg-white px-4 py-2 rounded-xl shadow-lg font-bold text-[#03081F] flex items-center gap-2 animate-[bounce_3s_infinite]">
                                <Leaf size={16} className="text-[#028643]" /> Pure Veg
                            </div>
                            <div className="absolute bottom-10 -right-6 bg-white px-4 py-2 rounded-xl shadow-lg font-bold text-[#03081F] flex items-center gap-2 animate-[bounce_4s_infinite]">
                                <Clock size={16} className="text-[#FF8A00]" /> On Time
                            </div>
                        </div>
                    </div>
                </div>

                {/* Popular Tiffins Header */}
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h3 className="text-3xl font-extrabold text-[#03081F] mb-2 tracking-tight">Popular <span className="text-[#FF8A00]">Tiffins</span></h3>
                        <p className="text-gray-500 font-medium">Top-rated home chefs around you</p>
                    </div>
                    <button
                        onClick={() => navigate('/tiffins')}
                        className="hidden md:flex items-center gap-1 text-[#03081F] font-bold hover:text-[#FF8A00] transition-colors group"
                    >
                        See All <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

                {/* Tiffins Carousel / Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featuredTiffins.length === 0 ? (
                        // Empty state — no tiffin providers yet
                        <div className="col-span-4 text-center py-12 text-gray-400 font-semibold">
                            No tiffin providers available yet. Check back soon!
                        </div>
                    ) : featuredTiffins.map(tiffin => (
                        <div
                            key={tiffin.id}
                            onClick={() => navigate(`/tiffin/${tiffin.id}`)}
                            className="bg-white rounded-[24px] border border-gray-100 p-3 shadow-sm hover:shadow-xl hover:-translate-y-2 cursor-pointer transition-all duration-300 group"
                        >
                            <div className="relative h-[200px] rounded-[16px] overflow-hidden mb-4 bg-gray-100 flex items-center justify-center">
                                {tiffin.image ? (
                                    <img src={tiffin.image} alt={tiffin.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                ) : (
                                    <ChefHat size={48} className="text-gray-300" />
                                )}
                                <div className="absolute top-3 left-3 flex gap-2">
                                    {tiffin.isVeg && (
                                        <div className="bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-lg text-xs font-black text-[#028643] flex items-center gap-1 shadow-sm">
                                            <Leaf size={14} fill="currentColor" /> VEG
                                        </div>
                                    )}
                                </div>
                                {tiffin.deliveryTime && (
                                    <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm px-2 py-1 rounded-lg text-xs font-bold text-[#03081F] flex items-center gap-1 shadow-sm">
                                        <Clock size={12} /> {tiffin.deliveryTime}
                                    </div>
                                )}
                            </div>

                            <div className="px-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h4 className="text-lg font-bold text-[#03081F] line-clamp-1">{tiffin.name}</h4>
                                    {tiffin.rating && (
                                        <div className="bg-[#028643] text-white px-2 py-0.5 rounded-lg flex items-center gap-1 font-bold text-sm shadow-sm shrink-0">
                                            {tiffin.rating} <Star size={12} fill="currentColor" />
                                        </div>
                                    )}
                                </div>

                                {tiffin.cuisine && <p className="text-gray-500 text-sm mb-3">{tiffin.cuisine}</p>}

                                <div className="flex justify-between items-end border-t border-gray-100 pt-3">
                                    <div>
                                        <p className="text-[10px] uppercase font-bold text-gray-400 mb-0.5 tracking-wider">Starting at</p>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-xl font-black text-[#03081F]">₹{tiffin.pricePerMeal || '—'}</span>
                                            <span className="text-xs font-medium text-gray-500">/meal</span>
                                        </div>
                                    </div>
                                    <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-[#FF8A00] transition-colors">
                                        <ChevronRight size={16} className="text-gray-400 group-hover:text-white" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Mobile See All Button */}
                <button
                    onClick={() => navigate('/tiffins')}
                    className="md:hidden mt-8 w-full py-4 rounded-xl border-2 border-gray-100 text-[#03081F] font-bold flex items-center justify-center gap-2 active:bg-gray-50"
                >
                    See all Tiffins <ChevronRight size={18} />
                </button>
            </div>
        </section>
    );
};

export default TiffinPromoSection;
