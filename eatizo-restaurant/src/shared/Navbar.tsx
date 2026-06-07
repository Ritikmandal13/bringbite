import { Link, useLocation } from 'react-router-dom';
import { LogIn, Menu } from 'lucide-react';

interface NavbarProps {
    platform?: string;
    hideLoginButton?: boolean;
    onMenuClick?: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ platform = 'restaurant', hideLoginButton = false, onMenuClick }) => {
    const location = useLocation();
    const isAuthPage = location.pathname === '/auth';

    // Handle both 'restaurant' and 'restaurant-landing' platforms
    const isRestaurantPlatform = platform === 'restaurant' || platform === 'restaurant-landing';
    const isDeliveryPlatform = platform === 'delivery' || platform === 'rider-landing';
    const isLanding = platform === 'restaurant-landing' || platform === 'rider-landing';

    // Don't show login button if explicitly hidden or on auth page
    const shouldShowLoginButton = !hideLoginButton && !isAuthPage;

    return (
        <nav className="sticky top-0 z-50 transition-all duration-300 bg-white/95 backdrop-blur-xl border-b border-slate-100 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-3 group">
                        <img src="/logo.svg" alt="BringBite" className="h-10 sm:h-12 group-hover:scale-105 transition-transform" />
                    </Link>

                    {/* Right Side */}
                    <div className="flex items-center gap-3">
                        {isLanding && (
                            <div className="hidden md:flex items-center gap-6 mr-4">
                                <a href="#register-form" className="text-xs font-semibold uppercase tracking-wider transition-colors text-slate-500 hover:text-slate-900">
                                    Register
                                </a>
                                <a href="#benefits" className="text-xs font-semibold uppercase tracking-wider transition-colors text-slate-500 hover:text-slate-900">
                                    Benefits
                                </a>
                                <a href="#steps" className="text-xs font-semibold uppercase tracking-wider transition-colors text-slate-500 hover:text-slate-900">
                                    How it Works
                                </a>
                            </div>
                        )}

                        {isRestaurantPlatform && shouldShowLoginButton && (
                            <Link
                                to="/auth"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-xs uppercase tracking-wider transition-all group bg-primary text-white hover:bg-primary/90 shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30"
                            >
                                <LogIn size={14} className="group-hover:translate-x-0.5 transition-transform" />
                                <span>Partner Login</span>
                            </Link>
                        )}
                        {isDeliveryPlatform && shouldShowLoginButton && (
                            <Link
                                to="/auth"
                                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-white font-semibold text-xs uppercase tracking-wider hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 group"
                            >
                                <LogIn size={14} className="group-hover:translate-x-0.5 transition-transform" />
                                <span>Rider Login</span>
                            </Link>
                        )}
                        {onMenuClick && (
                            <button
                                onClick={onMenuClick}
                                className="lg:hidden p-2 transition-colors ml-1 text-slate-800 hover:text-primary"
                            >
                                <Menu size={24} />
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
