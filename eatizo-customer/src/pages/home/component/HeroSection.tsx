import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, Search, ChevronDown, Clock, Star, Users, Home, UtensilsCrossed, Check, Plus } from 'lucide-react';
import { useLocationStore } from '../../../hooks/useLocationStore';
import { useAppSelector } from '../../../store/hooks';
import api from '../../../services/api';

interface HeroSectionProps {
    onPostcodeSubmit?: (data: { method: any; postcode: string }) => void;
}

const HeroSection = ({ onPostcodeSubmit }: HeroSectionProps) => {
    const navigate = useNavigate();
    const [postcode, setPostcode] = useState('');
    const { address, openLocationModal, setLocation } = useLocationStore();
    const { user } = useAppSelector(state => state.user);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (postcode.trim()) {
            onPostcodeSubmit?.({ method: 'delivery', postcode });
        }
    };

    const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
    const [isAddressDropdownOpen, setIsAddressDropdownOpen] = useState(false);
    const addressDropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (user) {
            api.get('/customer/addresses')
               .then(res => setSavedAddresses(res.data.data || []))
               .catch(e => console.error(e));
        }
    }, [user]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (addressDropdownRef.current && !addressDropdownRef.current.contains(event.target as Node)) {
                setIsAddressDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Food images for mobile collage
    const foodImages = [
        { src: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400', alt: 'Pizza' },
        { src: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400', alt: 'Burger' },
        { src: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400', alt: 'Biryani' },
        { src: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=400', alt: 'Dosa' },
        { src: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=400', alt: 'Noodles' },
        { src: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400', alt: 'Pancakes' },
    ];

    return (
        <section className="bg-white px-4 pb-2">
            {/* Mobile Hero (App-style utility focused) */}
            <div className="block md:hidden px-4 pt-1 pb-6 bg-white overflow-hidden shadow-[0_10px_40px_-15px_rgba(0,0,0,0.05)] border-b border-gray-100 rounded-b-3xl">
                
                {/* 0. Promo Banner */}
                <div className="-mx-4 -mt-1 mb-5 bg-gradient-to-r from-[#FFF5EC] to-orange-50/50 px-4 py-2 border-b border-orange-100/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-primary/20 p-1 rounded-full">
                            <Star size={10} className="text-primary fill-primary" />
                        </div>
                        <span className="text-[12px] font-black text-dark tracking-tight">SAVE 5% TODAY</span>
                    </div>
                    <span className="text-[10px] font-black tracking-widest text-primary bg-white px-2.5 py-1 rounded shadow-sm border border-primary/10">ORDER5</span>
                </div>

                {/* 1. Location Upfront */}
                <div className="relative mb-6 z-50" ref={addressDropdownRef}>
                    <div 
                        className="flex items-start gap-2 cursor-pointer group"
                        onClick={() => {
                            if (user) {
                                setIsAddressDropdownOpen(!isAddressDropdownOpen);
                            } else {
                                openLocationModal();
                            }
                        }}
                    >
                        <MapPin size={24} className="text-primary mt-1 shadow-sm rounded-full shrink-0" />
                        <div className="flex flex-col flex-1 min-w-0">
                            <div className="flex items-center gap-1">
                                <span className="text-[18px] font-black text-dark tracking-tight truncate">
                                                    {(() => {
                                                        if (!address) return 'Set your location';
                                                        if (!user) return 'Delivery Area';
                                                        const savedType = savedAddresses?.find(a => address.includes(a.address.substring(0,10)))?.type;
                                                        if (savedType === 'Home' || savedType === 'Work') return savedType;
                                                        const parts = address.split(',').map(p => p.trim()).filter((item, pos, self) => self.indexOf(item) === pos);
                                                        const validArea = parts.find(p => /[A-Za-z]{4,}/.test(p) && !p.includes('/'));
                                                        return validArea || savedType || 'Delivery Area';
                                                    })()}
                                </span>
                                <ChevronDown size={20} className={`text-primary transition-transform ${isAddressDropdownOpen ? 'rotate-180' : ''}`} />
                            </div>
                            <p className="text-[13px] text-gray-500 font-bold truncate pr-4">
                                {(() => {
                                    if (!address) return 'Click to set your delivery address';
                                    const parts = address.split(',').map(p => p.trim()).filter((item, pos, self) => self.indexOf(item) === pos);
                                    // Filter out parts that contain numbers (like house/plot numbers) or are too short
                                    const areaParts = parts.filter(p => !/\d/.test(p) && p.length > 2);
                                    return areaParts.length > 0 ? areaParts.join(', ') : parts.join(', ');
                                })()}
                            </p>
                        </div>
                    </div>
                    
                    {/* Saved Addresses Dropdown Modal */}
                    {isAddressDropdownOpen && user && (
                        <div className="absolute top-[100%] left-0 w-[300px] mt-2 bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100 py-3 z-[100] overflow-hidden">
                            <div className="px-5 pb-3 border-b border-gray-50 flex items-center justify-between">
                                <h4 className="text-[11px] font-extrabold text-gray-400 uppercase tracking-widest">SAVED ADDRESSES</h4>
                            </div>
                            
                            <div className="max-h-[320px] overflow-y-auto">
                                {savedAddresses?.map((savedAddress) => (
                                    <div 
                                        key={savedAddress.id}
                                        onClick={() => {
                                            setLocation(savedAddress.address, 0, 0, savedAddress.deliveryInstructions); 
                                            setIsAddressDropdownOpen(false);
                                        }}
                                        className="flex items-start gap-4 p-5 cursor-pointer hover:bg-orange-50/50 transition-colors border-b border-gray-50 group/item relative overflow-hidden"
                                    >
                                        <div className="mt-1 bg-gray-50 group-hover/item:bg-white group-hover/item:shadow-sm p-2.5 rounded-xl text-gray-400 group-hover/item:text-primary transition-all shrink-0">
                                            {savedAddress.type === 'Home' ? <Home size={18} /> : savedAddress.type === 'Work' ? <UtensilsCrossed size={18} /> : <MapPin size={18} />}
                                        </div>
                                        <div className="flex-1 pr-4 z-10">
                                            <h5 className="text-sm font-bold text-dark group-hover/item:text-primary transition-colors">{savedAddress.type}</h5>
                                            <p className="text-[13px] text-gray-500 mt-1 line-clamp-2 leading-relaxed">{savedAddress.address}</p>
                                        </div>
                                        {address?.includes(savedAddress.address.substring(0, 10)) && (
                                            <div className="shrink-0 text-primary bg-primary/10 p-1.5 rounded-full absolute right-5 top-1/2 -translate-y-1/2">
                                                <Check size={16} />
                                            </div>
                                        )}
                                    </div>
                                ))}
                                {(!savedAddresses || savedAddresses.length === 0) && (
                                    <div className="p-8 text-center bg-gray-50">
                                        <MapPin size={32} className="text-gray-300 mx-auto mb-3" />
                                        <p className="text-sm font-semibold text-gray-500">No saved addresses found.</p>
                                    </div>
                                )}
                            </div>

                            <div className="p-4 bg-gray-50/50 mt-1">
                                <button 
                                    onClick={() => {
                                        setIsAddressDropdownOpen(false);
                                        openLocationModal();
                                    }}
                                    className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-primary text-primary hover:bg-primary hover:text-white transition-all text-sm font-bold shadow-sm"
                                >
                                    <Plus size={18} />
                                    Add New Address
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* 2. Headline */}
                <div className="mb-6 flex flex-col items-center text-center">
                    <p className="text-gray-500 font-black tracking-widest text-[11px] mb-2 uppercase flex items-center justify-center gap-2">
                        {(() => {
                            const hour = new Date().getHours();
                            if (hour >= 6 && hour < 11) return 'Good morning ☀️';
                            if (hour >= 11 && hour < 15) return 'Lunch time? 🍱';
                            if (hour >= 15 && hour < 19) return 'Evening cravings? 🌆';
                            return 'Late night hunger? 🌙';
                        })()}
                    </p>
                    <h1 className="text-[32px] font-semibold text-dark leading-[1.05] tracking-tight">
                        Order food you'll<br/>
                        <span className="text-primary font-bold">actually crave.</span>
                    </h1>
                </div>

                {/* 3. Utility Search Bar */}
                <div className="flex items-center gap-3 mb-6 mx-1">
                    <div className="relative flex-1 shadow-[0_8px_30px_rgba(0,0,0,0.06)] rounded-2xl">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                            <Search size={20} className="text-primary" />
                        </div>
                        <input 
                            type="text"
                            placeholder="Search dishes, restaurants..."
                            className="w-full bg-white border border-gray-200 outline-none text-dark font-bold py-4 pl-12 pr-4 rounded-2xl placeholder-gray-400 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all text-[15px]"
                        />
                    </div>
                    
                    {/* Separate Filter Button */}
                    <button className="h-[56px] w-[56px] shrink-0 bg-orange-50 rounded-2xl border border-orange-100 flex items-center justify-center shadow-sm active:scale-95 transition-transform">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>
                    </button>
                </div>

                {/* 4. Trust Strip */}
                <div className="flex items-center justify-between mb-7 px-2">
                    <div className="flex items-center gap-2 text-dark">
                        <div className="w-7 h-7 rounded-full bg-orange-50 flex items-center justify-center border border-orange-100">
                            <Clock size={12} className="text-primary" />
                        </div>
                        <span className="text-[13px] font-extrabold tracking-tight">30min</span>
                    </div>
                    <div className="w-[1.5px] h-3 bg-gray-200" />
                    <div className="flex items-center gap-2 text-dark">
                        <div className="w-7 h-7 rounded-full bg-orange-50 flex items-center justify-center border border-orange-100">
                            <Users size={12} className="text-primary" />
                        </div>
                        <span className="text-[13px] font-extrabold tracking-tight">500+</span>
                    </div>
                    <div className="w-[1.5px] h-3 bg-gray-200" />
                    <div className="flex items-center gap-2 text-dark">
                        <div className="w-7 h-7 rounded-full bg-orange-50 flex items-center justify-center border border-orange-100">
                            <Star size={12} className="text-primary fill-primary" />
                        </div>
                        <span className="text-[13px] font-extrabold tracking-tight">4.8</span>
                    </div>
                </div>

                {/* 5. Category Quick Picks */}
                <div 
                    className="flex overflow-x-auto gap-4 pb-2 -mx-4 px-5 custom-scrollbar hide-scrollbar"
                    style={{ WebkitMaskImage: 'linear-gradient(to right, black 85%, transparent 100%)' }}
                >
                    {[
                        { name: 'Biryani', icon: '🥘', color: 'bg-orange-50', border: 'border-orange-100', size: 'text-3xl' },
                        { name: 'Burgers', icon: '🍔', color: 'bg-yellow-50', border: 'border-yellow-100', size: 'text-3xl' },
                        { name: 'Healthy', icon: '🥗', color: 'bg-green-50', border: 'border-green-100', size: 'text-3xl' },
                        { name: 'Pizza', icon: '🍕', color: 'bg-red-50', border: 'border-red-100', size: 'text-3xl' },
                        { name: 'Rolls', icon: '🌯', color: 'bg-purple-50', border: 'border-purple-100', size: 'text-3xl' },
                        { name: 'Desserts', icon: '🍦', color: 'bg-pink-50', border: 'border-pink-100', size: 'text-3xl' },
                    ].map((cat, i) => (
                        <div key={i} className="flex flex-col items-center gap-2.5 cursor-pointer group shrink-0" onClick={() => navigate(`/restaurants?category=${encodeURIComponent(cat.name)}`)}>
                            <div className={`w-[72px] h-[72px] rounded-[22px] ${cat.color} flex items-center justify-center shadow-sm border ${cat.border} transition-transform active:scale-95`}>
                                <span className={cat.size}>{cat.icon}</span>
                            </div>
                            <span className="text-[12px] font-extrabold text-gray-600 tracking-tight">{cat.name}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Desktop Hero (unchanged) */}
            <div className="hidden md:block max-w-[1400px] mx-auto rounded-[12px] bg-white border-2 border-gray-200 relative overflow-hidden h-[600px]">
                {/* Background Orange Shape */}
                <div className="absolute top-10 right-0 bottom-0 w-[45%] pointer-events-none z-0">
                    <img
                        src="/orange_hero.png"
                        alt=""
                        className="absolute top-0 right-0 h-full w-auto min-w-full object-cover object-left"
                    />
                </div>

                <div className="relative w-full h-full flex z-10 px-10 lg:px-14 items-center">
                    {/* Left Side: Content (45%) */}
                    <div className="w-[45%] flex flex-col justify-center z-40">
                        <p className="text-[#1E1E1E] font-medium mb-3">Order Restaurant food, takeaway and groceries.</p>
                        <h1 className="text-[40px] lg:text-[48px] font-black leading-[1.05] text-[#03081F] mb-12 tracking-tight">
                            Feast Your Senses,<br />
                            <span className="text-[#FF8A00]">Fast and Fresh</span>
                        </h1>

                        <div className="max-w-xs">
                            <p className="text-[#1E1E1E] text-sm mb-4 font-semibold">Enter a postcode to see what we deliver</p>
                            <form onSubmit={handleSubmit} className="flex items-center bg-white border border-gray-300 rounded-full p-1.5 shadow-sm">
                                <input
                                    type="text"
                                    placeholder="e.g. EC4R 3TE"
                                    className="flex-1 px-5 py-2.5 bg-transparent outline-none text-[#1E1E1E] font-medium placeholder-gray-400 text-sm"
                                    value={postcode}
                                    onChange={(e) => setPostcode(e.target.value.toUpperCase())}
                                />
                                <button
                                    type="submit"
                                    className="bg-[#FF8A00] text-white px-8 py-2.5 rounded-full font-bold text-sm hover:bg-[#E67700] transition-all active:scale-95"
                                >
                                    Search
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Right Visual Composition (55%) */}
                    <div className="w-[55%] relative h-full">
                        {/* Noodle Woman */}
                        <motion.div
                            initial={{ x: 60, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="absolute right-[32%] bottom-0 z-10 w-[380px] shadow-2xl rounded-[28px] overflow-hidden"
                        >
                            <img src="/bringbite_hero2.png" alt="Eating noodles" className="w-full h-auto" />
                        </motion.div>

                        {/* Pizza Woman */}
                        <motion.div
                            initial={{ y: 60, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.8 }}
                            className="absolute left-[-58%] bottom-0 z-30 pointer-events-none"
                        >
                            <img src="/bringbite_hero.png" alt="Woman eating pizza" className="h-[520px] w-auto object-contain" />
                        </motion.div>

                        {/* Notification Stack */}
                        <div className="absolute right-12 top-[150px] flex flex-col gap-6 z-50">
                            {/* Notification 1 */}
                            <motion.div
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.6 }}
                                className="relative group z-10"
                            >
                                <span className="absolute top-1/2 -translate-y-1/2 -right-8 text-[84px] font-black text-white/15 leading-none select-none z-0 italic [-webkit-text-stroke:1px_rgba(255,255,255,0.3)]">1</span>
                                <div className="bg-white/95 backdrop-blur-xl rounded-[24px] py-4 px-6 shadow-[0_20px_60px_rgba(0,0,0,0.1)] w-[320px] relative z-10 border border-white/60 overflow-hidden">
                                    <div className="absolute top-4 left-0 w-1.5 h-10 bg-[#FF8A00] rounded-r-full" />
                                    <div className="flex items-center justify-between mb-3 pl-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#FF8A00] animate-pulse" />
                                            <img src="/logo.svg" alt="Logo" className="h-4.5 w-auto" />
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-orange-50 text-[10px] text-[#FF8A00] font-black uppercase tracking-widest">just now</span>
                                    </div>
                                    <div className="pl-2">
                                        <p className="text-[15px] font-black text-[#03081F] mb-1">We've Received your order!</p>
                                        <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest">Awaiting acceptance</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Notification 2 */}
                            <motion.div
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 0.8 }}
                                className="relative group z-10"
                            >
                                <span className="absolute top-1/2 -translate-y-1/2 -right-8 text-[84px] font-black text-white/15 leading-none select-none z-0 italic [-webkit-text-stroke:1px_rgba(255,255,255,0.3)]">2</span>
                                <div className="bg-white/95 backdrop-blur-xl rounded-[24px] py-4 px-6 shadow-[0_20px_60px_rgba(0,0,0,0.1)] w-[320px] relative z-10 border border-white/60 overflow-hidden">
                                    <div className="absolute top-4 left-0 w-1.5 h-10 bg-[#028643] rounded-r-full" />
                                    <div className="flex items-center justify-between mb-3 pl-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#028643]" />
                                            <img src="/logo.svg" alt="Logo" className="h-4.5 w-auto" />
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-green-50 text-[10px] text-[#028643] font-black uppercase tracking-widest">now</span>
                                    </div>
                                    <div className="pl-2">
                                        <div className="flex items-center gap-2 mb-1">
                                            <p className="text-[15px] font-black text-[#03081F]">Order Accepted!</p>
                                            <div className="w-4 h-4 bg-[#028643] rounded-full flex items-center justify-center">
                                                <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4">
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            </div>
                                        </div>
                                        <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest">Ready for pickup</p>
                                    </div>
                                </div>
                            </motion.div>

                            {/* Notification 3 */}
                            <motion.div
                                initial={{ x: 60, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: 1.0 }}
                                className="relative group z-10"
                            >
                                <span className="absolute top-1/2 -translate-y-1/2 -right-8 text-[84px] font-black text-white/15 leading-none select-none z-0 italic [-webkit-text-stroke:1px_rgba(255,255,255,0.3)]">3</span>
                                <div className="bg-white/95 backdrop-blur-xl rounded-[24px] py-4 px-6 shadow-[0_20px_60px_rgba(0,0,0,0.1)] w-[320px] relative z-10 border border-white/60 overflow-hidden">
                                    <div className="absolute top-4 left-0 w-1.5 h-10 bg-[#2563eb] rounded-r-full" />
                                    <div className="flex items-center justify-between mb-3 pl-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-[#2563eb]" />
                                            <img src="/logo.svg" alt="Logo" className="h-4.5 w-auto" />
                                        </div>
                                        <span className="px-2 py-0.5 rounded-full bg-blue-50 text-[10px] text-[#2563eb] font-black uppercase tracking-widest">now</span>
                                    </div>
                                    <div className="pl-2">
                                        <p className="text-[15px] font-black text-[#03081F] mb-1">Your rider's nearby</p>
                                        <p className="text-[11px] text-gray-400 font-black uppercase tracking-widest">In transit</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
