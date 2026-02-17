// Main entry point. We're splitting this into 4 main pillars: Customer, Restaurant, Rider, and Admin.
// Keeping everything under one Router for now, but might need to lazy load some of these bigger platforms later.

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import FoodPlatform from './platforms/food/FoodPlatform';
import MenuView from './platforms/food/MenuView';
import RestaurantPlatform from './platforms/restaurant/RestaurantPlatform';
import DeliveryPlatform from './platforms/delivery/DeliveryPlatform';
import AdminPlatform from './platforms/admin/AdminPlatform';
import CheckoutView from './platforms/food/CheckoutView';
import RestaurantListingView from './platforms/food/RestaurantListingView';
import AuthView from './platforms/food/AuthView';
import ProfileView from './platforms/food/ProfileView';
import OrderTrackingView from './platforms/food/OrderTrackingView';
import RestaurantRegistrationView from './platforms/restaurant/RestaurantRegistrationView';
import RiderRegistrationView from './platforms/delivery/RiderRegistrationView';
import { CartProvider } from './context/CartContext';
import { UserProvider } from './context/UserContext';
import ScrollToTop from './components/ScrollToTop';
import CartMenu from './platforms/food/components/CartMenu';
import RestaurantAuthView from './platforms/restaurant/RestaurantAuthView';
import RiderAuthView from './platforms/delivery/RiderAuthView';

function App() {
  return (
    // Wrappers are getting a bit deep, but they're global so it's fine for now.
    <UserProvider>
      <CartProvider>
        <Router>
          <ScrollToTop />
          <CartMenu />
          <Routes>
            {/* Landing on /food by default since it's the primary consumer app */}
            <Route path="/" element={<Navigate to="/food" replace />} />

            {/* --- CUSTOMER FLOW --- */}
            <Route path="/food" element={<FoodPlatform />} />
            <Route path="/restaurants" element={<RestaurantListingView />} />
            <Route path="/menu/:id" element={<MenuView />} />
            <Route path="/checkout" element={<CheckoutView />} />
            <Route path="/auth" element={<AuthView />} />
            <Route path="/profile" element={<ProfileView />} />
            <Route path="/order-tracking/:orderId" element={<OrderTrackingView />} />

            {/* Onboarding for Partners */}
            <Route path="/partner-with-us" element={<RestaurantRegistrationView />} />
            <Route path="/drive-with-us" element={<RiderRegistrationView />} />

            {/* --- RESTAURANT FLOW --- */}
            <Route path="/restaurant/auth" element={<RestaurantAuthView />} />
            <Route path="/restaurant/*" element={<RestaurantPlatform />} />

            {/* --- RIDER FLOW --- */}
            <Route path="/delivery/auth" element={<RiderAuthView />} />
            <Route path="/delivery/*" element={<DeliveryPlatform />} />

            {/* --- ADMIN PANEL --- */}
            <Route path="/admin/*" element={<AdminPlatform />} />
          </Routes>
        </Router>
      </CartProvider>
    </UserProvider>
  );
}

export default App;
