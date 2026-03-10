import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, ShoppingBasket, MapPin, Star, ArrowDownCircle, Search, X, Menu, Home, UtensilsCrossed, Tag, Truck, Calendar } from 'lucide-react';
import { useCart } from "../../../hooks/useCart";
import { useAppSelector } from "../../../store/hooks";
import { useLocationStore } from '../../../hooks/useLocationStore';

interface NavbarProps {
    onChangeLocation?: () => void;
}

const Navbar = ({ onChangeLocation }: NavbarProps) => {
    const { cartCount, cartTotal, setIsCartOpen } = useCart();
    const { user } = useAppSelector(state => state.user);
    const { address, openLocationModal } = useLocationStore();
    const location = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    const mobileNavLinks = [
        { to: '/food', label: 'Home', icon: Home },
        { to: '/restaurants', label: 'Browse Restaurants', icon: UtensilsCrossed },
        { to: '/restaurants?filter=offers', label: 'Special Offers', icon: Tag },
        { to: '/tiffins', label: 'Tiffin Plans', icon: Calendar },
        { to: '/profile', label: 'My Orders', icon: Truck },
    ];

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
                            <Link to="/food" className="flex items-center h-10">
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
                                <ShoppingBasket size={18} className="text-white" />
                                {cartCount > 0 && (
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

                {/* Desktop Top Bar */}
                <div className="hidden md:block px-4">
                    <div className="max-w-[1400px] mx-auto flex justify-between items-center gap-2">
                        {/* Promo & Location Container */}
                        <div className="flex-1 flex items-center justify-between border border-gray-200 rounded-b-xl px-10 h-[52px] shadow-sm">
                            {/* Left: Promo */}
                            <div className="flex items-center gap-3">
                                <Star size={20} className="text-yellow-400 fill-yellow-400" />
                                <p className="text-[#1E1E1E] text-xs font-medium">
                                    Get 5% Off your first order, <span className="text-[#FF8A00] font-bold underline cursor-pointer ml-1">Promo: ORDER5</span>
                                </p>
                            </div>

                            {/* Middle: Location */}
                            <div className="flex items-center gap-4 border-l border-gray-100 pl-10 max-w-[400px]">
                                <MapPin size={18} className="text-[#1E1E1E] shrink-0" />
                                <p className="text-[#1E1E1E] text-sm truncate font-medium">
                                    {address || "Select your location"}
                                </p>
                                <button
                                    onClick={openLocationModal}
                                    className="text-[#FF8A00] text-sm font-bold hover:underline ml-auto whitespace-nowrap"
                                >
                                    Change Location
                                </button>
                            </div>
                        </div>

                        {/* Right: Green Cart Button */}
                        <div
                            onClick={() => setIsCartOpen(true)}
                            className="bg-[#028643] text-white flex items-center h-[52px] rounded-b-xl cursor-pointer shadow-lg hover:bg-[#02743a] transition-all group"
                        >
                            <div className="px-5 h-full flex items-center justify-center border-r border-white/20">
                                <div className="relative">
                                    <ShoppingBasket size={26} />
                                    <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                                        <div className="bg-[#028643] rounded-full p-[1px] flex items-center justify-center">
                                            <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="px-5 h-full flex items-center border-r border-white/20 font-semibold text-sm">
                                {cartCount} Items
                            </div>
                            <div className="px-5 h-full flex items-center border-r border-white/20 font-semibold text-sm">
                                ₹{cartTotal.toFixed(2)}
                            </div>
                            <div className="px-3 h-full flex items-center bg-[#016e36]/30 group-hover:bg-[#016e36]/50 transition-colors">
                                <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                                    <ArrowDownCircle size={18} className="text-[#028643]" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Desktop Main Navbar */}
                <nav className="hidden md:block bg-white sticky top-0 md:relative z-40 px-4">
                    <div className="max-w-[1400px] mx-auto py-1 flex justify-between items-center">
                        <Link to="/food" className="flex items-center group">
                            <img src="/logo.svg" alt="BringBite" className="h-16 w-auto" />
                        </Link>

                        <div className="flex items-center gap-2">
                            <Link to="/food" className="px-6 py-2 rounded-full font-semibold bg-[#FF8A00] text-white shadow-lg transition-all">Home</Link>
                            <Link to="/restaurants" className="px-6 py-3 font-semibold text-[#1E1E1E] hover:text-[#FF8A00] transition-colors">Restaurants</Link>
                            <Link to="/restaurants?filter=offers" className="px-6 py-3 font-semibold text-[#1E1E1E] hover:text-[#FF8A00] transition-colors">Offers</Link>
                            <Link to="/tiffins" className="px-6 py-3 font-semibold text-[#1E1E1E] hover:text-[#FF8A00] transition-colors">Tiffin Plans</Link>
                            <Link to="/profile" className="px-6 py-3 font-semibold text-[#1E1E1E] hover:text-[#FF8A00] transition-colors">My Orders</Link>
                        </div>

                        <div className="flex items-center gap-4">
                            <Link to={user ? "/profile" : "/auth"}>
                                <button className="bg-[#03081F] text-white px-8 py-2.5 rounded-full font-semibold flex items-center gap-4 hover:bg-[#0a112e] transition-all shadow-xl">
                                    <div className="w-6 h-6 bg-[#FF8A00] rounded-full flex items-center justify-center">
                                        {user ? (
                                            <span className="text-white text-[10px] font-black uppercase italic">
                                                {user.name[0]}
                                            </span>
                                        ) : (
                                            <User size={14} className="text-white fill-white" />
                                        )}
                                    </div>
                                    <span className="text-base">{user ? "My Profile" : "Login/Signup"}</span>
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
            <div className={`fixed top-0 left-0 h-full w-[300px] bg-white z-[70] transform transition-transform duration-300 ease-out md:hidden ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                {/* Menu Header - "Orders" branding */}
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                    <Link to="/food" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center">
                        <span className="text-xl font-black text-[#03081F]">Order</span>
                        <span className="text-xl font-black text-[#FF8A00]">s</span>
                    </Link>
                    <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100"
                    >
                        <X size={22} className="text-[#03081F]" />
                    </button>
                </div>

                {/* Mobile Location Selector */}
                <div className="px-4 py-4 bg-gray-50 border-b border-gray-100 flex items-start gap-4">
                    <MapPin size={20} className="text-[#FF8A00] shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-500 font-bold uppercase tracking-wider mb-1">Your Delivery Area</p>
                        <p className="text-[#1E1E1E] text-sm font-semibold truncate">
                            {address || "Select your location"}
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            setIsMobileMenuOpen(false);
                            openLocationModal();
                        }}
                        className="text-xs font-bold text-white bg-[#FF8A00] px-3 py-1.5 rounded-full hover:bg-[#E67700] transition-colors whitespace-nowrap shadow-sm"
                    >
                        Change
                    </button>
                </div>

                {/* Menu Section Title */}
                <div className="px-4 py-4 flex items-center gap-3 border-b border-gray-100">
                    <UtensilsCrossed size={20} className="text-[#03081F]" />
                    <span className="text-lg font-bold text-[#03081F]">Menu</span>
                </div>

                {/* Menu Categories */}
                <div className="py-2 overflow-y-auto max-h-[calc(100vh-280px)]">
                    {[
                        { name: 'Pizzas', active: true },
                        { name: 'Garlic Bread', active: false },
                        { name: 'Calzone', active: false },
                        { name: 'Kebabs', active: false },
                        { name: 'Salads', active: false },
                        { name: 'Cold drinks', active: false },
                        { name: 'Happy Meal®', active: false },
                        { name: 'Desserts', active: false },
                        { name: 'Hot drinks', active: false },
                        { name: 'Sauces', active: false },
                        { name: 'Orbit®', active: false },
                    ].map((category) => (
                        <button
                            key={category.name}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className={`w-full text-left px-4 py-3 transition-colors ${category.active
                                ? 'bg-[#028643] text-white font-bold'
                                : 'text-[#03081F] hover:bg-gray-50 font-medium'
                                }`}
                        >
                            {category.name}
                        </button>
                    ))}
                </div>

                {/* Navigation Links at bottom */}
                <div className="absolute bottom-0 left-0 right-0 border-t border-gray-100 bg-white">
                    <div className="py-2">
                        {mobileNavLinks.map((link) => {
                            const Icon = link.icon;
                            const isActive = location.pathname === link.to;
                            return (
                                <Link
                                    key={link.to}
                                    to={link.to}
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${isActive ? 'text-[#FF8A00] font-bold' : 'text-gray-600 font-medium hover:text-[#03081F]'}`}
                                >
                                    <Icon size={18} />
                                    <span>{link.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                </div>
            </div>
        </>
    );
};

export default Navbar;