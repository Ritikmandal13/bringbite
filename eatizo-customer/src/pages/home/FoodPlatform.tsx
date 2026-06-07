import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from "../../components/layout/component/Navbar";
import HeroSection from "../../pages/home/component/HeroSection";
import DealsCarousel from "../../pages/home/component/DealsCarousel";
import PopularCategories from "../../pages/home/component/PopularCategories";
import TiffinPromoSection from "../../pages/home/component/TiffinPromoSection";
import PopularRestaurants from "../../pages/home/component/PopularRestaurants";
import AppDownloadSection from "../../pages/home/component/AppDownloadSection";
import PartnerCTAs from "../../pages/home/component/PartnerCTAs";
import KnowMoreSection from "../../pages/home/component/KnowMoreSection";
import StatsSection from "../../pages/home/component/StatsSection";
import DeliveryPopup from "../../modals/DeliveryPopup";
import FloatingCart from "../../pages/order/component/FloatingCart";
import Footer from "../../components/layout/component/Footer";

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

            <TiffinPromoSection />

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

