import { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, ShoppingCart, LogOut, Settings as SettingsIcon, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from './Button';
import { useCart } from '../context/CartContext';
import { useUser } from '../context/UserContext';

export type PlatformType = 'food' | 'restaurant' | 'delivery' | 'restaurant-landing' | 'rider-landing';

interface NavLink {
    name: string;
    path: string;
}

interface NavConfig {
    links: NavLink[];
    cta: string;
    isPartner?: boolean;
    authPath?: string;
}

interface NavbarProps {
    platform?: PlatformType;
    onChangeLocation?: () => void;
}

const Navbar = ({ platform = 'food' }: NavbarProps) => {
    const { cartCount, setIsCartOpen } = useCart();
    const { user, logout } = useUser();
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const configs: Record<PlatformType, NavConfig> = {
        food: {
            links: [
                { name: 'Restaurants', path: '/' },
                { name: 'Offers', path: '/restaurants?filter=offers' },
                { name: 'Partner', path: '/partner-with-us' },
            ],
            cta: 'Login'
        },
        restaurant: {
            links: [
                { name: 'Dashboard', path: '/restaurant' },
                { name: 'Program Landing', path: '/partner-with-us' },
                { name: 'Orders', path: '/restaurant/orders' },
            ],
            cta: 'Store Status',
            isPartner: true
        },
        delivery: {
            links: [
                { name: 'Fleet Home', path: '/delivery' },
                { name: 'Rider Info', path: '/drive-with-us' },
                { name: 'Earnings', path: '/delivery/earnings' },
            ],
            cta: 'Go Offline',
            isPartner: true
        },
        'restaurant-landing': {
            links: [
                { name: 'Benefits', path: '#benefits' },
                { name: 'Process', path: '#process' },
                { name: 'FAQ', path: '#faq' },
            ],
            cta: 'Partner Login',
            authPath: '/restaurant/auth'
        },
        'rider-landing': {
            links: [
                { name: 'Perks', path: '#perks' },
                { name: 'Requirements', path: '#requirements' },
            ],
            cta: 'Rider Login',
            authPath: '/delivery/auth'
        }
    };

    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const config = configs[platform];

    return (
        <>
            <nav className={`sticky top-0 z-50 px-6 py-1.5 border-b transition-all duration-500 ${(platform === 'restaurant-landing')
                ? 'bg-slate-900 border-white/10 shadow-2xl'
                : (platform === 'rider-landing')
                    ? 'bg-white/60 backdrop-blur-2xl border-white/20 shadow-xl'
                    : 'bg-white/80 backdrop-blur-xl border-border/50 shadow-sm'
                }`}>
                <div className="max-w-7xl mx-auto flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-2 group">
                        <img
                            src="/logo.svg"
                            alt="BringBite Logo"
                            className={`h-9 w-auto group-hover:scale-110 transition-transform duration-500 ${(platform === 'restaurant-landing') ? 'brightness-0 invert' : ''
                                }`}
                        />
                        {config.isPartner && (
                            <span className="hidden md:inline-block bg-primary/10 text-primary text-[10px] font-semibold px-3 py-1 rounded-full uppercase tracking-widest border border-primary/5">
                                Partner
                            </span>
                        )}
                    </Link>

                    <div className="hidden md:flex items-center gap-10">
                        {config.links.map((link: NavLink) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                className={`${(platform === 'restaurant-landing') ? 'text-white/90' : 'text-dark'} font-semibold text-[11px] uppercase tracking-[0.15em] hover:text-primary transition-all relative group`}
                            >
                                {link.name}
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary transition-all group-hover:w-full"></span>
                            </Link>
                        ))}

                        {platform === 'food' && (
                            <div className="flex items-center gap-6 border-l border-border pl-10">
                                <button
                                    onClick={() => setIsCartOpen(true)}
                                    className="relative group p-2 hover:bg-slate-50 rounded-xl transition-all"
                                >
                                    <ShoppingCart size={22} className="text-dark group-hover:text-primary transition-colors" />
                                    {cartCount > 0 ? (
                                        <span className="absolute -top-1 -right-1 bg-primary text-white text-[9px] font-semibold w-5 h-5 rounded-full flex items-center justify-center shadow-lg shadow-primary/20 animate-bounce border-2 border-white">
                                            {cartCount}
                                        </span>
                                    ) : (
                                        <span className="absolute -top-1 -right-1 bg-slate-100 text-slate-400 text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-white">
                                            0
                                        </span>
                                    )}
                                </button>

                                {user ? (
                                    <Link to="/profile" className="flex items-center gap-3 group">
                                        <div className="hidden lg:block text-left">
                                            <p className="text-[9px] font-bold text-muted uppercase tracking-widest leading-none mb-1">Welcome</p>
                                            <p className="text-xs font-bold text-dark leading-none">{user.name.split(' ')[0]}</p>
                                        </div>
                                    </Link>
                                ) : (
                                    <Link to="/auth">
                                        <Button variant="primary" className="py-2.5 px-6 rounded-2xl text-[10px] font-bold uppercase tracking-widest shadow-xl shadow-primary/10">
                                            Sign In
                                        </Button>
                                    </Link>
                                )}
                            </div>
                        )}

                        {platform !== 'food' && (
                            <div className="flex items-center gap-6">
                                {platform !== 'restaurant' && platform !== 'delivery' && (
                                    <Link to={config.authPath || '/auth'}>
                                        <Button
                                            variant="primary"
                                            className={`py-3 px-8 rounded-2xl text-[11px] font-semibold uppercase tracking-widest shadow-2xl transition-all ${(platform === 'restaurant-landing' || platform === 'rider-landing')
                                                ? 'shadow-primary/30 border-transparent'
                                                : 'shadow-primary/5'
                                                }`}
                                        >
                                            {config.cta}
                                        </Button>
                                    </Link>
                                )}

                                {user && config.isPartner && (
                                    <div className="relative profile-dropdown">
                                        <button
                                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                                            className="flex items-center gap-3 group ml-2 p-1.5 rounded-2xl hover:bg-white/5 transition-all border border-transparent hover:border-white/10"
                                        >
                                            <div className="hidden lg:block text-right mr-1">
                                                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Store Owner</p>
                                                <p className={`text-xs font-bold leading-none ${platform === 'restaurant-landing' ? 'text-white' : 'text-slate-900'}`}>
                                                    {user.name.toLowerCase().startsWith('the ') ? user.name.split(' ')[1] : user.name.split(' ')[0]}
                                                </p>
                                            </div>
                                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center border border-primary/20 group-hover:bg-primary group-hover:text-white transition-all">
                                                <User size={18} className="text-primary group-hover:text-white transition-colors" />
                                            </div>
                                        </button>

                                        <AnimatePresence>
                                            {isProfileOpen && (
                                                <>
                                                    <motion.div
                                                        initial={{ opacity: 0 }}
                                                        animate={{ opacity: 1 }}
                                                        exit={{ opacity: 0 }}
                                                        className="fixed inset-0 z-[60]"
                                                        onClick={() => setIsProfileOpen(false)}
                                                    />
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                                        animate={{ opacity: 1, scale: 1, y: 0 }}
                                                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                        className="absolute right-0 mt-3 w-64 bg-white rounded-[2rem] shadow-2xl border border-slate-100 p-3 z-[70] overflow-hidden"
                                                    >
                                                        <div className="p-5 border-b border-slate-50 mb-2">
                                                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.2em] mb-1">Account</p>
                                                            <h4 className="font-bold text-slate-900 text-sm">{user.name}</h4>
                                                            <p className="text-slate-500 text-[10px] font-medium truncate">{user.email}</p>
                                                        </div>

                                                        <div className="space-y-1">
                                                            {[
                                                                { name: 'Restaurant Profile', icon: User, path: '/restaurant/settings' },
                                                                { name: 'Operational Settings', icon: SettingsIcon, path: '/restaurant/settings' },
                                                                { name: 'Get Support', icon: HelpCircle, path: '#' },
                                                            ].map((item) => (
                                                                <Link
                                                                    key={item.name}
                                                                    to={item.path}
                                                                    onClick={() => setIsProfileOpen(false)}
                                                                    className="flex items-center gap-3 p-3.5 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-all group"
                                                                >
                                                                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all text-slate-500 group-hover:text-primary">
                                                                        <item.icon size={16} />
                                                                    </div>
                                                                    <span className="text-[11px] font-bold uppercase tracking-widest">{item.name}</span>
                                                                </Link>
                                                            ))}

                                                            <button
                                                                onClick={() => {
                                                                    logout();
                                                                    setIsProfileOpen(false);
                                                                }}
                                                                className="w-full flex items-center gap-3 p-3.5 rounded-2xl hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition-all group mt-2 pt-4 border-t border-slate-50"
                                                            >
                                                                <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center transition-all text-rose-500">
                                                                    <LogOut size={16} />
                                                                </div>
                                                                <span className="text-[11px] font-bold uppercase tracking-widest">Logout</span>
                                                            </button>
                                                        </div>
                                                    </motion.div>
                                                </>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center gap-2 sm:gap-4 md:hidden">
                        {user && config.isPartner && (
                            <div className="relative profile-dropdown">
                                <button
                                    onClick={() => setIsProfileOpen(!isProfileOpen)}
                                    className="p-1.5 rounded-xl hover:bg-slate-100 transition-all border border-slate-100 flex items-center gap-2"
                                >
                                    <div className="w-8 h-8 sm:w-9 sm:h-9 bg-primary/10 rounded-lg flex items-center justify-center border border-primary/20">
                                        <User size={16} className="text-primary" />
                                    </div>
                                    <span className="text-[10px] font-semibold uppercase tracking-tight text-slate-900 hidden sm:block">
                                        {user.name.toLowerCase().startsWith('the ') ? user.name.split(' ')[1] : user.name.split(' ')[0]}
                                    </span>
                                </button>

                                <AnimatePresence>
                                    {isProfileOpen && (
                                        <>
                                            <motion.div
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="fixed inset-0 z-[60]"
                                                onClick={() => setIsProfileOpen(false)}
                                            />
                                            <motion.div
                                                initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                                exit={{ opacity: 0, scale: 0.95, y: 10 }}
                                                className="absolute right-0 mt-3 w-64 bg-white rounded-[2rem] shadow-2xl border border-slate-100 p-3 z-[70] overflow-hidden"
                                            >
                                                <div className="p-5 border-b border-slate-50 mb-2">
                                                    <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.2em] mb-1">Account</p>
                                                    <h4 className="font-bold text-slate-900 text-sm">{user.name}</h4>
                                                    <p className="text-slate-500 text-[10px] font-medium truncate">{user.email}</p>
                                                </div>

                                                <div className="space-y-1">
                                                    {[
                                                        { name: 'Store Settings', icon: SettingsIcon, path: '/restaurant/settings' },
                                                        { name: 'Get Support', icon: HelpCircle, path: '#' },
                                                    ].map((item) => (
                                                        <Link
                                                            key={item.name}
                                                            to={item.path}
                                                            onClick={() => setIsProfileOpen(false)}
                                                            className="flex items-center gap-3 p-3.5 rounded-2xl hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-all group"
                                                        >
                                                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all text-slate-500 group-hover:text-primary">
                                                                <item.icon size={16} />
                                                            </div>
                                                            <span className="text-[11px] font-bold uppercase tracking-widest">{item.name}</span>
                                                        </Link>
                                                    ))}

                                                    <button
                                                        onClick={() => {
                                                            logout();
                                                            setIsProfileOpen(false);
                                                        }}
                                                        className="w-full flex items-center gap-3 p-3.5 rounded-2xl hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition-all group mt-2 pt-4 border-t border-slate-50"
                                                    >
                                                        <div className="w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center transition-all text-rose-500">
                                                            <LogOut size={16} />
                                                        </div>
                                                        <span className="text-[11px] font-bold uppercase tracking-widest">Logout</span>
                                                    </button>
                                                </div>
                                            </motion.div>
                                        </>
                                    )}
                                </AnimatePresence>
                            </div>
                        )}

                        {platform !== 'food' && platform !== 'restaurant' && platform !== 'delivery' && (
                            <Link to={config.authPath || '/auth'}>
                                <Button
                                    variant="primary"
                                    className="py-2 px-4 rounded-xl text-[9px] font-semibold uppercase tracking-widest"
                                >
                                    {config.cta}
                                </Button>
                            </Link>
                        )}
                        <button
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className={`p-2 rounded-xl transition-colors ${platform === 'restaurant-landing' ? 'text-white hover:bg-white/10' : 'text-dark hover:bg-slate-100'}`}
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                {isMobileMenuOpen ? (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                ) : (
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
                                )}
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Mobile Menu Dropdown */}
                {isMobileMenuOpen && (
                    <div className={`md:hidden pt-4 pb-6 px-6 border-t mt-2 flex flex-col gap-4 animate-in slide-in-from-top duration-300 ${platform === 'restaurant-landing' ? 'bg-slate-900 border-white/10' : 'bg-white border-slate-100'}`}>
                        {config.links.map((link: NavLink) => (
                            <Link
                                key={link.name}
                                to={link.path}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`text-[11px] font-semibold uppercase tracking-widest ${platform === 'restaurant-landing' ? 'text-white/80' : 'text-dark'}`}
                            >
                                {link.name}
                            </Link>
                        ))}
                    </div>
                )}
            </nav>
            <div className="hidden" id="nav-spacer" style={{ height: '52px' }}></div>
        </>
    );
};

export default Navbar;
