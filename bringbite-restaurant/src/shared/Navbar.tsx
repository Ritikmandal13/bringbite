import { Link, useLocation } from 'react-router-dom';
import { LogIn } from 'lucide-react';

interface NavbarProps {
    platform?: string;
    hideLoginButton?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ platform = 'restaurant', hideLoginButton = false }) => {
    const location = useLocation();
    const isAuthPage = location.pathname === '/auth';
    
    // Handle both 'restaurant' and 'restaurant-landing' platforms
    const isRestaurantPlatform = platform === 'restaurant' || platform === 'restaurant-landing';
    const isDeliveryPlatform = platform === 'delivery' || platform === 'rider-landing';
    
    // Don't show login button if explicitly hidden or on auth page
    const shouldShowLoginButton = !hideLoginButton && !isAuthPage;

    return (
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 backdrop-blur-lg bg-white/95">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-20 items-center">
                    <Link to="/" className="flex items-center gap-2 group">
                        <img src="/logo.svg" alt="BringBite" className="h-12 sm:h-14 group-hover:scale-105 transition-transform" />
                    </Link>
                    <div className="flex items-center gap-4">
                        {isRestaurantPlatform && shouldShowLoginButton && (
                            <Link
                                to="/auth"
                                className="inline-flex items-center gap-2 px-5 sm:px-8 py-3 sm:py-3.5 rounded-xl bg-primary text-white font-semibold text-sm sm:text-base uppercase tracking-wider hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 group"
                            >
                                <LogIn size={18} className="group-hover:translate-x-0.5 transition-transform" />
                                <span>Partner Login</span>
                            </Link>
                        )}
                        {isDeliveryPlatform && shouldShowLoginButton && (
                            <Link
                                to="/auth"
                                className="inline-flex items-center gap-2 px-5 sm:px-8 py-3 sm:py-3.5 rounded-xl bg-primary text-white font-semibold text-sm sm:text-base uppercase tracking-wider hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 group"
                            >
                                <LogIn size={18} className="group-hover:translate-x-0.5 transition-transform" />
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
