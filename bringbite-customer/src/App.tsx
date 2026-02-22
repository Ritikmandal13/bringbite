import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import FoodPlatform from './FoodPlatform';
import MenuView from './MenuView';
import CheckoutView from './CheckoutView';
import RestaurantListingView from './RestaurantListingView';
import AuthView from './AuthView';
import ProfileView from './ProfileView';
import OrderTrackingView from './OrderTrackingView';
import { CartProvider } from './context/CartContext';
import { UserProvider } from './context/UserContext';
import ScrollToTop from './shared/ScrollToTop';
import CartMenu from './components/CartMenu';
import { useEffect } from 'react';

// Component to redirect to external restaurant registration
const PartnerRedirect = () => {
  useEffect(() => {
    // Redirect to restaurant app registration page
    const restaurantUrl = import.meta.env.VITE_RESTAURANT_URL || 'http://localhost:5174';
    window.location.href = `${restaurantUrl}/register`;
  }, []);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 font-semibold">Redirecting to Partner Portal...</p>
      </div>
    </div>
  );
};

// Component to redirect to delivery app registration
const DeliveryRedirect = () => {
  useEffect(() => {
    // Redirect to delivery app registration page
    const deliveryUrl = import.meta.env.VITE_DELIVERY_URL || 'http://localhost:5175';
    window.location.href = `${deliveryUrl}/register`;
  }, []);
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600 font-semibold">Redirecting to Rider Portal...</p>
      </div>
    </div>
  );
};

function App() {
  return (
    <UserProvider>
      <CartProvider>
        <Router>
          <ScrollToTop />
          <CartMenu />
          <Routes>
            <Route path="/" element={<FoodPlatform />} />
            <Route path="/restaurants" element={<RestaurantListingView />} />
            <Route path="/menu/:id" element={<MenuView />} />
            <Route path="/checkout" element={<CheckoutView />} />
            <Route path="/auth" element={<AuthView />} />
            <Route path="/profile" element={<ProfileView />} />
            <Route path="/order-tracking/:orderId" element={<OrderTrackingView />} />
            <Route path="/partner-with-us" element={<PartnerRedirect />} />
            <Route path="/drive-with-us" element={<DeliveryRedirect />} />
          </Routes>
        </Router>
      </CartProvider>
    </UserProvider>
  );
}

export default App;
