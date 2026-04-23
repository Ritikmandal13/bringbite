import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, ShoppingBag, MapPin, Star, ArrowDownCircle, Search, X, Menu, Home, UtensilsCrossed, Tag, Truck, Calendar, Plus, Check, LogOut, ChevronRight } from 'lucide-react';
import { useCart } from "../../../hooks/useCart";
import { useAppSelector } from "../../../store/hooks";
import { useLocationStore } from '../../../hooks/useLocationStore';
import { useUser } from '../../../hooks/useUser';
import api from '../../../services/api';

interface NavbarProps {
    onChangeLocation?: () => void;
}

const Navbar = ({ onChangeLocation }: NavbarProps) => {
    const { cartCount, cartTotal, setIsCartOpen } = useCart();
    const { user } = useAppSelector(state => state.user);
    const { logout } = useUser();
    const { address, openLocationModal, setLocation } = useLocationStore();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const mobileNavLinks = [
        { to: '/', label: 'Home', icon: Home },
        { to: '/restaurants', label: 'Browse Restaurants', icon: UtensilsCrossed },
        { to: '/restaurants?filter=offers', label: 'Special Offers', icon: Tag },
        { to: '/tiffins', label: 'Tiffin Plans', icon: Calendar },
        { to: '/profile', label: 'My Orders', icon: Truck },
    ];

    const [isAddressDropdownOpen, setIsAddressDropdownOpen] = useState(false);
    const addressDropdownRef = useRef<HTMLDivElement>(null);
    const [savedAddresses, setSavedAddresses] = useState<any[]>([]);

    useEffect(() => {
        if (user) {
            api.get('/customer/addresses')
                .then(res => setSavedAddresses(res.data.data || []))
                .catch(e => console.error(e));
        }
    }, [user]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (addressDropdownRef.current && !addressDropdownRef.current.contains(event.target as Node)) {
                setIsAddressDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <>
            <div className="w-full bg-white fixed top-0 left-0 right-0 z-50">
                {/* Mobile Header */}
                <div className="md:hidden">
                    <div className="flex items-center justify-between px-3 py-2.5 border-b border-gray-100">
                        {/* Left: Menu + Logo */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => setIsMobileMenuOpen(true)}
                                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                            >
                                <Menu size={24} className="text-[#03081F]" />
                            </button>
                            <Link to="/" className="flex items-center h-10">
                                <img src="/logo.svg" alt="BringBite" className="h-8 w-auto" />
                            </Link>
                        </div>

                        {/* Right: Search + Cart + Profile */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setIsSearchOpen(!isSearchOpen)}
                                className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                            >
                                <Search size={20} className="text-[#03081F]" />
                            </button>
                            <button
                                onClick={() => setIsCartOpen(true)}
                                className="w-10 h-10 flex items-center justify-center rounded-full bg-[#028643] relative"
                            >
                                <ShoppingBag size={18} className="text-white" />
                                {user && cartCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#FF8A00] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                                        {cartCount}
                                    </span>
                                )}
                            </button>
                            <Link to={user ? "/profile" : "/auth"} className={`h-10 flex items-center justify-center rounded-full transition-all ${user ? 'w-10 bg-[#03081F] overflow-hidden' : 'px-4 bg-[#FF8A00] text-white shadow-md'}`}>
                                {user ? (
                                    <span className="text-white text-xs font-black uppercase italic">
                                        {user.name[0]}
                                    </span>
                                ) : (
                                    <>
                                        <User size={14} className="text-white mr-1.5" />
                                        <span className="text-xs font-bold uppercase tracking-wide">Sign In</span>
                                    </>
                                )}
                            </Link>
                        </div>
                    </div>

                    {/* Mobile Search Bar (Expandable) */}
                    {isSearchOpen && (
                        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                            <div className="flex items-center bg-white rounded-full border border-gray-200 px-4 py-2">
                                <Search size={18} className="text-gray-400 mr-3" />
                                <input
                                    type="text"
                                    placeholder="Search restaurants or dishes..."
                                    className="flex-1 bg-transparent outline-none text-sm text-[#03081F] placeholder-gray-400"
                                    autoFocus
                                />
                                <button onClick={() => setIsSearchOpen(false)}>
                                    <X size={18} className="text-gray-400" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Desktop Promo Top Banner */}
                <div className="hidden md:flex bg-gradient-to-r from-[#FFF5EC] to-orange-50 border-b border-orange-100 justify-center items-center py-2 px-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-primary/20 p-1 rounded-full">
                            <Star size={14} className="text-primary fill-primary" />
                        </div>
                        <p className="text-dark text-sm font-semibold">
                            Get 5% Off your first order! Use code <span className="text-primary font-bold ml-1 px-2 py-0.5 bg-white rounded shadow-sm border border-primary/20 cursor-copy hover:bg-orange-50 transition-colors">ORDER5</span>
                        </p>
                    </div>
                </div>

                {/* Desktop Main Navbar */}
                <nav className="hidden md:block bg-white sticky top-0 z-40 px-4 border-b border-gray-100 shadow-sm transition-all md:relative">
                    <div className="max-w-[1400px] mx-auto py-3 flex justify-between items-center gap-6">
                        
                        {/* Left: Logo & Location Setup */}
                        <div className="flex items-center gap-6 xl:gap-8 shrink-0">
                            <Link to="/" className="flex items-center">
                                <img src="/logo.svg" alt="BringBite" className="h-10 w-auto hover:opacity-90 transition-opacity" />
                            </Link>

                            {/* Interactive Location Dropdown */}
                            <div className="group flex flex-col justify-center cursor-pointer hover:bg-gray-50/80 px-3 py-1.5 rounded-2xl transition-all border border-transparent hover:border-gray-200 relative" ref={addressDropdownRef}>
                                <div 
                                    className="flex items-center gap-3"
                                    onClick={() => {
                                        if (user) {
                                            setIsAddressDropdownOpen(!isAddressDropdownOpen);
                                        } else {
                                            openLocationModal();
                                        }
                                    }}
                                >
                                    <div className="w-10 h-10 rounded-full bg-orange-50 flex items-center justify-center group-hover:bg-primary transition-colors shadow-sm shrink-0">
                                        <MapPin size={18} className="text-[#E67700] group-hover:text-white transition-colors" />
                                    </div>
                                    <div className="flex flex-col max-w-[160px] xl:max-w-[180px]">
                                        <div className="flex items-center gap-1.5">
                                            <span className="text-sm font-black text-dark group-hover:text-primary transition-colors truncate">
                                                {(() => {
                                                    if (!address) return 'Set your location';
                                                    if (!user) return 'Delivery Area';
                                                    const savedType = savedAddresses?.find(a => address.includes(a.address.substring(0,10)))?.type;
                                                    if (savedType === 'Home' || savedType === 'Work') return savedType;
                                                    
                                                    // Find a meaningful area name (skip house numbers like '8/8/5/45')
                                                    const parts = address.split(',').map(p => p.trim()).filter((item, pos, self) => self.indexOf(item) === pos);
                                                    const validArea = parts.find(p => /[A-Za-z]{4,}/.test(p) && !p.includes('/'));
                                                    return validArea || savedType || 'Delivery Area';
                                                })()}
                                            </span>
                                            {user && (
                                                <ArrowDownCircle size={14} className={`text-gray-400 shrink-0 transition-transform ${isAddressDropdownOpen ? 'rotate-180 text-primary' : ''}`} />
                                            )}
                                        </div>
                                        <p className="text-gray-500 text-[12px] truncate font-medium">
                                            {address 
                                                ? address.split(',').map(p => p.trim()).filter((item, pos, self) => self.indexOf(item) === pos).join(', ')
                                                : "Click here to set address"}
                                        </p>
                                    </div>
                                </div>
                                
                                {/* Saved Addresses Dropdown Modal */}
                                {isAddressDropdownOpen && user && (
                                    <div className="absolute top-[110%] left-0 w-[380px] bg-white rounded-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100 py-3 z-50 overflow-hidden transform origin-top-left transition-all">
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
                        </div>

                        {/* Middle Center: Navigation Links */}
                        <div className="flex-1 hidden lg:flex justify-center">
                            <div className="flex items-center gap-1 bg-gray-50/80 p-1.5 rounded-full border border-gray-100">
                                <Link to="/" className={`px-4 xl:px-5 py-2 rounded-full text-[13px] font-bold transition-all ${location.pathname === '/' ? 'bg-white text-dark shadow-sm' : 'text-gray-500 hover:text-dark hover:bg-white/50'}`}>Home</Link>
                                <Link to="/restaurants" className={`px-4 xl:px-5 py-2 rounded-full text-[13px] font-bold transition-all ${location.pathname === '/restaurants' && !location.search ? 'bg-white text-dark shadow-sm' : 'text-gray-500 hover:text-dark hover:bg-white/50'}`}>Restaurants</Link>
                                <Link to="/restaurants?filter=offers" className={`px-4 xl:px-5 py-2 rounded-full text-[13px] font-bold transition-all flex items-center gap-1.5 ${location.search.includes('filter=offers') ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-primary hover:bg-white/50'}`}>
                                    <Tag size={14} className={location.search.includes('filter=offers') ? 'text-primary' : ''} />
                                    Offers
                                </Link>
                                <Link to="/tiffins" className={`px-4 xl:px-5 py-2 rounded-full text-[13px] font-bold transition-all flex items-center gap-1.5 ${location.pathname === '/tiffins' ? 'bg-white text-dark shadow-sm' : 'text-gray-500 hover:text-dark hover:bg-white/50'}`}>
                                    <Calendar size={14} />
                                    Tiffin Plans
                                </Link>
                            </div>
                        </div>

                        {/* Right: Actions, Cart & User Profile */}
                        <div className="flex items-center gap-3 xl:gap-4 shrink-0 justify-end">
                            
                            {/* Profile/Orders Quick Link */}
                            {user && (
                                <Link to="/profile" className="hidden xl:flex items-center gap-2 px-3 py-2 text-gray-500 hover:text-dark hover:bg-gray-50 rounded-lg transition-colors group">
                                    <Truck size={18} className="group-hover:-translate-y-0.5 transition-transform" />
                                    <span className="text-sm font-bold">Orders</span>
                                </Link>
                            )}

                            {/* Cart Button */}
                            <button 
                                onClick={() => setIsCartOpen(true)}
                                className={`flex items-center gap-3 px-4 xl:px-5 py-2.5 rounded-full transition-all shadow-sm border ${user && cartCount > 0 ? 'bg-[#028643] text-white border-[#028643] hover:bg-[#02743a]' : 'bg-white text-dark border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}
                            >
                                <div className="relative">
                                    <ShoppingBag size={20} className={user && cartCount > 0 ? 'text-white' : 'text-dark'} />
                                    {user && cartCount > 0 && (
                                        <span className="absolute -top-2.5 -right-2.5 bg-[#FF8A00] text-white text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white">
                                            {cartCount}
                                        </span>
                                    )}
                                </div>
                                <span className="text-sm font-bold">{user && cartCount > 0 ? `₹${cartTotal.toFixed(0)}` : 'Cart'}</span>
                            </button>

                            <div className="w-[1px] h-8 bg-gray-200 hidden sm:block"></div>

                            {/* User Profile Login/Signup Button */}
                            <Link to={user ? "/profile" : "/auth"}>
                                <button className="flex items-center gap-2 p-1.5 pr-4 rounded-full border border-gray-200 hover:border-gray-300 hover:shadow-sm bg-white hover:bg-gray-50 transition-all group">
                                    <div className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${user ? 'bg-dark text-white' : 'bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white'}`}>
                                        {user ? (
                                            <span className="text-[14px] font-black uppercase italic">
                                                {user.name[0]}
                                            </span>
                                        ) : (
                                            <User size={18} />
                                        )}
                                    </div>
                                    <span className="text-sm font-extrabold text-dark tracking-wide whitespace-nowrap hidden sm:block">
                                        {user ? user.name.split(' ')[0] : 'Sign in'}
                                    </span>
                                </button>
                            </Link>

                        </div>
                    </div>
                </nav>
            </div>

            {/* Mobile Slide-out Menu Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-[60] md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Mobile Slide-out Menu */}
            <div className={`fixed top-0 left-0 h-full w-[300px] bg-white z-[70] transform transition-transform duration-300 ease-out md:hidden flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Menu Header */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
                    <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center">
                        <img src="/logo.svg" alt="BringBite" className="h-8 w-auto" />
                    </Link>
                    <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100"
                    >
                        <X size={22} className="text-[#03081F]" />
                    </button>
                </div>

                {/* User Profile Card */}
                <div className="px-4 py-5 border-b border-gray-100 bg-gray-50/50 shrink-0">
                    {user ? (
                        <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-3">
                            <div className="w-11 h-11 bg-[#03081F] rounded-full flex items-center justify-center shrink-0">
                                <span className="text-white text-sm font-black uppercase italic">{user.name[0]}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-bold text-[#03081F] truncate">{user.name}</p>
                                <p className="text-[11px] text-gray-400 font-medium truncate">{user.email || user.phone}</p>
                            </div>
                            <ChevronRight size={18} className="text-gray-300 shrink-0" />
                        </Link>
                    ) : (
                        <Link
                            to="/auth"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-3 bg-[#FF8A00] text-white px-4 py-3 rounded-xl shadow-sm"
                        >
                            <User size={20} />
                            <span className="text-sm font-bold">Sign In / Create Account</span>
                        </Link>
                    )}
                </div>

                {/* Navigation Links */}
                <div className="flex-1 overflow-y-auto py-3">
                    <p className="px-4 mb-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">Navigate</p>
                    {mobileNavLinks.map((link) => {
                        const Icon = link.icon;
                        const isActive = location.pathname === link.to;
                        return (
                            <Link
                                key={link.to}
                                to={link.to}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex items-center gap-3.5 px-4 py-3 text-sm transition-colors ${isActive ? 'text-[#FF8A00] font-bold bg-orange-50/50' : 'text-gray-700 font-medium hover:bg-gray-50 hover:text-[#03081F]'}`}
                            >
                                <Icon size={20} className={isActive ? 'text-[#FF8A00]' : 'text-gray-400'} />
                                <span>{link.label}</span>
                                {isActive && <div className="ml-auto w-1.5 h-1.5 bg-[#FF8A00] rounded-full" />}
                            </Link>
                        );
                    })}
                </div>

                {/* Bottom Section - Sign Out */}
                {user && (
                    <div className="border-t border-gray-100 px-4 py-3 shrink-0">
                        <button
                            onClick={() => {
                                logout();
                                setIsMobileMenuOpen(false);
                            }}
                            className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-500 font-bold hover:bg-red-50 rounded-xl transition-colors"
                        >
                            <LogOut size={18} />
                            <span>Sign Out</span>
                        </button>
                    </div>
                )}
            </div>
        </>
    );
};

export default Navbar;