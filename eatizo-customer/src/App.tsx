import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import FoodPlatform from './pages/home/FoodPlatform';
import MenuView from './pages/restaurant/MenuView';
import CheckoutView from './pages/order/CheckoutView';
import RestaurantListingView from './pages/restaurant/RestaurantListingView';
import AuthView from './pages/auth/AuthView';
import ProfileView from './pages/profile/ProfileView';
import OrderTrackingView from './pages/order/OrderTrackingView';
import ScrollToTop from "./utils/ScrollToTop";
import CartMenu from "./pages/order/component/CartMenu";
import { useEffect } from 'react';
import TiffinsView from './pages/tiffin/TiffinsView';
import TiffinDetailView from './pages/tiffin/TiffinDetailView';
import AuthRequiredModal from './modals/AuthRequiredModal';
import LocationModal from './modals/LocationModal';
import { useLocationStore } from './hooks/useLocationStore';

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
  const { address, modalDismissed, openLocationModal } = useLocationStore();

  // Prompt for location immediately on first load if it isn't set and hasn't been dismissed
  useEffect(() => {
    if (!address && !modalDismissed) {
      openLocationModal();
    }
  }, [address, modalDismissed, openLocationModal]);

  return (
    <Router>
      <ScrollToTop />
      <CartMenu />
      <AuthRequiredModal />
      <LocationModal />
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
        <Route path="/tiffins" element={<TiffinsView />} />
        <Route path="/tiffin/:id" element={<TiffinDetailView />} />
      </Routes>
    </Router>
  );
}

export default App;
