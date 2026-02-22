import { useState } from 'react';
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

    const handleOrderNow = () => {
        setShowDeliveryPopup(true);
    };

    const handleDeliveryComplete = ({ method, postcode }: { method: string; postcode: string | null }) => {
        console.log('Delivery details:', { method, postcode });
        navigate('/restaurants');
    };

    const handleDealClick = (deal: any) => {
        console.log('Deal clicked', deal);
    };

    const handleCategoryClick = (category: any) => {
        navigate(`/restaurants?category=${category.name}`);
    };

    const handleRestaurantClick = (restaurant: any) => {
        navigate(`/menu/${restaurant.id}`);
    };

    return (
        <div className="min-h-screen bg-white pt-2 md:pt-4">
            <Navbar onChangeLocation={handleOrderNow} />

            <HeroSection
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

