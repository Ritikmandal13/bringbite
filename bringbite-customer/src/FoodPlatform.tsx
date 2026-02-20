import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import DealsCarousel from './components/DealsCarousel';
import PopularCategories from './components/PopularCategories';
import PopularRestaurants from './components/PopularRestaurants';
import AppDownloadSection from './components/AppDownloadSection';
import PartnerCTAs from './components/PartnerCTAs';
import KnowMoreSection from './components/KnowMoreSection';
import StatsSection from './components/StatsSection';
import DeliveryPopup from './modals/DeliveryPopup';
import FloatingCart from './components/FloatingCart';
import Footer from './components/Footer';

const FoodPlatform = () => {
    const navigate = useNavigate();
    const [showDeliveryPopup, setShowDeliveryPopup] = useState(false);
    const [userPostcode, setUserPostcode] = useState('');
    const [deliveryMethod, setDeliveryMethod] = useState(null);

    const handleOrderNow = () => {
        setShowDeliveryPopup(true);
    };

    const handleDeliveryComplete = ({ method, postcode }) => {
        setDeliveryMethod(method);
        if (postcode) {
            setUserPostcode(postcode);
        }
        navigate('/restaurants');
    };

    const handleDealClick = (deal) => {
    };

    const handleCategoryClick = (category) => {
        navigate(`/restaurants?category=${category.name}`);
    };

    const handleRestaurantClick = (restaurant) => {
        navigate(`/menu/${restaurant.id}`);
    };

    return (
        <div className="min-h-screen bg-white pt-2 md:pt-4">
            <Navbar platform="food" onChangeLocation={handleOrderNow} />

            <HeroSection
                onOrderNow={handleOrderNow}
                onPostcodeSubmit={handleDeliveryComplete}
            />

            <DealsCarousel onDealClick={handleDealClick} />

            <PopularCategories onCategoryClick={handleCategoryClick} />

            <PopularRestaurants onRestaurantClick={handleRestaurantClick} />

            <AppDownloadSection />

            <PartnerCTAs />

            <KnowMoreSection />

            <StatsSection />

            <DeliveryPopup
                isOpen={showDeliveryPopup}
                onClose={() => setShowDeliveryPopup(false)}
                onComplete={handleDeliveryComplete}
                minimumOrder={150}
                currency="₹"
            />

            <FloatingCart />
            <Footer />
        </div>
    );
};

export default FoodPlatform;

