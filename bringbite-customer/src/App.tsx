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
          </Routes>
        </Router>
      </CartProvider>
    </UserProvider>
  );
}

export default App;
