import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
    Utensils, TrendingUp, Users, ShieldCheck,
    CheckCircle2, Store,
    MapPin, Phone, Mail, FileText, Star,
    ArrowRight, Award, Zap, ChefHat, AlertCircle, Lock
} from 'lucide-react';
import Navbar from '../../shared/Navbar';
import Footer from '../../components/Footer';
import Button from '../../shared/Button';
import { useAppDispatch } from '../../store/hooks';
import { loginSuccess } from '../../store/slices/authSlice';
import authService from '../../services/auth.service';

const RestaurantRegistrationView = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [formData, setFormData] = useState({
        partnerType: 'restaurant', // 'restaurant' or 'tiffin'
        restaurantName: '',
        ownerName: '',
        email: '',
        phone: '+91 ',
        cuisine: '',
        address: '',
        password: '',
        city: '',
        state: '',
        pincode: ''
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [validationErrors, setValidationErrors] = useState<string[]>([]);
    const { scrollYProgress } = useScroll();
    useTransform(scrollYProgress, [0, 0.2], [1, 0]);

    const validateForm = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.restaurantName.trim()) {
            newErrors.restaurantName = `${formData.partnerType === 'restaurant' ? 'Restaurant' : 'Tiffin Service'} name is required`;
        } else if (formData.restaurantName.length < 3) {
            newErrors.restaurantName = 'Name must be at least 3 characters long';
        }

        if (!formData.ownerName.trim()) {
            newErrors.ownerName = 'Owner name is required';
        } else if (formData.ownerName.length < 3) {
            newErrors.ownerName = 'Owner name must be at least 3 characters long';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^\S+@\S+\.\S+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!formData.phone.replace(/^\+91\s*/, '').trim()) {
            newErrors.phone = 'Phone number is required';
        } else if (!/^\+91\s[0-9]{10}$/.test(formData.phone)) {
            newErrors.phone = 'Please enter a valid 10-digit phone number';
        }

        if (!formData.address.trim()) {
            newErrors.address = 'Location address is required';
        } else if (formData.address.length < 10) {
            newErrors.address = 'Please provide a detailed address';
        }

        if (!formData.city.trim()) {
            newErrors.city = 'City is required';
        } else if (formData.city.length < 2) {
            newErrors.city = 'City name must be at least 2 characters';
        }

        if (!formData.state.trim()) {
            newErrors.state = 'State is required';
        } else if (formData.state.length < 2) {
            newErrors.state = 'State name must be at least 2 characters';
        }

        if (!formData.pincode.trim()) {
            newErrors.pincode = 'Pincode is required';
        } else if (!/^\d{6}$/.test(formData.pincode)) {
            newErrors.pincode = 'Pincode must be 6 digits';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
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
                address: formData.address.trim(),
                city: formData.city.trim(),
                state: formData.state.trim(),
                pincode: formData.pincode.trim(),
            };

            console.log('📤 API Request Data:', apiData);

            const response = await authService.register(apiData);
            console.log('✅ API Response:', response);
            
            dispatch(loginSuccess({
                restaurant: response.data.restaurant,
                token: response.data.token,
            }));
            
            console.log('✅ Redux Updated, showing success message');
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
            <section className="relative min-h-[calc(100vh-56px)] flex py-8 lg:py-12 overflow-hidden">
                {/* Background Video/Image with Parallax */}
                <div className="absolute inset-0 z-0">
                    <img
                        src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop"
                        alt="Background"
                        className="w-full h-full object-cover scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/80 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                </div>

                <div className="max-w-7xl mx-auto px-6 relative z-10 w-full mt-4 lg:mt-8 mb-auto">
                    <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.8 }}
                            className="text-center lg:text-left pt-2 lg:pt-0"
                        >
                            <div className="inline-flex items-center gap-3 px-5 py-2 rounded-full bg-primary/20 backdrop-blur-md text-white border border-white/10 text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.2em] mb-4 sm:mb-8 shadow-xl">
                                <Award size={14} className="text-primary animate-pulse" />
                                India's #1 Restaurant Growth Platform
                            </div>

                            <h1 className="text-4xl sm:text-6xl lg:text-[85px] xl:text-[90px] font-semibold leading-[1] lg:leading-[0.95] tracking-tighter text-white mb-4 sm:mb-8 drop-shadow-2xl">
                                SKYROCKET <br className="hidden sm:block" />
                                <span className="text-primary">YOUR SALES.</span>
                            </h1>

                            <p className="text-white/80 text-base sm:text-lg md:text-xl font-medium max-w-lg leading-relaxed mb-6 lg:mb-10 border-l-4 border-primary pl-6 mx-auto lg:mx-0">
                                Whether you run a high-end restaurant or a home-cooked tiffin service, bring your kitchen to thousands of customers with our lightning-fast delivery network.
                            </p>

                            {/* Removed Partner Login button from here since it's now in the navbar */}
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            id="register-form"
                            className="bg-white/95 backdrop-blur-2xl rounded-[2.5rem] p-5 sm:p-10 lg:p-12 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border border-white/20 relative"
                        >
                            {!isSubmitted ? (
                                <>
                                    <div className="absolute -top-4 -right-2 sm:-top-6 sm:-right-6 w-16 h-16 sm:w-24 sm:h-24 bg-white rounded-2xl sm:rounded-3xl flex flex-col items-center justify-center text-primary shadow-xl sm:shadow-2xl rotate-12 border border-slate-50 z-10">
                                        <span className="text-sm sm:text-2xl font-bold mb-0 leading-tight">FREE</span>
                                        <span className="text-[6px] sm:text-[8px] font-bold uppercase tracking-widest">Sign Up</span>
                                    </div>

                                    <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 mb-1.5 sm:mb-2 uppercase tracking-tight pr-12 sm:pr-0">Become a Partner</h2>
                                    <p className="text-slate-400 text-[10px] font-semibold uppercase tracking-widest mb-5 sm:mb-6">Start Selling in under 48 hours</p>

                                    {/* Backend Validation Errors */}
                                    {validationErrors.length > 0 && (
                                        <motion.div
                                            initial={{ opacity: 0, y: -10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl max-h-48 overflow-y-auto"
                                        >
                                            <div className="flex items-start gap-3">
                                                <AlertCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
                                                <div className="flex-1">
                                                    {validationErrors.map((err, idx) => (
                                                        <p key={idx} className="text-sm text-red-700 font-medium mb-1">
                                                            • {err}
                                                        </p>
                                                    ))}
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    {/* Partner Type Selection */}
                                    <div className="grid grid-cols-2 gap-3 mb-6 lg:mb-8">
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, partnerType: 'restaurant' })}
                                            className={`p-3 sm:p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${formData.partnerType === 'restaurant'
                                                ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10'
                                                : 'border-slate-100 hover:border-slate-200 text-slate-400'
                                                }`}
                                        >
                                            <Store size={24} />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Restaurant</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setFormData({ ...formData, partnerType: 'tiffin' })}
                                            className={`p-3 sm:p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${formData.partnerType === 'tiffin'
                                                ? 'border-primary bg-primary/5 text-primary shadow-lg shadow-primary/10'
                                                : 'border-slate-100 hover:border-slate-200 text-slate-400'
                                                }`}
                                        >
                                            <ChefHat size={24} />
                                            <span className="text-[10px] font-black uppercase tracking-widest">Tiffin Service</span>
                                        </button>
                                    </div>

                                    <form onSubmit={handleSubmit} noValidate className="space-y-3 sm:space-y-4">
                                        <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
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
                                                        className={`w-full pl-12 pr-4 py-3.5 sm:py-4 rounded-2xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.restaurantName ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                        placeholder={formData.partnerType === 'restaurant' ? "e.g. Spice Hub" : "e.g. Mom's Kitchen Tiffin"}
                                                        value={formData.restaurantName}
                                                        onChange={(e) => {
                                                            setFormData({ ...formData, restaurantName: e.target.value });
                                                            if (errors.restaurantName) setErrors({ ...errors, restaurantName: '' });
                                                        }}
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
                                                        className={`w-full pl-12 pr-4 py-3.5 sm:py-4 rounded-2xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.ownerName ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                        placeholder="Full Name"
                                                        value={formData.ownerName}
                                                        onChange={(e) => {
                                                            setFormData({ ...formData, ownerName: e.target.value });
                                                            if (errors.ownerName) setErrors({ ...errors, ownerName: '' });
                                                        }}
                                                    />
                                                </div>
                                                {errors.ownerName && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.ownerName}</p>}
                                            </div>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-3 sm:gap-4">
                                            <div className="space-y-1.5 group">
                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Phone</label>
                                                <div className="relative">
                                                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                    <span className="absolute left-11 top-1/2 -translate-y-1/2 text-slate-900 font-bold text-sm select-none pointer-events-none">+91</span>
                                                    <input
                                                        type="tel"
                                                        maxLength={10}
                                                        className={`w-full pl-[74px] pr-4 py-3.5 sm:py-4 rounded-2xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-300 shadow-sm ${errors.phone ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                        placeholder="Enter phone number"
                                                        value={formData.phone.replace(/^\+91\s*/, '')}
                                                        onChange={(e) => {
                                                            const rawInput = e.target.value.replace(/\D/g, '').slice(0, 10);
                                                            setFormData({ ...formData, phone: '+91 ' + rawInput });
                                                            if (errors.phone) setErrors({ ...errors, phone: '' });
                                                        }}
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
                                                        className={`w-full pl-12 pr-4 py-3.5 sm:py-4 rounded-2xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.email ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                        placeholder="hello@restaurant.com"
                                                        value={formData.email}
                                                        onChange={(e) => {
                                                            setFormData({ ...formData, email: e.target.value });
                                                            if (errors.email) setErrors({ ...errors, email: '' });
                                                        }}
                                                    />
                                                </div>
                                                {errors.email && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.email}</p>}
                                            </div>
                                        </div>

                                        <div className="space-y-1.5 group">
                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Password</label>
                                            <div className="relative">
                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                <input
                                                    type="password" required
                                                    className="w-full pl-12 pr-4 py-3.5 sm:py-4 rounded-2xl bg-white border-2 border-slate-100 focus:border-primary focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm"
                                                    placeholder="Min 8 chars with uppercase, number & special char"
                                                    value={formData.password}
                                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1.5 group">
                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">
                                                {formData.partnerType === 'restaurant' ? 'Restaurant Location' : 'Kitchen Address'}
                                            </label>
                                            <div className="relative">
                                                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                <input
                                                    type="text"
                                                    className={`w-full pl-12 pr-4 py-3.5 sm:py-4 rounded-2xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.address ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                    placeholder={formData.partnerType === 'restaurant' ? "Area" : "Your kitchen location"}
                                                    value={formData.address}
                                                    onChange={(e) => {
                                                        setFormData({ ...formData, address: e.target.value });
                                                        if (errors.address) setErrors({ ...errors, address: '' });
                                                    }}
                                                />
                                            </div>
                                            {errors.address && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.address}</p>}
                                        </div>

                                        <div className="grid md:grid-cols-3 gap-3 sm:gap-4">
                                            <div className="space-y-1.5 group">
                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">City</label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                    <input
                                                        type="text"
                                                        className={`w-full pl-12 pr-4 py-3.5 sm:py-4 rounded-2xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.city ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                        placeholder="e.g. Mumbai"
                                                        value={formData.city}
                                                        onChange={(e) => {
                                                            setFormData({ ...formData, city: e.target.value });
                                                            if (errors.city) setErrors({ ...errors, city: '' });
                                                        }}
                                                    />
                                                </div>
                                                {errors.city && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.city}</p>}
                                            </div>
                                            <div className="space-y-1.5 group">
                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">State</label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                    <input
                                                        type="text"
                                                        className={`w-full pl-12 pr-4 py-3.5 sm:py-4 rounded-2xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.state ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                        placeholder="e.g. Maharashtra"
                                                        value={formData.state}
                                                        onChange={(e) => {
                                                            setFormData({ ...formData, state: e.target.value });
                                                            if (errors.state) setErrors({ ...errors, state: '' });
                                                        }}
                                                    />
                                                </div>
                                                {errors.state && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.state}</p>}
                                            </div>
                                            <div className="space-y-1.5 group">
                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-900 ml-1 mb-1 block">Pincode</label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-primary transition-colors" size={18} />
                                                    <input
                                                        type="text"
                                                        maxLength={6}
                                                        className={`w-full pl-12 pr-4 py-3.5 sm:py-4 rounded-2xl bg-white border-2 focus:outline-none transition-all font-bold text-sm text-slate-900 placeholder:text-slate-400 shadow-sm ${errors.pincode ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary'}`}
                                                        placeholder="e.g. 400001"
                                                        value={formData.pincode}
                                                        onChange={(e) => {
                                                            const rawInput = e.target.value.replace(/\D/g, '').slice(0, 6);
                                                            setFormData({ ...formData, pincode: rawInput });
                                                            if (errors.pincode) setErrors({ ...errors, pincode: '' });
                                                        }}
                                                    />
                                                </div>
                                                {errors.pincode && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.pincode}</p>}
                                            </div>
                                        </div>

                                        <Button
                                            variant="primary"
                                            type="submit"
                                            disabled={isLoading}
                                            className="w-full py-5 rounded-2xl text-[10px] font-semibold uppercase tracking-[0.2em] shadow-2xl shadow-primary/30 mt-6 h-16 relative overflow-hidden group"
                                        >
                                            {isLoading ? (
                                                <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
                                            ) : (
                                                <>
                                                    Submit Application
                                                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                                </>
                                            )}
                                        </Button>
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

            <section className="bg-slate-900 py-12 sm:py-16 md:py-24 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #FF8A00 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
                        {stats.map((stat, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1 }}
                                className="text-center"
                            >
                                <div className="inline-flex p-4 md:p-6 rounded-2xl md:rounded-[2.5rem] bg-primary mb-4 md:mb-8 text-white shadow-[0_15px_35px_-10px_rgba(255,138,0,0.5)]">
                                    <stat.icon size={24} className="sm:w-8 sm:h-8 md:w-10 md:h-10" />
                                </div>
                                <h4 className="text-3xl sm:text-5xl md:text-7xl font-semibold text-white mb-1 md:mb-3 tracking-tighter">{stat.value}</h4>
                                <p className="text-slate-100 text-[9px] sm:text-[11px] md:text-[13px] font-semibold uppercase tracking-[0.2em] sm:tracking-[0.4em] opacity-80">{stat.label}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits - Modern Cards */}
            <section className="py-12 md:py-24 bg-[#FDFCFB] relative">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16 md:mb-24">
                        <motion.span
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            className="text-primary text-[10px] md:text-[12px] font-semibold uppercase tracking-[0.4em] mb-4 block"
                        >
                            The Advantage
                        </motion.span>
                        <h2 className="text-4xl sm:text-5xl md:text-7xl font-semibold text-slate-900 uppercase tracking-tighter mb-6 md:mb-8 max-w-4xl mx-auto leading-none">
                            WHY PARTNER WITH <br className="sm:hidden" /> <span className="text-primary">BRINGBITE?</span>
                        </h2>
                        <div className="w-24 md:w-32 h-2 bg-primary mx-auto rounded-full" />
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
                        {benefits.map((benefit, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.2 }}
                                className="bg-white p-8 md:p-12 rounded-[2.5rem] md:rounded-[3.5rem] border border-slate-100 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_80px_-20px_rgba(255,138,0,0.15)] transition-all duration-500 group"
                            >
                                <div className={`w-14 h-14 md:w-16 md:h-16 ${benefit.bg} rounded-2xl md:rounded-3xl flex items-center justify-center mb-8 md:mb-10 group-hover:scale-110 transition-transform duration-500`}>
                                    <benefit.icon className={benefit.color} size={28} />
                                </div>
                                <h3 className="text-xl md:text-2xl font-semibold text-slate-900 mb-4 md:mb-6 uppercase tracking-tight">{benefit.title}</h3>
                                <p className="text-slate-500 font-bold leading-relaxed mb-8 md:mb-10 text-sm md:text-base">{benefit.description}</p>
                                <button className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-widest text-slate-900 group-hover:text-primary transition-colors">
                                    Learn More <ArrowRight size={16} />
                                </button>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Steps - Visual Timeline */}
            <section className="py-20 md:py-32 overflow-hidden bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-16 md:mb-24 gap-8">
                        <div className="text-left">
                            <h2 className="text-4xl sm:text-5xl md:text-7xl font-semibold text-slate-900 uppercase tracking-tighter mb-4 md:mb-6 leading-none">
                                FROM <span className="text-primary">SIGNUP</span> <br className="hidden md:block" />
                                TO SELLING.
                            </h2>
                            <p className="text-slate-400 font-semibold uppercase tracking-[0.2em] text-[10px] sm:text-[11px] bg-slate-50 px-6 py-2 rounded-full inline-block">Lightning fast 4-step onboarding</p>
                        </div>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 md:gap-8 relative">
                        {[
                            { title: "Register", desc: "Fill out the quick form and upload basic docs.", icon: FileText },
                            { title: "Approval", desc: "Our team reviews your menu and documents.", icon: ShieldCheck },
                            { title: "Training", desc: "Quick walkthrough of our partner portal.", icon: Utensils },
                            { title: "Go Live", desc: "Switch your store to active and start earning!", icon: Zap },
                        ].map((step, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                                className="group relative"
                            >
                                <div className="text-[100px] md:text-[120px] font-semibold text-slate-50 absolute -top-16 md:-top-20 -left-4 z-0 pointer-events-none group-hover:text-primary/10 transition-colors duration-500">
                                    0{idx + 1}
                                </div>
                                <div className="relative z-10 pl-4">
                                    <div className="w-16 h-16 bg-white border-4 border-slate-100 rounded-2-xl md:rounded-2xl flex items-center justify-center mb-8 group-hover:border-primary group-hover:bg-primary group-hover:text-white transition-all duration-500 shadow-lg">
                                        <step.icon size={24} />
                                    </div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-4 uppercase tracking-tight">{step.title}</h3>
                                    <p className="text-slate-500 font-bold text-sm leading-relaxed">{step.desc}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section className="py-20 md:py-32 bg-slate-900 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-primary/20 blur-[150px] rounded-full -mr-96 -mt-96" />
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="text-center mb-20">
                        <h2 className="text-5xl sm:text-6xl md:text-8xl font-semibold text-white uppercase tracking-tighter leading-[0.9] md:leading-none mb-8">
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
                                className="bg-slate-800/50 backdrop-blur-sm border border-white/10 p-8 md:p-14 rounded-[3rem] md:rounded-[4rem] relative hover:bg-slate-800 transition-all duration-300 shadow-2xl"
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
            <section className="py-20 md:py-32">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="bg-[#03081F] rounded-[3rem] md:rounded-[5rem] p-10 sm:p-16 md:p-24 text-center relative overflow-hidden group">
                        <div className="absolute inset-0 bg-primary opacity-0 group-hover:opacity-5 transition-opacity" />
                        <motion.div
                            animate={{ scale: [1, 1.1, 1] }}
                            transition={{ duration: 10, repeat: Infinity }}
                            className="absolute top-0 right-0 w-96 h-96 bg-primary/30 blur-[150px] rounded-full -mr-48 -mt-48"
                        />

                        <div className="relative z-10 max-w-4xl mx-auto">
                            <h2 className="text-5xl sm:text-7xl md:text-[90px] font-semibold text-white mb-8 md:mb-10 leading-[0.9] md:leading-[0.8] tracking-tighter uppercase">
                                Ready to <span className="text-primary">Dominate</span> <br />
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
