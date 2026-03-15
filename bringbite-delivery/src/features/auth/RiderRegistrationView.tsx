import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bike, Zap, DollarSign, Clock,
    ChevronRight, CheckCircle2, Shield, Heart,
    Smartphone, CreditCard, MapPin,
    SmartphoneIcon, User, Star, ArrowRight, Mail,
    TrendingUp, ShieldCheck, Coffee, Lock, Eye, EyeOff, XCircle
} from 'lucide-react';
import Navbar from '../../shared/Navbar';
import Footer from '../../components/Footer';
import Button from '../../shared/Button';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { register, clearError } from '../../store/slices/authSlice';

const RiderRegistrationView = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { isLoading, error, isAuthenticated } = useAppSelector(state => state.auth);

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        phone: '',
        city: '',
        vehicleType: 'Bike',
        password: '',
        confirmPassword: ''
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        dispatch(clearError());
        if (isAuthenticated) {
            navigate('/delivery');
        }
        return () => {
            dispatch(clearError());
        };
    }, [isAuthenticated, navigate, dispatch]);

    const validateForm = () => {
        const newErrors: Record<string, string> = {};
        if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
        if (!formData.email.trim()) newErrors.email = 'Email is required';
        
        const phoneDigits = formData.phone.replace(/^\+91\s*/, '').replace(/\s/g, '');
        if (!phoneDigits) {
            newErrors.phone = 'Phone number is required';
        } else if (!/^[6-9]\d{9}$/.test(phoneDigits)) {
            newErrors.phone = 'Invalid 10-digit Indian number';
        }

        if (!formData.city.trim()) newErrors.city = 'City is required';
        
        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 8) {
            newErrors.password = 'Min 8 characters required';
        } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/.test(formData.password)) {
            newErrors.password = 'Must include A-Z, a-z, 0-9 & @$!%*?&';
        }

        if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        const cleanedPhone = formData.phone.replace(/^\+91\s*/, '').replace(/\s/g, '');
        const formattedVehicleType = formData.vehicleType.toUpperCase();

        const resultAction = await dispatch(register({
            email: formData.email,
            password: formData.password,
            fullName: formData.fullName,
            phone: cleanedPhone,
            vehicleType: formattedVehicleType,
            vehicleNumber: 'N/A' // Default for now
        }));

        if (register.fulfilled.match(resultAction)) {
            setIsSubmitted(true);
        }
    };

    const benefits = [
        {
            icon: TrendingUp,
            title: "Peak Earnings",
            description: "Maximize your income with surge pricing and performance-based weekly bonuses.",
            color: "from-orange-400 to-red-500"
        },
        {
            icon: Clock,
            title: "Absolute Flexibility",
            description: "No shifts, no bosses. Log in whenever you want and stay for as long as you like.",
            color: "from-blue-400 to-indigo-500"
        },
        {
            icon: Zap,
            title: "Instant Pay",
            description: "Access your earnings immediately after every delivery with our Express Cashout.",
            color: "from-yellow-400 to-orange-500"
        }
    ];

    const requirements = [
        { title: "Mobile Device", desc: "iOS 13+ or Android 8+ for the partner app.", icon: SmartphoneIcon },
        { title: "Your Vehicle", desc: "Bike, scooter, or cycle with valid registration.", icon: Bike },
        { title: "Verification", desc: "Proof of identity and valid bank account.", icon: CreditCard },
        { title: "Age Limit", desc: "Drivers must be 18 years or older to apply.", icon: User }
    ];

    return (
        <div className="min-h-screen bg-[#FDFCFB] selection:bg-primary selection:text-white">
            <Navbar platform="rider-landing" />

            {/* Hero Section */}
            <section className="relative isolate pt-10 pb-12 md:pt-16 md:pb-24 overflow-hidden min-h-[80vh] flex items-center bg-[#03081F]">
                {/* Background Image with Overlay */}
                <div className="absolute inset-0 z-[-1]">
                    <img
                        src="/images/rider_hero_bg.png"
                        alt="Hero BG"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#03081F]/90 via-[#03081F]/40 to-transparent" />
                    <div className="absolute inset-0 bg-[#03081F]/20 brightness-[0.8]" />
                </div>

                {/* Abstract Elements */}
                <div className="absolute top-0 right-0 w-1/2 h-full mesh-gradient opacity-10 blur-3xl -z-10" />

                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid lg:grid-cols-12 gap-6 lg:gap-12 items-center">
                        <div className="lg:col-span-7">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 border border-slate-200/50 backdrop-blur-sm text-dark text-xs font-bold uppercase tracking-wider mb-4 sm:mb-8 shadow-sm"
                            >
                                <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse" />
                                Now Hiring in 20+ Cities
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 }}
                                className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-semibold leading-[0.95] mb-4 sm:mb-8 tracking-tighter text-white"
                            >
                                START YOUR <br />
                                <span className="text-gradient drop-shadow-sm">FREEDOM</span> <br className="sm:hidden" /> <span className="italic font-light opacity-80">JOURNEY</span>
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="text-white/80 text-xl mb-6 sm:mb-10 max-w-xl leading-relaxed font-medium"
                            >
                                Join the BringBite fleet and turn your spare time into a lucrative income. Flexible hours, great perks, and a community that cares.
                            </motion.p>

                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="flex flex-wrap gap-4 items-center"
                            >
                                <div className="flex -space-x-3">
                                    {['RK', 'SM', 'AJ', 'PK'].map((initials, i) => (
                                        <div key={i} className={`w-12 h-12 rounded-full border-4 border-white flex items-center justify-center text-[10px] font-black text-white ${i === 0 ? 'bg-primary' : i === 1 ? 'bg-blue-600' : i === 2 ? 'bg-emerald-600' : 'bg-slate-700'}`}>
                                            {initials}
                                        </div>
                                    ))}
                                    <div className="w-12 h-12 rounded-full border-4 border-white bg-slate-900 flex items-center justify-center text-white text-xs font-bold">
                                        +2k
                                    </div>
                                </div>
                                <div className="text-sm font-bold text-white/60">
                                    <span className="text-white block">Trusted by 2,500+ riders</span>
                                    <div className="flex items-center gap-0.5 mt-0.5">
                                        {[1, 2, 3, 4, 5].map(i => <Star key={i} size={12} className="fill-primary text-primary" />)}
                                        <span className="ml-1 text-xs text-white/50">4.9 Overall Rating</span>
                                    </div>
                                </div>
                            </motion.div>
                        </div>

                        {/* Registration Form Card */}
                        <div className="lg:col-span-5 relative">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.4 }}
                                className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] p-5 sm:p-8 md:p-10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] relative z-10 border-t-8 border-primary md:max-w-md lg:max-w-none mx-auto mt-2 lg:mt-0"
                            >
                                {!isSubmitted ? (
                                    <>
                                        <div className="flex items-center justify-between mb-8">
                                            <div>
                                                <h2 className="text-3xl font-semibold text-[#03081F] tracking-tighter uppercase">Apply Today</h2>
                                                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mt-1">Onboard in less than 24 hours</p>
                                            </div>
                                            <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center shadow-inner">
                                                <Zap className="text-primary fill-primary/40" size={24} />
                                            </div>
                                        </div>

                                        {error && (
                                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-bold">
                                                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
                                                    <XCircle size={18} />
                                                </div>
                                                {error}
                                            </div>
                                        )}

                                        <form onSubmit={handleSubmit} noValidate className="grid gap-5">
                                             <div className="grid md:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Full Name</label>
                                                    <div className="relative group">
                                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                                                        <input
                                                            type="text"
                                                            className={`w-full pl-12 pr-4 py-4 rounded-2xl bg-white/50 border-2 focus:outline-none transition-all font-bold text-sm shadow-sm ${errors.fullName ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary focus:bg-white'}`}
                                                            placeholder="Name"
                                                            value={formData.fullName}
                                                            onChange={(e) => {
                                                                setFormData({ ...formData, fullName: e.target.value });
                                                                if (errors.fullName) setErrors({ ...errors, fullName: '' });
                                                            }}
                                                        />
                                                    </div>
                                                    {errors.fullName && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.fullName}</p>}
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Email Address</label>
                                                    <div className="relative group">
                                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                                                        <input
                                                            type="email"
                                                            className={`w-full pl-12 pr-4 py-4 rounded-2xl bg-white/50 border-2 focus:outline-none transition-all font-bold text-sm shadow-sm ${errors.email ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary focus:bg-white'}`}
                                                            placeholder="Email"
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

                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Phone Line</label>
                                                    <div className="relative group">
                                                        <Smartphone className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                                                        <span className="absolute left-11 top-1/2 -translate-y-1/2 text-slate-900 font-bold text-sm select-none pointer-events-none">+91</span>
                                                        <input
                                                            type="tel"
                                                            className={`w-full pl-[74px] pr-4 py-4 rounded-2xl bg-white/50 border-2 focus:outline-none transition-all font-bold text-sm shadow-sm ${errors.phone ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary focus:bg-white'}`}
                                                            placeholder="Enter phone number"
                                                            value={formData.phone.replace(/^\+91\s*/, '')}
                                                            onChange={(e) => {
                                                                const rawInput = e.target.value.replace(/^\+91\s*/, '');
                                                                setFormData({ ...formData, phone: '+91 ' + rawInput });
                                                                if (errors.phone) setErrors({ ...errors, phone: '' });
                                                            }}
                                                        />
                                                    </div>
                                                    {errors.phone && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.phone}</p>}
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Work City</label>
                                                    <div className="relative group">
                                                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                                                        <input
                                                            type="text"
                                                            className={`w-full pl-12 pr-4 py-4 rounded-2xl bg-white/50 border-2 focus:outline-none transition-all font-bold text-sm shadow-sm ${errors.city ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary focus:bg-white'}`}
                                                            placeholder="City Name"
                                                            value={formData.city}
                                                            onChange={(e) => {
                                                                setFormData({ ...formData, city: e.target.value });
                                                                if (errors.city) setErrors({ ...errors, city: '' });
                                                            }}
                                                        />
                                                    </div>
                                                    {errors.city && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.city}</p>}
                                                </div>
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Create Password</label>
                                                    <div className="relative group">
                                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                                                        <input
                                                            type={showPassword ? "text" : "password"}
                                                            className={`w-full pl-12 pr-10 py-4 rounded-2xl bg-white/50 border-2 focus:outline-none transition-all font-bold text-sm shadow-sm ${errors.password ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary focus:bg-white'}`}
                                                            placeholder="••••••••"
                                                            value={formData.password}
                                                            onChange={(e) => {
                                                                setFormData({ ...formData, password: e.target.value });
                                                                if (errors.password) setErrors({ ...errors, password: '' });
                                                            }}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowPassword(!showPassword)}
                                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors cursor-pointer p-1"
                                                        >
                                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                        </button>
                                                    </div>
                                                    {errors.password && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.password}</p>}
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Confirm Password</label>
                                                    <div className="relative group">
                                                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                                                        <input
                                                            type={showConfirmPassword ? "text" : "password"}
                                                            className={`w-full pl-12 pr-10 py-4 rounded-2xl bg-white/50 border-2 focus:outline-none transition-all font-bold text-sm shadow-sm ${errors.confirmPassword ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary focus:bg-white'}`}
                                                            placeholder="••••••••"
                                                            value={formData.confirmPassword}
                                                            onChange={(e) => {
                                                                setFormData({ ...formData, confirmPassword: e.target.value });
                                                                if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
                                                            }}
                                                        />
                                                        <button
                                                            type="button"
                                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors cursor-pointer p-1"
                                                        >
                                                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                                        </button>
                                                    </div>
                                                    {errors.confirmPassword && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.confirmPassword}</p>}
                                                </div>
                                            </div>

                                            <div className="space-y-1.5">
                                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Delivery Vehicle</label>
                                                <div className="grid grid-cols-3 gap-3">
                                                    {['Bike', 'Cycle', 'Scooter'].map((v) => (
                                                        <button
                                                            key={v}
                                                            type="button"
                                                            onClick={() => setFormData({ ...formData, vehicleType: v })}
                                                            className={`py-3 rounded-xl border-2 font-semibold text-xs transition-all ${formData.vehicleType === v ? 'border-[#FF8A00] bg-[#FF8A00] text-white shadow-lg shadow-[#FF8A00]/25' : 'border-slate-100 bg-white/50 text-slate-500 hover:border-slate-200'}`}
                                                        >
                                                            {v}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <Button
                                                variant="primary"
                                                type="submit"
                                                disabled={isLoading}
                                                className="w-full py-5 rounded-2xl text-xs font-semibold uppercase tracking-widest shadow-xl shadow-primary/30 mt-4 group h-16"
                                            >
                                                {isLoading ? (
                                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mx-auto"></div>
                                                ) : (
                                                    <span className="flex items-center justify-center gap-2">
                                                        Start Earning Now
                                                        <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                                                    </span>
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
                                        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8 text-green-500 shadow-inner">
                                            <CheckCircle2 size={48} />
                                        </div>
                                        <h3 className="text-3xl font-semibold text-dark mb-4 tracking-tighter uppercase">Success!</h3>
                                        <p className="text-slate-500 font-bold mb-10 leading-relaxed px-4">
                                            We've received your application. Our team will contact you at <span className="text-dark decoration-primary underline decoration-2">{formData.phone}</span> shortly.
                                        </p>
                                        <Button
                                            onClick={() => setIsSubmitted(false)}
                                            variant="secondary"
                                            className="w-full py-4 text-[10px] font-semibold uppercase tracking-widest rounded-2xl"
                                        >
                                            Apply with another profile
                                        </Button>
                                    </motion.div>
                                )}
                            </motion.div>

                            {/* Decorative Floating Elements */}
                            <div className="absolute -top-6 -right-6 w-24 h-24 bg-yellow-400 rounded-full blur-[60px] opacity-30 animate-pulse" />
                            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-primary rounded-full blur-[80px] opacity-20" />
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats Bar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 relative z-20">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8 bg-[#03081F] rounded-[2rem] md:rounded-[3rem] p-6 sm:p-10 md:p-12 relative overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 opacity-20">
                        <img
                            src="/images/stats_city_bg.png"
                            alt="City Stats"
                            className="w-full h-full object-cover grayscale"
                        />
                    </div>
                    <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-white/[0.05] to-transparent pointer-events-none" />
                    {[
                        { label: "Partner Benefits", value: "₹25k+", sub: "Top Monthly Earnings" },
                        { label: "Active Fleet", value: "10k+", sub: "Professional Partners" },
                        { label: "Order Coverage", value: "99%", sub: "Service Reliability" },
                        { label: "Support", value: "24/7", sub: "Priority Assistance" }
                    ].map((stat, i) => (
                        <div key={i} className={`relative z-10 text-center md:text-left border-white/10 ${i % 2 === 1 && i < 2 ? 'border-l md:border-l-0' : ''} ${i > 1 ? 'mt-4 md:mt-0 pt-4 md:pt-0 border-t md:border-t-0' : ''} ${i < 3 ? 'md:border-r' : ''} md:pr-8 last:pr-0`}>
                            <div className="text-2xl sm:text-3xl md:text-4xl font-semibold text-white mb-1">{stat.value}</div>
                            <div className="text-[#FF8A00] text-[8px] sm:text-[10px] font-semibold uppercase tracking-widest mb-1">{stat.label}</div>
                            <div className="text-white/60 text-[8px] sm:text-[10px] md:text-xs font-medium">{stat.sub}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Benefits Grid */}
            <section className="py-12 md:py-20 bg-slate-50/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="max-w-2xl mb-12 md:mb-16">
                        <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold text-dark tracking-tighter uppercase mb-6 leading-[0.95] md:leading-[0.9]">
                            WHY RIDERS <br />
                            <span className="text-primary italic">CHOOSE BRINGBITE</span>
                        </h2>
                        <div className="w-24 h-2 bg-primary rounded-full" />
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {benefits.map((benefit, idx) => (
                            <motion.div
                                key={idx}
                                whileHover={{ y: -10 }}
                                className="bg-white p-8 sm:p-10 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-2xl transition-all group overflow-hidden relative"
                            >
                                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${benefit.color} opacity-0 group-hover:opacity-5 transition-opacity rounded-bl-[5rem]`} />
                                <div className={`w-16 h-16 bg-gradient-to-br ${benefit.color} rounded-2xl flex items-center justify-center mb-10 shadow-lg shadow-orange-500/10`}>
                                    <benefit.icon className="text-white" size={32} />
                                </div>
                                <h3 className="text-2xl font-semibold text-dark mb-4 tracking-tight">{benefit.title}</h3>
                                <p className="text-slate-500 font-bold leading-relaxed">{benefit.description}</p>
                                <div className="mt-8 flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-widest cursor-pointer hover:gap-3 transition-all">
                                    Learn More <ChevronRight size={16} />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Requirements Section */}
            <section className="py-16 md:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="bg-[#03081F] rounded-[2.5rem] md:rounded-[4rem] p-8 md:p-20 relative overflow-hidden">
                        {/* Abstract Background */}
                        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
                        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-primary/10 rounded-full blur-[80px]" />

                        <div className="grid lg:grid-cols-2 gap-20 items-center relative z-10">
                            <div>
                                <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold text-white uppercase tracking-tighter mb-8 md:mb-10 leading-[0.95] md:leading-[0.9]">
                                    READY TO <br />
                                    <span className="text-primary italic">START?</span>
                                </h2>
                                <div className="grid sm:grid-cols-2 gap-10">
                                    {requirements.map((req, idx) => (
                                        <div key={idx} className="flex flex-col gap-4 group">
                                            <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center border border-primary/30 group-hover:bg-primary transition-all duration-300">
                                                <req.icon className="text-white group-hover:scale-110 transition-transform" size={24} />
                                            </div>
                                            <div>
                                                <h4 className="text-white font-semibold text-lg tracking-tight uppercase mb-2">{req.title}</h4>
                                                <p className="text-white/80 text-sm font-bold leading-relaxed">{req.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="relative">
                                <motion.div
                                    whileHover={{ scale: 1.02 }}
                                    className="relative bg-white/[0.03] p-8 sm:p-10 md:p-14 rounded-[2rem] md:rounded-[4rem] border border-white/10 backdrop-blur-md"
                                >
                                    <div className="w-20 h-20 bg-primary/20 rounded-3xl flex items-center justify-center mb-8 mx-auto">
                                        <ShieldCheck className="text-primary" size={40} />
                                    </div>
                                    <h3 className="text-2xl md:text-3xl font-semibold text-white text-center uppercase mb-4 md:mb-6 tracking-tight">Full Protection</h3>
                                    <p className="text-white/80 text-center font-bold leading-relaxed mb-8 md:mb-10 text-sm md:text-base">
                                        We prioritize your safety above all else. Every partner is fully insured from day one with our comprehensive accident coverage.
                                    </p>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white/10 p-4 rounded-2xl text-center border border-white/5">
                                            <div className="text-white font-semibold">24/7</div>
                                            <div className="text-[10px] text-white/80 uppercase tracking-widest font-semibold">Medical Aid</div>
                                        </div>
                                        <div className="bg-white/10 p-4 rounded-2xl text-center border border-white/5">
                                            <div className="text-white font-semibold">100%</div>
                                            <div className="text-[10px] text-white/80 uppercase tracking-widest font-semibold">Free Gear</div>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Bottom CTA */}
            <section className="py-24 text-center">
                <div className="max-w-4xl mx-auto px-6">
                    <h2 className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-semibold text-dark uppercase tracking-tighter mb-8 md:mb-10 leading-[0.95] md:leading-[1]">
                        DON'T JUST RIDE, <br />
                        <span className="text-primary italic">DELIVER FUTURE</span>
                    </h2>
                    <div className="flex justify-center">
                        <Button
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            variant="primary"
                            className="px-12 py-6 rounded-3xl text-sm font-semibold uppercase tracking-widest shadow-2xl shadow-primary/30"
                        >
                            Apply for Delivery Partner
                        </Button>
                    </div>
                    <div className="mt-12 flex flex-wrap justify-center gap-8 items-center opacity-40 grayscale opacity-50">
                        <span className="text-2xl font-semibold italic">FASTWAY</span>
                        <span className="text-2xl font-semibold italic">CITYMATE</span>
                        <span className="text-2xl font-semibold italic">DELIVERPRO</span>
                        <span className="text-2xl font-semibold italic">RIDERUN</span>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default RiderRegistrationView;
