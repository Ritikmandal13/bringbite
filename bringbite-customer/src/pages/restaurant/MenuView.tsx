import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from "../../components/layout/component/Navbar";
import RestaurantHeader from "../../pages/restaurant/component/RestaurantHeader";
import CategoryTabs from "../../pages/restaurant/component/CategoryTabs";
import RestaurantOffers from "../../pages/restaurant/component/RestaurantOffers";
import InformationSection from "../../pages/restaurant/component/InformationSection";
import MapSection from "../../pages/restaurant/component/MapSection";
import ReviewsSection from "../../pages/restaurant/component/ReviewsSection";
import SimilarRestaurants from "../../pages/restaurant/component/SimilarRestaurants";
import { MenuProductCard } from "../../components/ui/component/Card";
import CustomizationModal from "../../modals/CustomizationModal";
import SpecialRequestModal from "../../modals/SpecialRequestModal";
import DeliveryPopup from "../../modals/DeliveryPopup";
import FloatingCart from "../../pages/order/component/FloatingCart";
import { useCart } from "../../hooks/useCart";
import Footer from "../../components/layout/component/Footer";
import { Star, Search, ChevronRight, ChevronLeft, Filter, X, Plus, Minus, ReceiptText, Bike } from 'lucide-react';
import restaurantService, { Restaurant, MenuItem as APIMenuItem } from "../../services/restaurant.service";

import { MenuItem } from "../../types";

