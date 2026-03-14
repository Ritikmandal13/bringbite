import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
    Utensils, TrendingUp, Users, ShieldCheck,
    CheckCircle2, Store,
    MapPin, Phone, Mail, FileText, Star,
    ArrowRight, Award, Zap, ChefHat, AlertCircle, Lock,
    Navigation, Clock, CreditCard, Building2, BadgeCheck,
    Eye, EyeOff, Calendar, Coffee, Sunrise, Sunset, Hash, Truck
} from 'lucide-react';
import {
    useJsApiLoader,
    GoogleMap,
    MarkerF,
    Autocomplete,
} from '@react-google-maps/api';
import Navbar from '../../shared/Navbar';
import Footer from '../../components/Footer';
import Button from '../../shared/Button';
import { useAppDispatch } from '../../store/hooks';
import { loginSuccess } from '../../store/slices/authSlice';
import authService from '../../services/auth.service';

const GOOGLE_MAPS_LIBRARIES: ('places')[] = ['places'];

const mapContainerStyle = {
    width: '100%',
    height: '150px',
    borderRadius: '0.75rem',
};

const DEFAULT_CENTER = {
    lat: 20.5937,
    lng: 78.9629,
};

const RestaurantRegistrationView = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { isLoaded } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        libraries: GOOGLE_MAPS_LIBRARIES,
    });

    const [formData, setFormData] = useState({
        partnerType: 'restaurant', // 'restaurant' or 'tiffin'
        restaurantName: '',
        ownerName: '',
        email: '',
        phone: '+91 ',
        cuisine: '',
        restaurantType: '' as string,
        openingTime: '09:00',
        closingTime: '22:00',
        fssaiNumber: '',
        gstNumber: '',
        address: '',
        password: '',
        confirmPassword: '',
        city: '',
        state: '',
        pincode: '',
        lat: 0,
        lng: 0,
        bankAccountNumber: '',
        confirmBankAccountNumber: '',
        bankIfsc: '',
        accountHolderName: '',
        // Tiffin specific fields
        mealType: 'both',
        planTypes: [] as string[],
        serviceDays: 'all',
        maxCapacity: '',
        serviceType: 'both',
    });

    const [isAddressSelected, setIsAddressSelected] = useState(false);

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [formStep, setFormStep] = useState(1);
    const [validationErrors, setValidationErrors] = useState<string[]>([]);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [markerPosition, setMarkerPosition] = useState(DEFAULT_CENTER);
    const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER);
    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const { scrollYProgress } = useScroll();
    useTransform(scrollYProgress, [0, 0.2], [1, 0]);

    // Cycling headline words
    const cyclingWords = ['SALES', 'ORDERS', 'REVENUE', 'GROWTH'];
    const [wordIndex, setWordIndex] = useState(0);
    useEffect(() => {
        const interval = setInterval(() => {
            setWordIndex(prev => (prev + 1) % cyclingWords.length);
        }, 2500);
        return () => clearInterval(interval);
    }, []);

    // --- Google Maps helpers ---
    const extractAddressComponent = (components: google.maps.GeocoderAddressComponent[], type: string) => {
        const comp = components.find(c => c.types.includes(type));
        return comp?.long_name || '';
    };

    const onAutocompleteLoad = useCallback((autocomplete: google.maps.places.Autocomplete) => {
        autocompleteRef.current = autocomplete;
    }, []);

    const onPlaceChanged = useCallback(() => {
        const place = autocompleteRef.current?.getPlace();
        if (!place || !place.geometry?.location) return;

        const lat = place.geometry.location.lat();
        const lng = place.geometry.location.lng();
        const components = place.address_components || [];

        const city =
            extractAddressComponent(components, 'locality') ||
            extractAddressComponent(components, 'administrative_area_level_2');
        const state = extractAddressComponent(components, 'administrative_area_level_1');
        const pincode = extractAddressComponent(components, 'postal_code');
        const address = place.formatted_address || '';

        setFormData(prev => ({ ...prev, address, city, state, pincode, lat, lng }));
        setMarkerPosition({ lat, lng });
        setMapCenter({ lat, lng });
        setIsAddressSelected(true);
        // Clear related errors
        setErrors(prev => ({ ...prev, address: '', city: '', state: '', pincode: '' }));
    }, []);

    const onMarkerDragEnd = useCallback((e: google.maps.MapMouseEvent) => {
        const lat = e.latLng?.lat() || 0;
        const lng = e.latLng?.lng() || 0;
        setMarkerPosition({ lat, lng });
        setFormData(prev => ({ ...prev, lat, lng }));

        // Reverse geocode to fill address fields
        const geocoder = new google.maps.Geocoder();
        geocoder.geocode({ location: { lat, lng } }, (results, status) => {
            if (status === 'OK' && results && results[0]) {
                const components = results[0].address_components || [];
                const city =
                    extractAddressComponent(components, 'locality') ||
                    extractAddressComponent(components, 'administrative_area_level_2');
                const state = extractAddressComponent(components, 'administrative_area_level_1');
                const pincode = extractAddressComponent(components, 'postal_code');
                const address = results[0].formatted_address || '';
                setFormData(prev => ({ ...prev, address, city, state, pincode }));
                setIsAddressSelected(true);
                setErrors(prev => ({ ...prev, address: '', city: '', state: '', pincode: '' }));
            }
        });
    }, []);

    const validateStep1 = () => {
        const newErrors: Record<string, string> = {};
        
        // Restaurant Name
        if (!formData.restaurantName.trim()) {
            newErrors.restaurantName = "Restaurant name is required";
        } else if (formData.restaurantName.length < 3 || formData.restaurantName.length > 60) {
            newErrors.restaurantName = "Restaurant name must be at least 3 characters";
        } else if (!/^[A-Za-z0-9\s&-]+$/.test(formData.restaurantName)) {
            newErrors.restaurantName = "Special characters like @, #, $ are not allowed";
        }

        // Owner Name
        if (!formData.ownerName.trim()) {
            newErrors.ownerName = "Owner name is required";
        } else if (formData.ownerName.length < 3 || formData.ownerName.length > 50 || !/^[A-Za-z\s]+$/.test(formData.ownerName)) {
            newErrors.ownerName = "Please enter a valid full name";
        }

        // Phone
        const phoneDigits = formData.phone.replace(/^\+91\s*/, '').replace(/\D/g, '');
        if (!phoneDigits) {
            newErrors.phone = "Phone number is required";
        } else if (!/^[6-9][0-9]{9}$/.test(phoneDigits)) {
            newErrors.phone = "Enter a valid 10-digit Indian mobile number";
        }

        // Email
        if (!formData.email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = "Enter a valid email address";
        }

        // Password
        if (!formData.password) {
            newErrors.password = "Password is required";
        } else if (formData.password.length < 8 || !/[A-Z]/.test(formData.password) || !/[0-9]/.test(formData.password) || !/[@#$!%]/.test(formData.password)) {
            newErrors.password = "Password must be 8+ characters with uppercase, number and special character";
        }

        // Confirm Password
        if (formData.confirmPassword !== formData.password) {
            newErrors.confirmPassword = "Passwords do not match";
        }

        setErrors(prev => ({ ...prev, ...newErrors }));
        return Object.keys(newErrors).length === 0;
    };

    const validateStep2 = () => {
        const newErrors: Record<string, string> = {};
        
        if (formData.partnerType === 'restaurant') {
            // Restaurant Specific Validation
            if (!formData.cuisine.trim() || formData.cuisine.trim().length < 3) {
                newErrors.cuisine = "Please select or enter a cuisine type";
            }
            if (!formData.restaurantType) {
                newErrors.restaurantType = "Please select your restaurant type";
            }
            if (!formData.openingTime) {
                newErrors.openingTime = "Please select an opening time";
            }
            if (!formData.closingTime) {
                newErrors.closingTime = "Please select a closing time";
            } else {
                const [h1, m1] = formData.openingTime.split(':').map(Number);
                const [h2, m2] = formData.closingTime.split(':').map(Number);
                const openTotal = h1 * 60 + m1;
                let closeTotal = h2 * 60 + m2;
                if (closeTotal <= openTotal) closeTotal += 1440;
                if (closeTotal - openTotal < 60) {
                    newErrors.operatingHours = "Closing time must be at least 1 hour after opening";
                }
            }
        } else {
            // Tiffin Specific Validation
            if (!formData.mealType) {
                newErrors.mealType = "Please select meal type";
            }
            if (formData.planTypes.length === 0) {
                newErrors.planTypes = "Select at least one plan type";
            }
            if (!formData.serviceDays) {
                newErrors.serviceDays = "Select service days";
            }
            if (!formData.maxCapacity || isNaN(Number(formData.maxCapacity)) || Number(formData.maxCapacity) < 1) {
                newErrors.maxCapacity = "Enter valid capacity";
            }
        }

        // Shared Step 2 Validation
        if (!formData.fssaiNumber.trim()) {
            newErrors.fssaiNumber = "FSSAI license number is required";
        } else if (!/^\d{14}$/.test(formData.fssaiNumber)) {
            newErrors.fssaiNumber = "FSSAI number must be exactly 14 digits";
        } else {
            const stateCode = parseInt(formData.fssaiNumber.substring(0, 2));
            if (stateCode < 1 || stateCode > 37) {
                newErrors.fssaiNumber = "FSSAI must start with a valid state code";
            }
        }

        if (formData.gstNumber.trim()) {
            if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstNumber)) {
                newErrors.gstNumber = "Enter a valid GST number";
            }
        }

        setErrors(prev => ({ ...prev, ...newErrors }));
        return Object.keys(newErrors).length === 0;
    };

    const validateStep3 = () => {
        const newErrors: Record<string, string> = {};

        // Address
        if (!isAddressSelected) {
            newErrors.address = "Please search and select your restaurant address from the suggestions";
        }

        // City & State
        if (!formData.city.trim() || !/^[A-Za-z\s]+$/.test(formData.city)) {
            newErrors.city = "City is required";
        }
        if (!formData.state.trim() || !/^[A-Za-z\s]+$/.test(formData.state)) {
            newErrors.state = "State is required";
        }

        // Pincode
        if (!/^[1-9][0-9]{5}$/.test(formData.pincode)) {
            newErrors.pincode = "Enter a valid 6-digit pincode";
        }

        // Bank Details
        if (formData.accountHolderName.length < 3 || !/^[A-Za-z\s]+$/.test(formData.accountHolderName)) {
            newErrors.accountHolderName = "Enter account holder name as per bank records";
        }

        if (!/^\d{9,18}$/.test(formData.bankAccountNumber)) {
            newErrors.bankAccountNumber = "Enter a valid bank account number";
        }
        
        if (formData.confirmBankAccountNumber !== formData.bankAccountNumber) {
            newErrors.confirmBankAccountNumber = "Account numbers do not match";
        }

        if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.bankIfsc)) {
            newErrors.bankIfsc = "Enter a valid IFSC code (e.g. SBIN0001234)";
        }

        setErrors(prev => ({ ...prev, ...newErrors }));
        return Object.keys(newErrors).length === 0;
    };

    const validateField = (field: string) => {
        let error = '';
        switch (field) {
            case 'restaurantName':
                if (!formData.restaurantName.trim() || formData.restaurantName.length < 3) error = "Restaurant name must be at least 3 characters";
                else if (formData.restaurantName.length > 60) error = "Too long";
                else if (!/^[A-Za-z0-9\s&-]+$/.test(formData.restaurantName)) error = "No special characters allowed";
                break;
            case 'ownerName':
                if (!formData.ownerName.trim() || formData.ownerName.length < 3 || !/^[A-Za-z\s]+$/.test(formData.ownerName)) error = "Please enter a valid full name";
                break;
            case 'phone': {
                const phoneDigits = formData.phone.replace(/^\+91\s*/, '').replace(/\D/g, '');
                if (!/^[6-9][0-9]{9}$/.test(phoneDigits)) error = "Enter a valid 10-digit Indian mobile number";
                break;
            }
            case 'email':
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) error = "Enter a valid email address";
                break;
            case 'password':
                if (formData.password.length < 8 || !/[A-Z]/.test(formData.password) || !/[0-9]/.test(formData.password) || !/[@#$!%]/.test(formData.password)) 
                    error = "Password must be 8+ characters with uppercase, number and special character";
                break;
            case 'confirmPassword':
                if (formData.confirmPassword !== formData.password) error = "Passwords do not match";
                break;
            case 'cuisine':
                if (!formData.cuisine.trim() || formData.cuisine.trim().length < 3) error = "Please select or enter a cuisine type";
                break;
            case 'operatingHours':
                if (!formData.openingTime) error = "Opening time required";
                else if (!formData.closingTime) error = "Closing time required";
                else {
                    const [h1, m1] = formData.openingTime.split(':').map(Number);
                    const [h2, m2] = formData.closingTime.split(':').map(Number);
                    const openTotal = h1 * 60 + m1;
                    let closeTotal = h2 * 60 + m2;
                    if (closeTotal <= openTotal) closeTotal += 1440;
                    if (closeTotal - openTotal < 60) error = "Opening hours must be at least 1 hour";
                }
                break;
            case 'fssaiNumber':
                if (!/^\d{14}$/.test(formData.fssaiNumber)) error = "FSSAI number must be exactly 14 digits";
                else {
                    const sc = parseInt(formData.fssaiNumber.substring(0, 2));
                    if (sc < 1 || sc > 37) error = "Invalid state code";
                }
                break;
            case 'gstNumber':
                if (formData.gstNumber.trim() && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstNumber)) 
                    error = "Enter a valid GST number";
                break;
            case 'bankIfsc':
                if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.bankIfsc)) error = "Invalid IFSC code";
                break;
            case 'pincode':
                if (!/^[1-9][0-9]{5}$/.test(formData.pincode)) error = "Invalid Pincode";
                break;
            case 'bankAccountNumber':
                if (!/^\d{9,18}$/.test(formData.bankAccountNumber)) error = "Enter a valid 9-18 digit account number";
                break;
            case 'confirmBankAccountNumber':
                if (formData.confirmBankAccountNumber !== formData.bankAccountNumber) error = "Account numbers do not match";
                break;
            case 'accountHolderName':
                if (formData.accountHolderName.length < 3 || !/^[A-Za-z\s]+$/.test(formData.accountHolderName)) error = "Enter valid name as per bank records";
                break;
            case 'address':
                if (!isAddressSelected) error = "Please select address from suggestions";
                break;
            case 'city':
                if (!formData.city.trim() || !/^[A-Za-z\s]+$/.test(formData.city)) error = "City required";
                break;
            case 'state':
                if (!formData.state.trim() || !/^[A-Za-z\s]+$/.test(formData.state)) error = "State required";
                break;
            case 'mealType':
                if (!formData.mealType) error = "Select meal type";
                break;
            case 'planTypes':
                if (formData.planTypes.length === 0) error = "Select at least one plan";
                break;
            case 'maxCapacity':
                if (!formData.maxCapacity || isNaN(Number(formData.maxCapacity)) || Number(formData.maxCapacity) < 1) error = "Enter valid capacity";
                break;
        }
        setErrors(prev => ({ ...prev, [field]: error }));
    };

    const validateForm = () => {
        return validateStep1() && validateStep2() && validateStep3();
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsLoading(true);

        try {
            // Map form data to API format
            const apiData = {
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
                businessName: formData.restaurantName.trim(),
                ownerName: formData.ownerName.trim(),
                phone: formData.phone.replace(/^\+91\s*/, '').replace(/\D/g, ''),
                type: formData.partnerType === 'restaurant' ? 'RESTAURANT' as const : 'TIFFIN' as const,
                cuisine: formData.cuisine.trim(),
                restaurantType: formData.restaurantType,
                openingTime: formData.openingTime,
                closingTime: formData.closingTime,
                fssaiNumber: formData.fssaiNumber.trim(),
                gstNumber: formData.gstNumber.trim(),
                address: formData.address.trim(),
                city: formData.city.trim(),
                state: formData.state.trim(),
                pincode: formData.pincode.trim(),
                lat: formData.lat,
                lng: formData.lng,
                latitude: formData.lat,
                longitude: formData.lng,
                bankAccountNumber: formData.bankAccountNumber.trim(),
                bankIfsc: formData.bankIfsc.trim(),
                accountHolderName: formData.accountHolderName.trim(),
            };

            console.log('API Request Data:', apiData);

            const response = await authService.register(apiData);
            console.log('API Response:', response);

            dispatch(loginSuccess({
                restaurant: response.data.restaurant,
                token: response.data.token,
            }));

            console.log('Redux Updated, showing success message');
            setIsSubmitted(true);
            setIsLoading(false);

            // Redirect to dashboard after 2 seconds
            setTimeout(() => {
                console.log('🔄 Redirecting to dashboard...');
                navigate('/manage');
            }, 2000);
        } catch (err: any) {
            console.error('API Error:', err);
            console.error('Error Response:', err.response?.data);

            const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
            const errors = err.response?.data?.errors || [];

            if (errors.length > 0) {
                console.log('Backend Validation Errors:', errors);
                setValidationErrors(errors.map((e: any) => e.msg));
            } else {
                console.log('General Error:', errorMessage);
                setValidationErrors([errorMessage]);
            }
            setIsLoading(false);
        }
    };

    const stats = [
        { label: "Active Partners", value: "12,000+", icon: Store },
        { label: "Daily Orders", value: "250k+", icon: Zap },
        { label: "Avg. ROI", value: "3.5x", icon: TrendingUp },
        { label: "Partner Rating", value: "4.9/5", icon: Star },
    ];

    const benefits = [
        {
            icon: TrendingUp,
            title: "Turbocharge Revenue",
            description: "Tap into our network of 5M+ users and see your daily order volume skyrocket by up to 60% in the first 3 months.",
            color: "text-orange-500",
            bg: "bg-orange-50"
        },
        {
            icon: Users,
            title: "Hyper-Local Reach",
            description: "We don't just deliver food; we build your brand in the local neighborhood using data-driven marketing tools.",
            color: "text-blue-500",
            bg: "bg-blue-50"
        },
        {
            icon: ShieldCheck,
            title: "Pro-Grade Analytics",
            description: "Get a NASA-style command center for your restaurant. Track every dish, every rider, and every cent in real-time.",
            color: "text-green-500",
            bg: "bg-green-50"
        }
    ];

    const testimonials = [
        {
            name: "Rajesh Khanna",
            role: "Owner, The Spice Hub",
            image: "/images/testimonial_rajesh.png",
            text: "BringBite transformed our small bistro into a city-wide favorite. Our revenue is up 3x and the management is effortless."
        },
        {
            name: "Anita Desai",
            role: "Head Chef, Royal Swad",
            image: "/images/testimonial_anita.png",
            text: "The delivery network is incredibly reliable. I can focus on my cooking while BringBite handles the rest perfectly."
        }
    ];

    return (
        <div className="min-h-screen bg-white selection:bg-primary selection:text-white overflow-x-hidden">
            <Navbar platform="restaurant-landing" />

            {/* Hero Section - The "WOW" Part */}
            <section className="relative min-h-[calc(100vh-64px)] flex items-center py-4 lg:py-6 overflow-hidden">
                {/* Background Video/Image with Parallax */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop"
                        alt="Background"
                        className="w-full h-full object-cover scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-slate-900/30" />
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10 w-full">
                    <div className="grid lg:grid-cols-2 gap-6 lg:gap-10 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="text-center lg:text-left pt-2 lg:pt-0"
                        >
                            <div className="inline-flex items-center gap-2 sm:gap-3 px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-full bg-primary/20 backdrop-blur-md text-white border border-white/10 text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] mb-3 sm:mb-5 shadow-xl">
                                <Award size={14} className="text-primary animate-pulse" />
                                India's #1 Restaurant Growth Platform
                            </div>

                            <h1 className="text-4xl sm:text-5xl lg:text-[70px] xl:text-[80px] font-semibold leading-[1] lg:leading-[0.95] tracking-tighter text-white mb-3 sm:mb-5 drop-shadow-2xl">
                                SKYROCKET <br className="hidden sm:block" />
                                <span className="text-primary inline-block">
                                    YOUR{' '}
                                    <AnimatePresence mode="wait">
                                        <motion.span
                                            key={cyclingWords[wordIndex]}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -20 }}
                                            transition={{ duration: 0.3 }}
                                            className="inline-block"
                                        >
                                            {cyclingWords[wordIndex]}.
                                        </motion.span>
                                    </AnimatePresence>
                                </span>
                            </h1>

                            <p className="text-white/80 text-sm sm:text-base md:text-lg font-medium max-w-lg leading-relaxed mb-4 lg:mb-5 border-l-4 border-primary pl-6 mx-auto lg:mx-0">
                                Whether you run a high-end restaurant or a home-cooked tiffin service, bring your kitchen to thousands of customers with our lightning-fast delivery network.
                            </p>

                            {/* Trust Signals */}
                            <div className="flex flex-wrap gap-2.5 mb-4 lg:mb-0 justify-center lg:justify-start">
                                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white/90">
                                    <Utensils size={12} className="text-primary" />
                                    <span className="text-[10px] font-bold">2,400+ Restaurants</span>
                                </div>
                                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white/90">
                                    <Zap size={12} className="text-yellow-400" />
                                    <span className="text-[10px] font-bold">Go Live in 48hrs</span>
                                </div>
                                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-white/90">
                                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                                    <span className="text-[10px] font-bold">4.8 Partner Rating</span>
                                </div>
                            </div>

                            {/* Removed Partner Login button from here since it's now in the navbar */}
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            id="register-form"
                            className="bg-white/95 backdrop-blur-2xl rounded-[1.5rem] sm:rounded-[2rem] p-4 sm:p-6 lg:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.25)] border border-white/20 relative"
                        >
                            {!isSubmitted ? (
                                <>
                                    <div className="absolute -top-3 -right-1 sm:-top-4 sm:-right-4 w-14 h-14 sm:w-18 sm:h-18 bg-white rounded-xl sm:rounded-2xl flex flex-col items-center justify-center text-primary shadow-xl rotate-12 border border-slate-50 z-10">
                                        <span className="text-xs sm:text-lg font-bold mb-0 leading-tight">FREE</span>
                                        <span className="text-[5px] sm:text-[7px] font-bold uppercase tracking-widest">Sign Up</span>
                                    </div>

                                    <h2 className="text-xl sm:text-2xl font-semibold text-slate-900 mb-1 uppercase tracking-tight pr-10 sm:pr-0">Become a Partner</h2>
                                    <p className="text-slate-400 text-[9px] font-semibold uppercase tracking-widest mb-3 sm:mb-4">Start Selling in under 48 hours</p>

                                    {/* Step Indicator */}
                                    <div className="flex items-start justify-center gap-0 mb-4 sm:mb-5 mx-auto max-w-[340px]">
                                        <button type="button" onClick={() => setFormStep(1)} className="flex flex-col items-center gap-1.5 w-16">
                                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${formStep >= 1 ? 'bg-primary text-white shadow-md shadow-primary/25' : 'border-2 border-slate-300 text-slate-400 bg-white'}`}>1</span>
                                            <span className={`text-[9px] font-bold uppercase tracking-widest transition-colors ${formStep === 1 ? 'text-slate-900' : 'text-slate-400'}`}>Details</span>
                                        </button>
                                        <div className="flex-1 h-0.5 mt-4 rounded-full overflow-hidden bg-slate-200">
                                            <div className={`h-full bg-primary rounded-full transition-all duration-500 ${formStep >= 2 ? 'w-full' : 'w-0'}`} />
                                        </div>
                                        <button type="button" onClick={() => { if (validateStep1()) setFormStep(2); }} className="flex flex-col items-center gap-1.5 w-16">
                                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${formStep >= 2 ? 'bg-primary text-white shadow-md shadow-primary/25' : 'border-2 border-slate-300 text-slate-400 bg-white'}`}>2</span>
                                            <span className={`text-[9px] font-bold uppercase tracking-widest transition-colors ${formStep === 2 ? 'text-slate-900' : 'text-slate-400'}`}>Profile</span>
                                        </button>
                                        <div className="flex-1 h-0.5 mt-4 rounded-full overflow-hidden bg-slate-200">
                                            <div className={`h-full bg-primary rounded-full transition-all duration-500 ${formStep >= 3 ? 'w-full' : 'w-0'}`} />
                                        </div>
                                        <button type="button" onClick={() => { if (validateStep1() && validateStep2()) setFormStep(3); }} className="flex flex-col items-center gap-1.5 w-16">
                                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${formStep >= 3 ? 'bg-primary text-white shadow-md shadow-primary/25' : 'border-2 border-slate-300 text-slate-400 bg-white'}`}>3</span>
                                            <span className={`text-[9px] font-bold uppercase tracking-widest transition-colors ${formStep === 3 ? 'text-slate-900' : 'text-slate-400'}`}>Location</span>
                                        </button>
                                    </div>

                                    {/* Backend Validation Errors */}
                                    {validationErrors.length > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl"
                                        >
                                            <div className="flex items-start gap-3">
                                                <AlertCircle size={16} className="text-red-500 mt-0.5 flex-shrink-0" />
                                                <div className="flex-1">
                                                    {validationErrors.map((err, idx) => (
                                                        <p key={idx} className="text-xs text-red-700 font-medium mb-0.5">
                                                            • {err}
                                                        </p>
                                                    ))}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    <form onSubmit={handleSubmit} noValidate>
                                        {/* ── STEP 1: Business Details ── */}
                                        {formStep === 1 && (
                                            <motion.div
                                                key="step1"
                                                initial={{ opacity: 0, x: -20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: 20 }}
                                                transition={{ duration: 0.25 }}
                                                className="space-y-2.5 sm:space-y-3"
                                            >
                                                {/* Partner Type Selection */}
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, partnerType: 'restaurant' })}
                                                        className={`p-2.5 sm:p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1.5 ${formData.partnerType === 'restaurant'
                                                            ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10'
                                                            : 'border-slate-200 hover:border-slate-300 text-slate-500 bg-slate-50/50'
                                                            }`}
                                                    >
                                                        <Store size={20} />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Restaurant</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setFormData({ ...formData, partnerType: 'tiffin' })}
                                                        className={`p-2.5 sm:p-3 rounded-xl border-2 transition-all flex flex-col items-center gap-1.5 ${formData.partnerType === 'tiffin'
                                                            ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10'
                                                            : 'border-slate-200 hover:border-slate-300 text-slate-500 bg-slate-50/50'
                                                            }`}
                                                    >
                                                        <ChefHat size={20} />
                                                        <span className="text-[10px] font-black uppercase tracking-widest">Tiffin Service</span>
                                                    </button>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-2.5 sm:gap-3">
                                                    <div className="space-y-1.5 group">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">
                                                            {formData.partnerType === 'restaurant' ? 'Restaurant Name' : 'Tiffin Service Name'}
                                                        </label>
                                                        <div className="relative">
                                                            {formData.partnerType === 'restaurant' ? (
                                                                <Store className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                            ) : (
                                                                <ChefHat className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                            )}
                                                            <input
                                                                type="text"
                                                                className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.restaurantName ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder={formData.partnerType === 'restaurant' ? "e.g. Spice Hub" : "e.g. Mom's Kitchen Tiffin"}
                                                                value={formData.restaurantName}
                                                                onChange={(e) => {
                                                                    setFormData({ ...formData, restaurantName: e.target.value });
                                                                    if (errors.restaurantName) setErrors({ ...errors, restaurantName: '' });
                                                                }}
                                                                onBlur={() => validateField('restaurantName')}
                                                            />
                                                        </div>
                                                        {errors.restaurantName && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.restaurantName}</p>}
                                                    </div>
                                                    <div className="space-y-1.5 group">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Owner Name</label>
                                                        <div className="relative">
                                                            <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                            <input
                                                                type="text"
                                                                className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.ownerName ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="Full Name"
                                                                value={formData.ownerName}
                                                                onChange={(e) => {
                                                                    setFormData({ ...formData, ownerName: e.target.value });
                                                                    if (errors.ownerName) setErrors({ ...errors, ownerName: '' });
                                                                }}
                                                                onBlur={() => validateField('ownerName')}
                                                            />
                                                        </div>
                                                        {errors.ownerName && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.ownerName}</p>}
                                                    </div>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-2.5 sm:gap-3">
                                                    <div className="space-y-1.5 group">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Phone</label>
                                                        <div className="relative">
                                                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                            <span className="absolute left-11 top-1/2 -translate-y-1/2 text-slate-900 font-bold text-sm select-none pointer-events-none">+91</span>
                                                            <input
                                                                type="tel"
                                                                maxLength={10}
                                                                className={`w-full pl-[74px] pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-300 shadow-sm ${errors.phone ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="Enter phone number"
                                                                value={formData.phone.replace(/^\+91\s*/, '')}
                                                                onChange={(e) => {
                                                                    const rawInput = e.target.value.replace(/\D/g, '').slice(0, 10);
                                                                    setFormData({ ...formData, phone: '+91 ' + rawInput });
                                                                    if (errors.phone) setErrors({ ...errors, phone: '' });
                                                                }}
                                                                onBlur={() => validateField('phone')}
                                                            />
                                                        </div>
                                                        {errors.phone && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.phone}</p>}
                                                    </div>
                                                    <div className="space-y-1.5 group">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Email</label>
                                                        <div className="relative">
                                                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                            <input
                                                                type="email"
                                                                className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.email ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="hello@restaurant.com"
                                                                value={formData.email}
                                                                onChange={(e) => {
                                                                    setFormData({ ...formData, email: e.target.value });
                                                                    if (errors.email) setErrors({ ...errors, email: '' });
                                                                }}
                                                                onBlur={() => {
                                                                    setFormData(prev => ({ ...prev, email: prev.email.toLowerCase().trim() }));
                                                                    validateField('email');
                                                                }}
                                                            />
                                                        </div>
                                                        {errors.email && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.email}</p>}
                                                    </div>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-2.5 sm:gap-3">
                                                    <div className="space-y-1.5 group">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Password</label>
                                                        <div className="relative">
                                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                            <input
                                                                type={showPassword ? "text" : "password"} required
                                                                className={`w-full pl-12 pr-12 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.password ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="Min 8 characters"
                                                                value={formData.password}
                                                                onChange={(e) => {
                                                                    setFormData({ ...formData, password: e.target.value });
                                                                    if (errors.password) setErrors({ ...errors, password: '' });
                                                                }}
                                                                onBlur={() => validateField('password')}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowPassword(!showPassword)}
                                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors"
                                                            >
                                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                            </button>
                                                        </div>
                                                        {errors.password && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.password}</p>}
                                                    </div>
                                                    <div className="space-y-1.5 group">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Confirm Password</label>
                                                        <div className="relative">
                                                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                            <input
                                                                type={showConfirmPassword ? "text" : "password"} required
                                                                className={`w-full pl-12 pr-12 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.confirmPassword ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="Re-enter password"
                                                                value={formData.confirmPassword}
                                                                onChange={(e) => {
                                                                    setFormData({ ...formData, confirmPassword: e.target.value });
                                                                    if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                                                                }}
                                                                onBlur={() => validateField('confirmPassword')}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-primary transition-colors"
                                                            >
                                                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                            </button>
                                                        </div>
                                                        {errors.confirmPassword && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.confirmPassword}</p>}
                                                    </div>
                                                </div>

                                                <button
                                                    type="button"
                                                    onClick={() => { if (validateStep1()) setFormStep(2); }}
                                                    className="w-full py-3 rounded-xl bg-primary text-white text-[10px] font-semibold uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 mt-2 h-12 relative overflow-hidden group flex items-center justify-center gap-2 hover:bg-primary/90 transition-all"
                                                >
                                                    Next — {formData.partnerType === 'restaurant' ? 'Restaurant Profile' : 'Tiffin Profile'}
                                                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                                </button>
                                            </motion.div>
                                        )}

                                        {/* ── STEP 2: Restaurant Profile ── */}
                                        {formStep === 2 && (
                                            <motion.div
                                                key="step2"
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                transition={{ duration: 0.25 }}
                                                className="space-y-2.5 sm:space-y-3"
                                            >
                                                {formData.partnerType === 'restaurant' ? (
                                                    /* Restaurant Profile Fields */
                                                    <div className="space-y-2.5 sm:space-y-3">
                                                        <div className="space-y-1.5 group">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Cuisine Type</label>
                                                            <div className="relative">
                                                                <Utensils className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                                <input
                                                                    type="text"
                                                                    className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.cuisine ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                    placeholder="e.g. North Indian, Chinese, South Indian"
                                                                    value={formData.cuisine}
                                                                    onChange={(e) => {
                                                                        setFormData({ ...formData, cuisine: e.target.value });
                                                                        if (errors.cuisine) setErrors({ ...errors, cuisine: '' });
                                                                    }}
                                                                    onBlur={() => validateField('cuisine')}
                                                                />
                                                            </div>
                                                            {errors.cuisine && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.cuisine}</p>}
                                                        </div>

                                                        <div className="space-y-1.5">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Restaurant Type</label>
                                                            <div className="grid grid-cols-2 gap-2">
                                                                {[
                                                                    { value: 'dine-in', label: 'Dine-in', icon: Store },
                                                                    { value: 'takeaway', label: 'Takeaway', icon: Utensils },
                                                                    { value: 'delivery', label: 'Delivery Only', icon: Zap },
                                                                    { value: 'cloud', label: 'Cloud Kitchen', icon: ChefHat },
                                                                ].map((type) => (
                                                                    <button
                                                                        key={type.value}
                                                                        type="button"
                                                                        onClick={() => {
                                                                            setFormData({ ...formData, restaurantType: type.value });
                                                                            if (errors.restaurantType) setErrors({ ...errors, restaurantType: '' });
                                                                        }}
                                                                        className={`p-2.5 rounded-xl border-2 transition-all flex items-center gap-2 text-left ${formData.restaurantType === type.value
                                                                            ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10'
                                                                            : 'border-slate-200 hover:border-slate-300 text-slate-500 bg-slate-50/50'
                                                                            }`}
                                                                    >
                                                                        <type.icon size={16} />
                                                                        <span className="text-[10px] font-black uppercase tracking-wider">{type.label}</span>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                            {errors.restaurantType && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.restaurantType}</p>}
                                                        </div>

                                                        <div className="grid grid-cols-2 gap-2.5">
                                                            <div className="space-y-1.5 group">
                                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Opening Time</label>
                                                                <div className="relative">
                                                                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                                    <input
                                                                        type="time"
                                                                        className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 shadow-sm ${errors.operatingHours ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                        value={formData.openingTime}
                                                                        onChange={(e) => {
                                                                            setFormData({ ...formData, openingTime: e.target.value });
                                                                            if (errors.operatingHours) setErrors({ ...errors, operatingHours: '' });
                                                                        }}
                                                                        onBlur={() => validateField('operatingHours')}
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div className="space-y-1.5 group">
                                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Closing Time</label>
                                                                <div className="relative">
                                                                    <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                                    <input
                                                                        type="time"
                                                                        className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 shadow-sm ${errors.operatingHours ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                        value={formData.closingTime}
                                                                        onChange={(e) => {
                                                                            setFormData({ ...formData, closingTime: e.target.value });
                                                                            if (errors.operatingHours) setErrors({ ...errors, operatingHours: '' });
                                                                        }}
                                                                        onBlur={() => validateField('operatingHours')}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>
                                                        {errors.operatingHours && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.operatingHours}</p>}
                                                    </div>
                                                ) : (
                                                    /* Tiffin Profile Fields */
                                                    <div className="space-y-2.5 sm:space-y-3">
                                                        <div className="grid grid-cols-2 gap-2.5">
                                                            <div className="space-y-1.5">
                                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Meal Type</label>
                                                                <div className="grid grid-cols-1 gap-1.5">
                                                                    {['veg', 'both'].map((type) => (
                                                                        <button
                                                                            key={type}
                                                                            type="button"
                                                                            onClick={() => setFormData({ ...formData, mealType: type })}
                                                                            className={`p-2 rounded-xl border-2 transition-all flex items-center gap-2 ${formData.mealType === type ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-500'}`}
                                                                        >
                                                                            <Utensils size={14} />
                                                                            <span className="text-[10px] font-black uppercase">{type === 'veg' ? 'Pure Veg' : 'Veg & Non-Veg'}</span>
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block flex justify-between items-center">
                                                                    Plan Types
                                                                    <span className="text-[8px] font-bold text-slate-400 normal-case">Select all that apply</span>
                                                                </label>
                                                                <div className="grid grid-cols-1 gap-1.5">
                                                                    {[
                                                                        { id: 'breakfast', label: 'Breakfast', icon: Coffee },
                                                                        { id: 'lunch', label: 'Lunch', icon: Sunrise },
                                                                        { id: 'dinner', label: 'Dinner', icon: Sunset }
                                                                    ].map((plan) => (
                                                                        <button
                                                                            key={plan.id}
                                                                            type="button"
                                                                            onClick={() => {
                                                                                const plans = formData.planTypes.includes(plan.id)
                                                                                    ? formData.planTypes.filter(p => p !== plan.id)
                                                                                    : [...formData.planTypes, plan.id];
                                                                                setFormData({ ...formData, planTypes: plans });
                                                                                if (errors.planTypes) setErrors({ ...errors, planTypes: '' });
                                                                            }}
                                                                            className={`p-2 rounded-xl border-2 transition-all flex items-center justify-between group ${formData.planTypes.includes(plan.id) 
                                                                                ? 'border-primary bg-primary/5 text-primary' 
                                                                                : 'border-slate-100 text-slate-500 hover:border-slate-200'}`}
                                                                        >
                                                                            <div className="flex items-center gap-2">
                                                                                <plan.icon size={14} className={formData.planTypes.includes(plan.id) ? 'text-primary' : 'text-slate-300'} />
                                                                                <span className="text-[10px] font-black uppercase">{plan.label}</span>
                                                                            </div>
                                                                            <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center transition-all ${formData.planTypes.includes(plan.id) ? 'border-primary bg-primary' : 'border-slate-200'}`}>
                                                                                {formData.planTypes.includes(plan.id) && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                                                                            </div>
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                                {errors.planTypes && <p className="text-red-500 text-[8px] font-bold mt-1 ml-1">{errors.planTypes}</p>}
                                                            </div>
                                                        </div>

                                                        <div className="grid grid-cols-2 gap-2.5">
                                                            <div className="space-y-1.5">
                                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Service Days</label>
                                                                <select
                                                                    className="w-full px-3 py-2.5 rounded-xl bg-white border-2 border-slate-100 focus:border-primary focus:outline-none transition-all font-bold text-xs text-slate-900 shadow-sm"
                                                                    value={formData.serviceDays}
                                                                    onChange={(e) => setFormData({ ...formData, serviceDays: e.target.value })}
                                                                >
                                                                    <option value="all">All 7 Days</option>
                                                                    <option value="weekdays">Weekdays Only</option>
                                                                    <option value="weekends">Weekends Only</option>
                                                                </select>
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Max Capacity</label>
                                                                <div className="relative">
                                                                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                                                                    <input
                                                                        type="number"
                                                                        className={`w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-xs text-slate-900 shadow-sm ${errors.maxCapacity ? 'border-red-500' : 'border-slate-100'}`}
                                                                        placeholder="e.g. 50"
                                                                        value={formData.maxCapacity}
                                                                        onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
                                                                    />
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="space-y-1.5">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Service Type</label>
                                                            <div className="grid grid-cols-3 gap-2">
                                                                {[
                                                                    { id: 'delivery', label: 'Delivery', icon: Truck },
                                                                    { id: 'pickup', label: 'Pickup', icon: MapPin },
                                                                    { id: 'both', label: 'Both', icon: Zap }
                                                                ].map((s) => (
                                                                    <button
                                                                        key={s.id}
                                                                        type="button"
                                                                        onClick={() => setFormData({ ...formData, serviceType: s.id })}
                                                                        className={`p-2 rounded-xl border-2 transition-all flex flex-col items-center gap-1 ${formData.serviceType === s.id ? 'border-primary bg-primary/5 text-primary' : 'border-slate-100 text-slate-500'}`}
                                                                    >
                                                                        <s.icon size={14} />
                                                                        <span className="text-[8px] font-black uppercase">{s.label}</span>
                                                                    </button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Shared FSSAI & GST Section */}
                                                <div className="grid md:grid-cols-2 gap-2.5 sm:gap-3">
                                                    <div className="space-y-1.5 group">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">FSSAI License No. <span className="text-red-400">*</span></label>
                                                        <div className="relative">
                                                            <BadgeCheck className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                            <input
                                                                type="text"
                                                                maxLength={14}
                                                                className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.fssaiNumber ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="14-digit FSSAI number"
                                                                value={formData.fssaiNumber}
                                                                onChange={(e) => {
                                                                    const val = e.target.value.replace(/\D/g, '').slice(0, 14);
                                                                    setFormData({ ...formData, fssaiNumber: val });
                                                                    if (errors.fssaiNumber) setErrors({ ...errors, fssaiNumber: '' });
                                                                }}
                                                                onBlur={() => validateField('fssaiNumber')}
                                                            />
                                                        </div>
                                                        {errors.fssaiNumber && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.fssaiNumber}</p>}
                                                    </div>
                                                    <div className="space-y-1.5 group">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">GST Number <span className="text-slate-300 text-[8px]">(Optional)</span></label>
                                                        <div className="relative">
                                                            <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                            <input
                                                                type="text"
                                                                maxLength={15}
                                                                className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm uppercase ${errors.gstNumber ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="e.g. 27AADCB2230M1Z5"
                                                                value={formData.gstNumber}
                                                                onChange={(e) => {
                                                                    setFormData({ ...formData, gstNumber: e.target.value.toUpperCase().slice(0, 15) });
                                                                    if (errors.gstNumber) setErrors({ ...errors, gstNumber: '' });
                                                                }}
                                                                onBlur={() => validateField('gstNumber')}
                                                            />
                                                        </div>
                                                        {errors.gstNumber && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.gstNumber}</p>}
                                                    </div>
                                                </div>

                                                {/* Step 2 navigation */}
                                                <div className="flex gap-2.5 mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setFormStep(1)}
                                                        className="px-5 py-3 rounded-xl border-2 border-slate-200 text-slate-500 text-[10px] font-semibold uppercase tracking-wider hover:border-slate-300 hover:text-slate-700 transition-all h-12 flex items-center"
                                                    >
                                                        ← Back
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => { if (validateStep2()) setFormStep(3); }}
                                                        className="flex-1 py-3 rounded-xl bg-primary text-white text-[10px] font-semibold uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 h-12 relative overflow-hidden group flex items-center justify-center gap-2 hover:bg-primary/90 transition-all"
                                                    >
                                                        Next — Location & Bank
                                                        <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        )}

                                        {/* ── STEP 3: Location + Bank ── */}
                                        {formStep === 3 && (
                                            <motion.div
                                                key="step3"
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                transition={{ duration: 0.25 }}
                                                className="space-y-2.5 sm:space-y-3"
                                            >
                                                {/* ── Google Maps Location Section ── */}
                                                <div className="space-y-2.5">
                                                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">
                                                        {formData.partnerType === 'restaurant' ? 'Restaurant Location' : 'Kitchen Address'}
                                                    </label>

                                                    {/* Autocomplete Search Input */}
                                                    <div className="space-y-1.5 group">
                                                        {isLoaded ? (
                                                            <Autocomplete
                                                                onLoad={onAutocompleteLoad}
                                                                onPlaceChanged={onPlaceChanged}
                                                                options={{
                                                                    componentRestrictions: { country: 'in' },
                                                                    types: ['establishment', 'geocode'],
                                                                }}
                                                            >
                                                                <div className="relative">
                                                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors z-10" size={18} />
                                                                    <input
                                                                        type="text"
                                                                        className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.address ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                        placeholder={formData.partnerType === 'restaurant' ? "Search your restaurant address..." : "Search your kitchen address..."}
                                                                        defaultValue={formData.address}
                                                                        onBlur={() => validateField('address')}
                                                                    />
                                                                </div>
                                                            </Autocomplete>
                                                        ) : (
                                                            <div className="relative">
                                                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
                                                                <input
                                                                    type="text"
                                                                    disabled
                                                                    className="w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-slate-50 border-2 border-slate-100 font-bold text-sm text-slate-400 shadow-sm cursor-not-allowed"
                                                                    placeholder="Loading Google Maps..."
                                                                />
                                                            </div>
                                                        )}
                                                        {errors.address && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.address}</p>}
                                                    </div>

                                                    {/* Interactive Map Preview */}
                                                    {isLoaded && (
                                                        <motion.div
                                                            initial={{ opacity: 0, height: 0 }}
                                                            animate={{ opacity: 1, height: 'auto' }}
                                                            className="rounded-xl overflow-hidden border-2 border-slate-100 shadow-sm"
                                                        >
                                                            <GoogleMap
                                                                mapContainerStyle={mapContainerStyle}
                                                                center={mapCenter}
                                                                zoom={15}
                                                                options={{
                                                                    disableDefaultUI: true,
                                                                    zoomControl: true,
                                                                    streetViewControl: false,
                                                                    mapTypeControl: false,
                                                                    fullscreenControl: false,
                                                                    styles: [
                                                                        { featureType: 'poi', stylers: [{ visibility: 'off' }] },
                                                                        { featureType: 'transit', stylers: [{ visibility: 'off' }] },
                                                                    ],
                                                                }}
                                                            >
                                                                <MarkerF
                                                                    position={markerPosition}
                                                                    draggable
                                                                    onDragEnd={onMarkerDragEnd}
                                                                    animation={google.maps.Animation.DROP}
                                                                />
                                                            </GoogleMap>
                                                            <div className="bg-slate-50 px-4 py-1.5 flex items-center gap-2 text-[10px] text-slate-500 font-semibold">
                                                                <Navigation size={12} className="text-primary" />
                                                                Drag the pin to fine-tune your exact location
                                                            </div>
                                                        </motion.div>
                                                    )}

                                                    {/* Auto-filled City / State / Pincode (manually editable) */}
                                                    <div className="grid grid-cols-3 gap-2.5">
                                                        <div className="space-y-1 group">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 block">City</label>
                                                            <input
                                                                type="text"
                                                                className={`w-full px-3 py-2.5 rounded-xl bg-white border-2 font-bold text-sm text-slate-700 shadow-sm focus:outline-none transition-all ${errors.city ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="e.g. Pune"
                                                                value={formData.city}
                                                                onChange={(e) => {
                                                                    setFormData({ ...formData, city: e.target.value });
                                                                    if (errors.city) setErrors({ ...errors, city: '' });
                                                                }}
                                                                onBlur={() => validateField('city')}
                                                            />
                                                            {errors.city && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.city}</p>}
                                                        </div>
                                                        <div className="space-y-1 group">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 block">State</label>
                                                            <input
                                                                type="text"
                                                                className={`w-full px-3 py-2.5 rounded-xl bg-white border-2 font-bold text-sm text-slate-700 shadow-sm focus:outline-none transition-all ${errors.state ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="e.g. Maharashtra"
                                                                value={formData.state}
                                                                onChange={(e) => {
                                                                    setFormData({ ...formData, state: e.target.value });
                                                                    if (errors.state) setErrors({ ...errors, state: '' });
                                                                }}
                                                                onBlur={() => validateField('state')}
                                                            />
                                                            {errors.state && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.state}</p>}
                                                        </div>
                                                        <div className="space-y-1 group">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 block">Pincode</label>
                                                            <input
                                                                type="text"
                                                                maxLength={6}
                                                                className={`w-full px-3 py-2.5 rounded-xl bg-white border-2 font-bold text-sm text-slate-700 shadow-sm focus:outline-none transition-all ${errors.pincode ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                placeholder="e.g. 411001"
                                                                value={formData.pincode}
                                                                onChange={(e) => {
                                                                    const rawInput = e.target.value.replace(/\D/g, '').slice(0, 6);
                                                                    setFormData({ ...formData, pincode: rawInput });
                                                                    if (errors.pincode) setErrors({ ...errors, pincode: '' });
                                                                }}
                                                                onBlur={() => validateField('pincode')}
                                                            />
                                                            {errors.pincode && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.pincode}</p>}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Bank Details */}
                                                <div className="space-y-2.5">
                                                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block flex items-center gap-2">
                                                        <CreditCard size={14} className="text-primary" /> Bank Details for Payouts
                                                    </label>
                                                    <div className="grid md:grid-cols-2 gap-2.5">
                                                        <div className="space-y-1.5 group">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 block">Account Holder Name</label>
                                                            <div className="relative">
                                                                <FileText className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                                <input
                                                                    type="text"
                                                                    className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.accountHolderName ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                    placeholder="As per bank records"
                                                                    value={formData.accountHolderName}
                                                                    onChange={(e) => {
                                                                        setFormData({ ...formData, accountHolderName: e.target.value });
                                                                        if (errors.accountHolderName) setErrors({ ...errors, accountHolderName: '' });
                                                                    }}
                                                                    onBlur={() => validateField('accountHolderName')}
                                                                />
                                                            </div>
                                                            {errors.accountHolderName && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.accountHolderName}</p>}
                                                        </div>
                                                        <div className="space-y-1.5 group">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 block">Account Number</label>
                                                            <div className="relative">
                                                                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                                <input
                                                                    type="text"
                                                                    className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.bankAccountNumber ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                    placeholder="Bank account number"
                                                                    value={formData.bankAccountNumber}
                                                                    onChange={(e) => {
                                                                        const val = e.target.value.replace(/\D/g, '');
                                                                        setFormData({ ...formData, bankAccountNumber: val });
                                                                        if (errors.bankAccountNumber) setErrors({ ...errors, bankAccountNumber: '' });
                                                                    }}
                                                                    onBlur={() => validateField('bankAccountNumber')}
                                                                />
                                                            </div>
                                                            {errors.bankAccountNumber && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.bankAccountNumber}</p>}
                                                        </div>
                                                    </div>
                                                    <div className="grid md:grid-cols-2 gap-2.5">
                                                        <div className="space-y-1.5 group">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 block">Confirm Account Number</label>
                                                            <div className="relative">
                                                                <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                                <input
                                                                    type="password"
                                                                    onPaste={(e) => e.preventDefault()}
                                                                    className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.confirmBankAccountNumber ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                    placeholder="Re-enter account number"
                                                                    value={formData.confirmBankAccountNumber}
                                                                    onChange={(e) => {
                                                                        const val = e.target.value.replace(/\D/g, '');
                                                                        setFormData({ ...formData, confirmBankAccountNumber: val });
                                                                        if (errors.confirmBankAccountNumber) setErrors({ ...errors, confirmBankAccountNumber: '' });
                                                                    }}
                                                                    onBlur={() => validateField('confirmBankAccountNumber')}
                                                                />
                                                            </div>
                                                            {errors.confirmBankAccountNumber && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.confirmBankAccountNumber}</p>}
                                                        </div>
                                                        <div className="space-y-1.5 group">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 block">IFSC Code</label>
                                                            <div className="relative">
                                                                <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                                <input
                                                                    type="text"
                                                                    maxLength={11}
                                                                    className={`w-full pl-12 pr-4 py-2.5 sm:py-3 rounded-xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm uppercase ${errors.bankIfsc ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                                    placeholder="e.g. SBIN0001234"
                                                                    value={formData.bankIfsc}
                                                                    onChange={(e) => {
                                                                        setFormData({ ...formData, bankIfsc: e.target.value.toUpperCase().slice(0, 11) });
                                                                        if (errors.bankIfsc) setErrors({ ...errors, bankIfsc: '' });
                                                                    }}
                                                                    onBlur={() => validateField('bankIfsc')}
                                                                />
                                                            </div>
                                                            {errors.bankIfsc && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.bankIfsc}</p>}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Step 3 buttons */}
                                                <div className="flex gap-2.5 mt-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setFormStep(2)}
                                                        className="px-5 py-3 rounded-xl border-2 border-slate-200 text-slate-500 text-[10px] font-semibold uppercase tracking-wider hover:border-slate-300 hover:text-slate-700 transition-all h-12 flex items-center"
                                                    >
                                                        ← Back
                                                    </button>
                                                    <Button
                                                        variant="primary"
                                                        type="submit"
                                                        disabled={isLoading}
                                                        className="flex-1 py-3 rounded-xl text-[10px] font-semibold uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 h-12 relative overflow-hidden group"
                                                    >
                                                        {isLoading ? (
                                                            <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                                        ) : (
                                                            <>
                                                                Submit Application
                                                            </>
                                                        )}
                                                    </Button>
                                                </div>
                                            </motion.div>
                                        )}
                                    </form>
                                </>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="py-12 text-center"
                                >
                                    <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 text-green-600">
                                        <CheckCircle2 size={48} />
                                    </div>
                                    <h3 className="text-3xl font-semibold text-slate-900 mb-4 uppercase tracking-tighter">Application Sent!</h3>
                                    <p className="text-slate-500 font-bold mb-10 leading-relaxed">
                                        Success! Our partnership expert will reach out to <span className="text-slate-900">{formData.ownerName}</span> within 24 hours to onboard your <span className="text-primary font-black uppercase tracking-tight">{formData.partnerType === 'restaurant' ? 'Restaurant' : 'Tiffin Service'}</span>.
                                    </p>
                                    <Button
                                        onClick={() => setIsSubmitted(false)}
                                        variant="secondary"
                                        className="w-full py-5 text-[10px] font-semibold uppercase tracking-widest rounded-2xl"
                                    >
                                        Edit Application
                                    </Button>
                                </motion.div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </section>

            <section className="bg-[#0A0F1C] py-8 sm:py-12 relative overflow-hidden">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                        {stats.map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1, duration: 0.5 }}
                                className="text-center bg-white/[0.03] backdrop-blur-3xl border border-white/10 p-6 sm:p-8 rounded-[1.5rem] sm:rounded-[2rem] hover:bg-white/[0.06] transition-all duration-300 relative group overflow-hidden"
                            >
                                <div className="absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                                <div className="inline-flex p-4 rounded-full bg-white/5 border border-white/10 mb-6 text-primary shadow-[0_0_30px_rgba(255,138,0,0.15)] group-hover:scale-110 group-hover:text-white group-hover:bg-primary group-hover:shadow-[0_0_40px_rgba(255,138,0,0.4)] transition-all duration-300 relative z-10">
                                    <stat.icon size={28} strokeWidth={2} />
                                </div>
                                <h4 className="text-4xl md:text-5xl font-bold text-white mb-2 tracking-tighter relative z-10">{stat.value}</h4>
                                <p className="text-slate-400 text-[10px] md:text-xs font-semibold uppercase tracking-[0.2em] relative z-10">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits - Modern Cards */}
            {/* Benefits - Modern Cards */}
            <section id="benefits" className="pt-12 md:pt-20 pb-8 md:pb-12 bg-slate-50 relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                <div className="absolute -left-40 top-40 w-96 h-96 bg-primary/5 blur-3xl rounded-full" />
                <div className="absolute -right-40 bottom-40 w-96 h-96 bg-blue-500/5 blur-3xl rounded-full" />

                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="text-center mb-12 md:mb-16">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary border border-primary/20 text-[10px] font-bold uppercase tracking-widest mb-6"
                        >
                            <Star size={14} className="fill-primary" />
                            Premium Features
                        </motion.div>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-slate-900 tracking-tight mb-5 sm:mb-6 max-w-4xl mx-auto leading-[1.1]">
                            Build a resilient business with <br className="hidden md:block" /> <span className="text-primary relative inline-block">BringBite Advantage<svg className="absolute w-full h-3 -bottom-1 left-0 text-primary/30" viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="4" fill="none" /></svg></span>
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 md:gap-8">
                        {benefits.map((benefit, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.15 }}
                                className="bg-white p-6 sm:p-8 md:p-10 rounded-[1.5rem] sm:rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/40 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 group relative overflow-hidden z-10"
                            >
                                <div className={`absolute -right-10 -top-10 w-40 h-40 ${benefit.bg.replace('50', '100')} rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700 opacity-60`} />

                                <div className={`w-16 h-16 ${benefit.bg} border border-white shadow-sm rounded-2xl flex items-center justify-center mb-8 relative z-10 group-hover:scale-110 transition-transform duration-300`}>
                                    <benefit.icon className={benefit.color} size={28} strokeWidth={2.2} />
                                </div>
                                <h3 className="text-2xl font-semibold text-slate-900 mb-4 tracking-tight relative z-10">{benefit.title}</h3>
                                <p className="text-slate-500 leading-relaxed text-sm md:text-base relative z-10">{benefit.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Steps - Visual Timeline */}
            <section id="steps" className="pt-8 md:pt-12 pb-12 md:pb-20 bg-white relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="mb-12 md:mb-16 flex flex-col items-center text-center">
                        <span className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px] sm:text-[11px] bg-slate-100 px-5 py-2 rounded-full mb-6">4-Step Onboarding</span>
                        <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold text-slate-900 tracking-tight leading-[1.1]">
                            Setup is <span className="text-primary italic font-serif pr-2">Lightning Fast.</span>
                        </h2>
                    </div>

                    <div className="relative">
                        {/* Connecting Line (Desktop) */}
                        <div className="hidden lg:block absolute top-[2rem] left-[10%] right-[10%] h-[2px] bg-gradient-to-r from-transparent via-slate-200 to-transparent" />

                        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-8 relative z-10">
                            {[
                                { title: "Register", desc: "Fill out the quick form and upload basic docs.", icon: FileText, color: "text-blue-500", bg: "bg-blue-50" },
                                { title: "Approval", desc: "Our team reviews your menu and documents.", icon: ShieldCheck, color: "text-orange-500", bg: "bg-orange-50" },
                                { title: "Training", desc: "Quick walkthrough of our partner portal.", icon: Utensils, color: "text-purple-500", bg: "bg-purple-50" },
                                { title: "Go Live", desc: "Switch your store to active and start earning!", icon: Zap, color: "text-green-500", bg: "bg-green-50" },
                            ].map((step, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: idx * 0.15 }}
                                    className="relative flex flex-col items-center text-center group"
                                >
                                    <div className="bg-white p-3 rounded-full relative mb-6">
                                        <div className={`w-20 h-20 rounded-full flex items-center justify-center border-2 border-slate-100 group-hover:border-transparent ${step.bg} transition-all duration-300 relative z-10 shadow-sm group-hover:shadow-xl`}>
                                            <step.icon size={28} className={`text-slate-500 ${step.color} transition-colors duration-300`} strokeWidth={2} />
                                        </div>
                                        {/* Number Badge */}
                                        <div className="absolute -top-1 -right-1 w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center text-xs font-bold shadow-lg z-20">
                                            {idx + 1}
                                        </div>
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-3 tracking-tight">{step.title}</h3>
                                    <p className="text-slate-500 font-medium text-sm leading-relaxed max-w-[220px]">{step.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-12 md:py-20 bg-slate-900 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/20 blur-[150px] rounded-full -mr-96 -mt-96" />
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="text-center mb-12 md:mb-16">
                        <h2 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-semibold text-white uppercase tracking-tighter leading-[0.9] md:leading-none mb-6 md:mb-8">
                            TRUSTED BY <br className="sm:hidden" /> <span className="text-primary">CHEF'S</span> <br />
                            CITY-WIDE.
                        </h2>
                    </div>

                    <div className="grid lg:grid-cols-2 gap-8 md:gap-12">
                        {testimonials.map((t, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                className="bg-slate-800/50 backdrop-blur-sm border border-white/10 p-6 sm:p-8 md:p-14 rounded-[2rem] md:rounded-[4rem] relative hover:bg-slate-800 transition-all duration-300 shadow-2xl"
                            >
                                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-10 md:mb-12">
                                    <div className="relative shrink-0">
                                        <img src={t.image} alt={t.name} className="w-16 h-16 md:w-20 md:h-20 rounded-2xl md:rounded-3xl object-cover border-2 border-primary" />
                                        <div className="absolute -bottom-2 -right-2 bg-primary text-white p-1.5 rounded-xl shadow-lg">
                                            <Award size={14} />
                                        </div>
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="text-white font-semibold text-xl md:text-2xl uppercase tracking-tight">{t.name}</h4>
                                        <p className="text-primary text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.2em]">{t.role}</p>
                                    </div>
                                    <div className="flex text-primary gap-1">
                                        {[1, 2, 3, 4, 5].map(s => <Star key={s} size={12} fill="currentColor" />)}
                                    </div>
                                </div>
                                <p className="text-white text-lg md:text-2xl font-medium leading-relaxed opacity-90">"{t.text}"</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Final */}
            <section className="py-12 md:py-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="bg-[#03081F] rounded-[2rem] md:rounded-[5rem] p-8 sm:p-12 md:p-24 text-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-5 transition-opacity" />
                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 10, repeat: Infinity }}
                            className="absolute top-0 right-0 w-96 h-96 bg-primary/30 blur-[150px] rounded-full -mr-48 -mt-48"
                        />

                        <div className="relative z-10 max-w-4xl mx-auto">
                            <h2 className="text-4xl sm:text-6xl md:text-[90px] font-semibold text-white mb-6 md:mb-10 leading-[1] md:leading-[0.8] tracking-tighter uppercase">
                                Ready to <br className="sm:hidden" /><span className="text-primary">Dominate</span> <br className="hidden sm:block" />
                                Your Market?
                            </h2>
                            <p className="text-slate-400 text-base sm:text-lg md:text-xl mb-12 md:mb-16 font-bold leading-relaxed max-w-2xl mx-auto">
                                Join the elite circle of BringBite restaurant partners and transform your business today.
                                No upfront costs. Dedicated support. Proven growth.
                            </p>
                            <div className="flex flex-col sm:flex-row gap-6 justify-center">
                                <Button
                                    variant="primary"
                                    className="w-full sm:w-auto px-12 md:px-16 py-6 md:py-8 rounded-2xl text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.3em] shadow-[0_30px_60px_-15px_rgba(255,138,0,0.5)] h-20 group"
                                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                >
                                    Apply To Join
                                    <ArrowRight className="ml-2 group-hover:translate-x-2 transition-transform" />
                                </Button>
                                <Button
                                    variant="secondary"
                                    className="w-full sm:w-auto px-12 md:px-16 py-6 md:py-8 rounded-2xl text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.3em] bg-white/5 text-white border-white/10 hover:bg-white/10 h-20"
                                >
                                    Call Partner Support
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />

            <style dangerouslySetInnerHTML={{
                __html: `
                .outline-text {
                    color: transparent;
                    -webkit-text-stroke: 1px #FF8A00;
                }
                @media (min-width: 1024px) {
                    .outline-text {
                        -webkit-text-stroke: 2px #FF8A00;
                    }
                }
            ` }} />
        </div>
    );
};

export default RestaurantRegistrationView;
