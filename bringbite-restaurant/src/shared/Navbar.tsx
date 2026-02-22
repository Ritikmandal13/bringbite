import { Link, useLocation } from 'react-router-dom';
import { LogIn, LayoutDashboard } from 'lucide-react';
import { useAppSelector } from '../store/hooks';

interface NavbarProps {
    platform?: string;
    hideLoginButton?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ platform = 'restaurant', hideLoginButton = false }) => {
    const location = useLocation();
    const { isAuthenticated } = useAppSelector(state => state.auth);
    const isAuthPage = location.pathname === '/auth';

    // Handle both 'restaurant' and 'restaurant-landing' platforms
    const isRestaurantPlatform = platform === 'restaurant' || platform === 'restaurant-landing';
    const isDeliveryPlatform = platform === 'delivery' || platform === 'rider-landing';

    // Don't show login button if explicitly hidden or on auth page
    const shouldShowLoginButton = !hideLoginButton && !isAuthPage;

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 backdrop-blur-lg bg-white/95">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-14 items-center">
                    <Link to="/" className="flex items-center gap-2 group">
                        <img src="/logo.svg" alt="BringBite" className="h-10 sm:h-12 group-hover:scale-105 transition-transform" />
                    </Link>
                    <div className="flex items-center gap-4">
                        {isRestaurantPlatform && shouldShowLoginButton && (
                            isAuthenticated ? (
                                <Link
                                    to="/manage"
                                    className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg bg-slate-900 text-white font-semibold text-xs sm:text-sm uppercase tracking-wider hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 group"
                                >
                                    <LayoutDashboard size={14} className="group-hover:rotate-12 transition-transform" />
                                    <span>Dashboard</span>
                                </Link>
                            ) : (
                                <Link
                                    to="/auth"
                                    className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg bg-primary text-white font-semibold text-xs sm:text-sm uppercase tracking-wider hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 group"
                                >
                                    <LogIn size={14} className="group-hover:translate-x-0.5 transition-transform" />
                                    <span>Partner Login</span>
                                </Link>
                            )
                        )}
                        {isDeliveryPlatform && shouldShowLoginButton && (
                            <Link
                                to="/auth"
                                className="inline-flex items-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg bg-primary text-white font-semibold text-xs sm:text-sm uppercase tracking-wider hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 group"
                            >
                                <LogIn size={14} className="group-hover:translate-x-0.5 transition-transform" />
                                <span>Rider Login</span>
                            </Link>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