const MenuView = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();
    const { addToCart, cart, updateQty } = useCart();
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [showMobileSearch, setShowMobileSearch] = useState(false);
    const categoryRefs = useRef<Record<string, HTMLElement | null>>({});

    // API State
    const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
    const [menuItems, setMenuItems] = useState<APIMenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [menuData, setMenuData] = useState<Record<string, MenuItem[]>>({});
    const [activeCategory, setActiveCategory] = useState("Offers");

    // Read category from URL query param
    const urlCategory = new URLSearchParams(location.search).get('category');

    // Fetch restaurant and menu data
    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;
            
            setLoading(true);
            try {
                const restaurantData = await restaurantService.getRestaurantById(id);
                setRestaurant(restaurantData);
                
                // Transform API menu items to match existing MenuItem type
                const transformedMenu: Record<string, MenuItem[]> = {};
                
                const items = restaurantData.menuItems || (restaurantData as any).menu_items || [];
                items.forEach((item: APIMenuItem) => {
                    const categoryName = item.category?.name || (item as any).categories?.name || 'Other';
                    
                    if (!transformedMenu[categoryName]) {
                        transformedMenu[categoryName] = [];
                    }
                    
                    transformedMenu[categoryName].push({
                        id: item.id,
                        name: item.name,
                        description: item.description,
                        price: item.price,
                        originalPrice: undefined,
                        image: item.image || '/images/placeholder-food.jpg',
                        isVeg: item.veg,
                        isBestseller: item.popular,
                        customizable: (item.customizations?.length || (item as any).menu_customizations?.length || 0) > 0,
                    });
                });
                
                setMenuData(transformedMenu);

                // Auto-select category from URL slug
                if (urlCategory && urlCategory !== 'all') {
                    const matchedCategory = Object.keys(transformedMenu).find(
                        catName => catName.toLowerCase().replace(/[^a-z0-9]+/g, '-') === urlCategory
                    );
                    const targetCategory = matchedCategory || Object.keys(transformedMenu)[0] || "Offers";
                    setActiveCategory(targetCategory);
                    if (matchedCategory) {
                        setTimeout(() => {
                            const element = categoryRefs.current[matchedCategory];
                            if (element) {
                                const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
                                window.scrollTo({ top: elementPosition - 150, behavior: 'smooth' });
                            }
                        }, 500);
                    }
                } else {
                    setActiveCategory(Object.keys(transformedMenu)[0] || "Offers");
                }
            } catch (error) {
                console.error('Error fetching restaurant data:', error);
            } finally {
                setLoading(false);
            }
        };
        
        fetchData();
    }, [id]);

    // Modals state
    const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);
    const [showCustomModal, setShowCustomModal] = useState(false);
    const [showSpecialModal, setShowSpecialModal] = useState(false);
    const [showDeliveryPopup, setShowDeliveryPopup] = useState(false);

    // Filter categories based on search
    const filteredMenuData = Object.entries(menuData).reduce((acc, [category, items]) => {
        const filteredItems = items.filter(item =>
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase())
        );
        if (filteredItems.length > 0) {
            acc[category] = filteredItems;
        }
        return acc;
    }, {} as Record<string, MenuItem[]>);

    const handleCategoryClick = (category: string) => {
        setActiveCategory(category);
        if (category === "Offers") {
            window.scrollTo({ top: 450, behavior: 'smooth' });
        } else {
            const element = categoryRefs.current[category];
            if (element) {
                const navHeight = 130;
                const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
                window.scrollTo({
                    top: elementPosition - navHeight - 20,
                    behavior: "smooth"
                });
            }
        }
    };

    const handleAddClick = (product: MenuItem) => {
        setSelectedProduct(product);
        if (product.customizable) {
            setShowCustomModal(true);
        } else {
            addToCart({ ...product, qty: 1, note: '', restaurantId: restaurantDisplay.id });
        }
    };

    const getItemQuantity = (itemId: string | number) => {
        const cartItem = cart.find(ci => ci.id === itemId);
        return cartItem?.qty || 0;
    };

    const allCategories = ["Offers", ...Object.keys(menuData)];

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-gray-600 font-semibold">Loading menu...</p>
                </div>
            </div>
        );
    }

    // Restaurant not found
    if (!restaurant) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Restaurant not found</h2>
                    <button onClick={() => navigate('/restaurants')} className="text-primary font-semibold">
                        Back to restaurants
                    </button>
                </div>
            </div>
        );
    }

    // Use real restaurant data from backend
    const restaurantDisplay = restaurant ? {
        id: restaurant.id,
        name: restaurant.businessName,
        logo: restaurant.profileImage || '/logo.svg',
        bannerImage: restaurant.bannerImage || '/images/thali.png',
        featuredMeal: restaurant.bannerImage || '/images/thali.png',
        cuisines: restaurant.cuisines?.split(',').map(c => c.trim()) || ['Indian', 'North Indian'],
        rating: restaurant.rating || 4.5,
        reviews: restaurant.reviewsCount || 100,
        deliveryTime: restaurant.minDeliveryTime || 30,
        minOrder: `₹${restaurant.minOrderAmount || 150}`,
        address: restaurant.address,
        city: restaurant.city,
        state: restaurant.state,
        pincode: restaurant.pincode,
        phone: restaurant.phone || '',
        latitude: restaurant.latitude || 0,
        longitude: restaurant.longitude || 0
    } : null;

    if (!restaurantDisplay) return null;

    return (
        <div className="min-h-screen bg-[#FAFAFA]">
            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100">
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center">
                            <ChevronLeft size={24} className="text-[#03081F]" />
                        </button>
                        <img src="/logo.svg" alt="BringBite" className="h-8" />
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setShowMobileSearch(!showMobileSearch)}
                            className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center"
                        >
                            <Search size={20} className="text-[#03081F]" />
                        </button>
                    </div>
                </div>

                {/* Mobile Search Bar */}
                <AnimatePresence>
                    {showMobileSearch && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="px-4 pb-3 overflow-hidden"
                        >
                            <div className="flex items-center bg-gray-100 rounded-xl px-4 py-3">
                                <Search size={18} className="text-gray-400 mr-3" />
                                <input
                                    type="text"
                                    placeholder="Search in menu..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="flex-1 bg-transparent text-sm focus:outline-none"
                                    autoFocus
                                />
                                {searchQuery && (
                                    <button onClick={() => setSearchQuery('')}>
                                        <X size={18} className="text-gray-400" />
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Desktop Navbar */}
            <div className="hidden md:block">
                <Navbar onChangeLocation={() => setShowDeliveryPopup(true)} />
            </div>

            {/* Mobile Restaurant Hero - Premium Immersive Design */}
            <div className="md:hidden pt-[56px]">
                <div className="relative h-[280px] w-full bg-[#03081F]">
                    {/* Immersive Background */}
                    <img
                        src={restaurantDisplay.featuredMeal || restaurantDisplay.bannerImage}
                        alt={restaurantDisplay.name}
                        className="absolute inset-0 w-full h-full object-cover opacity-80"
                    />

                    {/* Dark gradient overlays for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#03081F] via-[#03081F]/50 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#03081F]/60 to-transparent" />

                    {/* Content Layer */}
                    <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end gap-4 z-10">
                        {/* Elegant Logo Box */}
                        <div className="w-[84px] h-[84px] bg-white rounded-2xl p-1.5 shadow-2xl shrink-0 border border-white/20 transform translate-y-2">
                            <div className="w-full h-full bg-slate-50 rounded-xl overflow-hidden flex items-center justify-center">
                                <img src={restaurantDisplay.logo} alt="Logo" className="w-full h-full object-contain" />
                            </div>
                        </div>

                        {/* Text Content */}
                        <div className="flex-1 pb-1">
                            <div className="flex items-center gap-2 mb-1.5">
                                <h1 className="text-[26px] font-black text-white font-bold text-white mb-2 leading-none drop-shadow-md tracking-tight">{restaurantDisplay.name}</h1>
                                <div className="bg-emerald-500/20 backdrop-blur-md border border-emerald-500/30 px-2 py-0.5 rounded flex items-center gap-1">
                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    <span className="text-white text-[9px] font-black uppercase tracking-widest hidden sm:inline-block">Open</span>
                                </div>
                            </div>

                            <p className="text-white/80 text-xs font-semibold mb-3 truncate pr-2">
                                {restaurantDisplay.cuisines?.join(' • ')}
                            </p>

                            {/* Floating Information Badges */}
                            <div className="flex items-center gap-2 flex-wrap">
                                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md rounded-lg px-2.5 py-1.5 border border-white/10 shadow-sm">
                                    <Star size={12} className="fill-[#FF8A00] text-[#FF8A00]" />
                                    <span className="text-white text-xs font-bold leading-none mt-0.5">{restaurantDisplay.rating}</span>
                                    <span className="text-white/60 text-[10px] uppercase font-bold tracking-wider leading-none mt-0.5">({restaurantDisplay.reviews})</span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md rounded-lg px-2.5 py-1.5 border border-white/10 shadow-sm">
                                    <Bike size={12} className="text-white/90" />
                                    <span className="text-white text-xs font-bold leading-none mt-0.5">{restaurantDisplay.deliveryTime}m</span>
                                </div>
                                <div className="flex items-center gap-1.5 bg-white/10 backdrop-blur-md rounded-lg px-2.5 py-1.5 border border-white/10 shadow-sm">
                                    <ReceiptText size={12} className="text-white/90" />
                                    <span className="text-white text-xs font-bold leading-none mt-0.5">{restaurantDisplay.minOrder}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Category Pills */}
            <div className="md:hidden sticky top-[60px] z-40 bg-white border-b border-gray-100">
                <div className="overflow-x-auto scrollbar-hide">
                    <div className="flex gap-2 px-4 py-3" style={{ width: 'max-content' }}>
                        {allCategories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => handleCategoryClick(cat)}
                                className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${activeCategory === cat
                                    ? 'bg-[#028643] text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Desktop Header */}
            <div className="hidden md:block pt-6">
                <RestaurantHeader
                    restaurant={restaurantDisplay}
                    onSearch={setSearchQuery}
                />
            </div>

            {/* Main Content */}
            <main className="max-w-[1400px] mx-auto px-4 md:px-6 pb-32 md:pb-20 md:flex gap-12 items-start mt-4 md:mt-12">
                {/* Left Sidebar Menu - Desktop only */}
                <aside className="w-72 shrink-0 sticky top-[160px] hidden lg:block">
                    <CategoryTabs
                        categories={allCategories}
                        activeCategory={activeCategory}
                        onCategoryChange={handleCategoryClick}
                    />
                </aside>

                {/* Main Menu Content */}
                <div className="flex-1 min-w-0">
                    {/* Desktop Search & Breadcrumb */}
                    <div className="hidden md:flex flex-col gap-6 mb-10">
                        <motion.div
                            animate={{
                                boxShadow: isSearchFocused
                                    ? '0 8px 30px rgba(255, 138, 0, 0.15)'
                                    : '0 4px 20px rgba(0, 0, 0, 0.05)'
                            }}
                            className={`relative bg-white rounded-2xl border-2 transition-all duration-300 ${isSearchFocused ? 'border-[#FF8A00]' : 'border-gray-100'
                                }`}
                        >
                            <Search
                                className={`absolute left-5 top-1/2 -translate-y-1/2 transition-colors ${isSearchFocused ? 'text-[#FF8A00]' : 'text-gray-400'
                                    }`}
                                size={20}
                            />
                            <input
                                type="text"
                                placeholder="Search dishes, cuisines..."
                                onFocus={() => setIsSearchFocused(true)}
                                onBlur={() => setIsSearchFocused(false)}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-14 pr-6 py-4 rounded-2xl bg-transparent focus:outline-none font-medium text-[#1E1E1E] placeholder:text-gray-400"
                            />
                            <button className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                                <Filter size={18} className="text-gray-500" />
                            </button>
                        </motion.div>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <span className="text-gray-400 text-sm">Home</span>
                                <ChevronRight size={14} className="text-gray-300" />
                                <span className="text-gray-400 text-sm">{restaurantDisplay.name}</span>
                                <ChevronRight size={14} className="text-gray-300" />
                                <span className="font-bold text-[#1E1E1E]">Menu</span>
                            </div>
                            <p className="text-sm text-gray-500">
                                <span className="font-bold text-[#1E1E1E]">{Object.values(menuData).flat().length}</span> items available
                            </p>
                        </div>
                    </div>

                    {/* Offers Section */}
                    <div ref={el => { categoryRefs.current["Offers"] = el; }}>
                        <RestaurantOffers restaurant={restaurantDisplay} />
                    </div>

                    {/* Categorized Menu */}
                    {Object.entries(filteredMenuData).map(([category, items], categoryIndex) => (
                        <motion.section
                            key={category}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: categoryIndex * 0.1 }}
                            className="mb-8 md:mb-16 scroll-mt-32 md:scroll-mt-48"
                            ref={el => { categoryRefs.current[category] = el; }}
                        >
                            {/* Category header */}
                            <div className="flex items-center gap-3 mb-4 md:mb-6">
                                <div className="w-1 md:w-1.5 h-6 md:h-8 rounded-full bg-gradient-to-b from-[#FF8A00] to-[#FF6B00]" />
                                <h2 className="text-lg md:text-2xl font-black text-[#1E1E1E]">{category}</h2>
                                <div className="h-px flex-1 bg-gradient-to-r from-gray-200 to-transparent hidden md:block" />
                                <span className="text-xs md:text-sm text-gray-500 font-medium">{items.length} items</span>
                            </div>

                            {/* Mobile Menu Items */}
                            <div className="md:hidden space-y-3">
                                {items.map((item) => {
                                    const qty = getItemQuantity(item.id);
                                    return (
                                        <motion.div
                                            key={item.id}
                                            className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100"
                                        >
                                            <div className="flex gap-3">
                                                {/* Image */}
                                                <div className="w-24 h-24 rounded-xl overflow-hidden shrink-0 relative">
                                                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                                    {item.isBestseller && (
                                                        <div className="absolute top-1 left-1 bg-[#FF8A00] text-white text-[8px] font-bold px-1.5 py-0.5 rounded">
                                                            BESTSELLER
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                                    <div>
                                                        <div className="flex items-start gap-2 mb-1">
                                                            {/* Veg/Non-veg indicator */}
                                                            <div className={`w-4 h-4 border-2 ${item.isVeg ? 'border-green-500' : 'border-red-500'} rounded-sm flex items-center justify-center mt-0.5`}>
                                                                <div className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
                                                            </div>
                                                            <h3 className="font-bold text-[#03081F] text-sm leading-tight line-clamp-2">{item.name}</h3>
                                                        </div>
                                                        <p className="text-gray-500 text-xs line-clamp-2 mb-2">{item.description}</p>
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-bold text-[#03081F]">₹{item.price}</span>
                                                            {item.originalPrice && (
                                                                <span className="text-gray-400 text-sm line-through">₹{item.originalPrice}</span>
                                                            )}
                                                        </div>

                                                        {/* Add button */}
                                                        {qty === 0 ? (
                                                            <button
                                                                onClick={() => handleAddClick(item)}
                                                                className="bg-[#028643] text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-1 hover:bg-[#027338] transition-colors"
                                                            >
                                                                <Plus size={14} />
                                                                ADD
                                                            </button>
                                                        ) : (
                                                            <div className="flex items-center gap-2 bg-[#028643] rounded-xl">
                                                                <button
                                                                    onClick={() => updateQty(item.id, -1)}
                                                                    className="w-8 h-8 flex items-center justify-center text-white"
                                                                >
                                                                    <Minus size={14} />
                                                                </button>
                                                                <span className="text-white font-bold text-sm min-w-[20px] text-center">{qty}</span>
                                                                <button
                                                                    onClick={() => updateQty(item.id, 1)}
                                                                    className="w-8 h-8 flex items-center justify-center text-white"
                                                                >
                                                                    <Plus size={14} />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {item.customizable && (
                                                <p className="text-[#FF8A00] text-xs font-medium mt-2 pl-[108px]">Customizable</p>
                                            )}
                                        </motion.div>
                                    );
                                })}
                            </div>

                            {/* Desktop Menu Items Grid */}
                            <div className="hidden md:grid md:grid-cols-2 gap-5">
                                {items.map((item, itemIndex) => {
                                    const cartItem = cart.find(ci => ci.id === item.id);
                                    return (
                                        <motion.div
                                            key={item.id}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: itemIndex * 0.05 }}
                                        >
                                            <MenuProductCard
                                                {...item}
                                                quantity={cartItem?.qty || 0}
                                                onAdd={() => handleAddClick(item)}
                                                onIncrement={() => updateQty(item.id, 1)}
                                                onDecrement={() => updateQty(item.id, -1)}
                                            />
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </motion.section>
                    ))}

                    {searchQuery && Object.keys(filteredMenuData).length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="py-20 text-center"
                        >
                            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gray-100 flex items-center justify-center">
                                <Search size={32} className="text-gray-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-400 mb-2">No items found</h3>
                            <p className="text-gray-500">Try searching for something else</p>
                        </motion.div>
                    )}
                </div>
            </main>

            <InformationSection restaurant={restaurantDisplay} />
            <MapSection restaurant={restaurantDisplay} />
            <ReviewsSection restaurant={restaurantDisplay} />
            <SimilarRestaurants 
                onRestaurantClick={(res: any) => navigate(`/menu/${res.id}`)} 
                currentRestaurantCuisines={restaurantDisplay.cuisines}
            />

            <CustomizationModal
                isOpen={showCustomModal}
                onClose={() => setShowCustomModal(false)}
                product={selectedProduct}
                onNext={() => {
                    setShowCustomModal(false);
                    setShowSpecialModal(true);
                }}
            />

            <SpecialRequestModal
                isOpen={showSpecialModal}
                onClose={() => setShowSpecialModal(false)}
                product={selectedProduct}
                onAdd={(instructions: string) => {
                    if (selectedProduct) {
                        addToCart({ ...selectedProduct, qty: 1, note: instructions, restaurantId: restaurantDisplay.id });
                    }
                    setShowSpecialModal(false);
                }}
            />

            <DeliveryPopup
                isOpen={showDeliveryPopup}
                onClose={() => setShowDeliveryPopup(false)}
                onComplete={({ method, postcode }: { method: string; postcode: string | null }) => {
                    console.log('Delivery method selected:', method, postcode);
                    setShowDeliveryPopup(false);
                }}
                minimumOrder={150}
                currency="₹"
            />

            <FloatingCart />
            <div className="hidden md:block">
                <Footer />
            </div>
        </div>
    );
};

export default MenuView;
