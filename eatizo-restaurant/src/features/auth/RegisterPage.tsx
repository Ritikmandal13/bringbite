import { useState, useEffect } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import {
    TrendingUp, Users, ShieldCheck,
    CheckCircle2, Store,
    Star,
    ArrowRight, Award, Zap, AlertCircle,
    Calendar
} from 'lucide-react';
import Navbar from '../../shared/Navbar';
import Footer from '../../components/Footer';
import Button from '../../shared/Button';
import { useAppDispatch } from '../../store/hooks';
import { loginSuccess } from '../../store/slices/authSlice';
import authService from '../../services/auth.service';
import RegisterStep1, { Step1Data } from './RegisterStep1';
import RegisterStep2, { Step2Data } from './RegisterStep2';
import RegisterStep3, { Step3Data } from './RegisterStep3';

const RestaurantRegistrationView = () => {
    const dispatch = useAppDispatch();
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

    // Form step state
    const [formStep, setFormStep] = useState(1);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [validationErrors, setValidationErrors] = useState<string[]>([]);

    // Step 1 Data - Restaurant Info + Owner Details + Location
    const [step1Data, setStep1Data] = useState<Step1Data>({
        partnerType: 'restaurant',
        restaurantName: '',
        profileImage: null,
        ownerName: '',
        ownerEmail: '',
        ownerPhone: '+91 ',
        primaryContact: '',
        area: '',
        city: '',
        shopNo: '',
        floor: '',
        state: '',
        pinCode: '',
        landmark: '',
    });

    // Step 2 Data - PAN + GST + FSSAI + Bank
    const [step2Data, setStep2Data] = useState<Step2Data>({
        panNumber: '',
        panName: '',
        panFile: null,
        gstRegistered: 'no',
        gstNumber: '',
        fssaiNumber: '',
        fssaiExpiry: '',
        fssaiFile: null,
        accountNumber: '',
        reAccountNumber: '',
        ifsc: '',
        accountType: '',
        accountHolder: '',
    });

    // Step 3 Data - Authentication (Phone + OTP + Password)
    const [step3Data, setStep3Data] = useState<Step3Data>({
        phone: '+91 ',
        otp: '',
        password: '',
        confirmPassword: '',
    });

    const handleSubmit = async () => {
        setIsLoading(true);
        setValidationErrors([]);

        try {
            // Use FormData to support image upload
            const formData = new FormData();

            // Auth
            formData.append('email', step1Data.ownerEmail);
            formData.append('password', step3Data.password);

            // Business info
            formData.append('businessName', step1Data.restaurantName);
            formData.append('ownerName', step1Data.ownerName);
            formData.append('phone', step1Data.ownerPhone.replace(/^\+91\s*/, '').replace(/\D/g, ''));
            formData.append('primaryContact', step1Data.primaryContact);
            formData.append('type', step1Data.partnerType.toUpperCase());

            // Profile image
            if (step1Data.profileImage) {
                formData.append('profileImage', step1Data.profileImage);
            }

            // Location
            formData.append('address', step1Data.area);
            formData.append('city', step1Data.city);
            formData.append('state', step1Data.state || '');
            formData.append('pincode', step1Data.pinCode);
            if (step1Data.shopNo) formData.append('shopNo', step1Data.shopNo);
            if (step1Data.floor) formData.append('floor', step1Data.floor);
            if (step1Data.landmark) formData.append('landmark', step1Data.landmark);

            // Documents
            formData.append('panNumber', step2Data.panNumber);
            formData.append('panName', step2Data.panName);
            formData.append('fssaiNumber', step2Data.fssaiNumber);
            formData.append('fssaiExpiry', step2Data.fssaiExpiry);
            if (step2Data.gstRegistered === 'yes' && step2Data.gstNumber) {
                formData.append('gstNumber', step2Data.gstNumber);
            }

            // Document images
            if (step2Data.panFile) {
                formData.append('panImage', step2Data.panFile);
            }
            if (step2Data.fssaiFile) {
                formData.append('fssaiImage', step2Data.fssaiFile);
            }

            // Bank
            formData.append('accountNumber', step2Data.accountNumber);
            formData.append('ifscCode', step2Data.ifsc);
            formData.append('accountHolderName', step2Data.accountHolder);
            formData.append('accountType', step2Data.accountType);

            const response = await authService.registerWithFormData(formData);

            if (response.status === 'success') {
                setIsSubmitted(true);
                // Don't auto-login - restaurant needs admin approval first
                // Token will be used after approval
            }
        } catch (error: unknown) {
            const err = error as { response?: { data?: { message?: string; errors?: any[] } } };
            if (err.response?.data?.errors) {
                // Handle both string[] and object[] errors
                const errorMessages = err.response.data.errors.map((e: any) => 
                    typeof e === 'string' ? e : (e.msg || e.message || JSON.stringify(e))
                );
                setValidationErrors(errorMessages);
            } else if (err.response?.data?.message) {
                setValidationErrors([err.response.data.message]);
            } else {
                setValidationErrors(['An unexpected error occurred. Please try again.']);
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Stats data
    const stats = [
        { value: '500+', label: 'Partner Restaurants', icon: Store },
        { value: '50K+', label: 'Daily Orders', icon: Zap },
        { value: '₹10Cr+', label: 'Partner Revenue', icon: TrendingUp },
        { value: '4.8★', label: 'App Rating', icon: Award },
    ];

    // Benefits data
    const benefits = [
        {
            icon: TrendingUp,
            title: 'Increase Revenue',
            description: 'Reach more customers and grow your business with our platform.',
        },
        {
            icon: Users,
            title: 'Larger Customer Base',
            description: 'Access to thousands of hungry customers in your area.',
        },
        {
            icon: ShieldCheck,
            title: 'Secure Payments',
            description: 'Get paid on time with our secure payment system.',
        },
        {
            icon: Calendar,
            title: 'Flexible Hours',
            description: 'Set your own working hours and menu availability.',
        },
    ];

    return (
        <div className="min-h-screen bg-slate-50">
            <Navbar />

            {/* Hero Section */}
            <section className="relative bg-[#0A0F1C] overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-blue-500/10" />
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent" />
                <div className="max-w-7xl mx-auto px-6 py-12 md:py-20 relative z-10">
                    <div className="grid lg:grid-cols-2 gap-12 items-center">
                        {/* Left Content */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                        >
                            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white border border-white/20 text-[10px] font-bold uppercase tracking-widest mb-6">
                                <Star size={14} className="fill-primary text-primary" />
                                Partner with BringBite
                            </div>
                            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 tracking-tight leading-[1.1]">
                                Grow Your{' '}
                                <span className="text-primary relative">
                                    <AnimatePresence mode="wait">
                                        <motion.span
                                            key={wordIndex}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -20 }}
                                            transition={{ duration: 0.3 }}
                                            className="inline-block"
                                        >
                                            {cyclingWords[wordIndex]}
                                        </motion.span>
                                    </AnimatePresence>
                                </span>
                                <br />
                                with BringBite
                            </h1>
                            <p className="text-slate-400 text-base md:text-lg mb-8 max-w-lg leading-relaxed">
                                Join 500+ restaurants and tiffin services already growing their business. 
                                Get started in minutes with our simple onboarding process.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                <Button
                                    onClick={() => document.getElementById('registration-form')?.scrollIntoView({ behavior: 'smooth' })}
                                    className="px-8 py-4 text-[10px] font-semibold uppercase tracking-[0.2em] rounded-2xl shadow-2xl shadow-primary/30"
                                >
                                    Register Now
                                    <ArrowRight size={16} className="ml-2" />
                                </Button>
                            </div>
                        </motion.div>

                        {/* Right Content - Registration Form */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            id="registration-form"
                            className="bg-white rounded-3xl shadow-2xl shadow-slate-900/10 p-6 md:p-8"
                        >
                            {!isSubmitted ? (
                                <>
                                    {/* Progress Steps */}
                                    <div className="flex items-center justify-between mb-6">
                                        <button type="button" onClick={() => setFormStep(1)} className="flex flex-col items-center gap-1.5 w-16">
                                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${formStep >= 1 ? 'bg-primary text-white shadow-md shadow-primary/25' : 'border-2 border-slate-300 text-slate-400 bg-white'}`}>1</span>
                                            <span className={`text-[9px] font-bold uppercase tracking-widest transition-colors ${formStep === 1 ? 'text-slate-900' : 'text-slate-400'}`}>Details</span>
                                        </button>
                                        <div className="flex-1 h-0.5 mt-4 rounded-full overflow-hidden bg-slate-200">
                                            <div className={`h-full bg-primary rounded-full transition-all duration-500 ${formStep >= 2 ? 'w-full' : 'w-0'}`} />
                                        </div>
                                        <button type="button" onClick={() => { if (formStep >= 2) setFormStep(2); }} className="flex flex-col items-center gap-1.5 w-16">
                                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${formStep >= 2 ? 'bg-primary text-white shadow-md shadow-primary/25' : 'border-2 border-slate-300 text-slate-400 bg-white'}`}>2</span>
                                            <span className={`text-[9px] font-bold uppercase tracking-widest transition-colors ${formStep === 2 ? 'text-slate-900' : 'text-slate-400'}`}>Documents</span>
                                        </button>
                                        <div className="flex-1 h-0.5 mt-4 rounded-full overflow-hidden bg-slate-200">
                                            <div className={`h-full bg-primary rounded-full transition-all duration-500 ${formStep >= 3 ? 'w-full' : 'w-0'}`} />
                                        </div>
                                        <button type="button" onClick={() => { if (formStep >= 3) setFormStep(3); }} className="flex flex-col items-center gap-1.5 w-16">
                                            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${formStep >= 3 ? 'bg-primary text-white shadow-md shadow-primary/25' : 'border-2 border-slate-300 text-slate-400 bg-white'}`}>3</span>
                                            <span className={`text-[9px] font-bold uppercase tracking-widest transition-colors ${formStep === 3 ? 'text-slate-900' : 'text-slate-400'}`}>Auth</span>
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

                                    {/* Step Components */}
                                    <AnimatePresence mode="wait">
                                        {formStep === 1 && (
                                            <RegisterStep1
                                                key="step1"
                                                data={step1Data}
                                                onChange={setStep1Data}
                                                onNext={() => setFormStep(2)}
                                            />
                                        )}
                                        {formStep === 2 && (
                                            <RegisterStep2
                                                key="step2"
                                                data={step2Data}
                                                onChange={setStep2Data}
                                                onNext={() => setFormStep(3)}
                                                onBack={() => setFormStep(1)}
                                            />
                                        )}
                                        {formStep === 3 && (
                                            <RegisterStep3
                                                key="step3"
                                                data={step3Data}
                                                partnerType={step1Data.partnerType}
                                                onChange={setStep3Data}
                                                onBack={() => setFormStep(2)}
                                                onSubmit={handleSubmit}
                                                isLoading={isLoading}
                                            />
                                        )}
                                    </AnimatePresence>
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
                                    <p className="text-slate-500 font-bold mb-4 leading-relaxed">
                                        Success! Your application has been submitted for admin approval.
                                    </p>
                                    <p className="text-slate-500 mb-10 leading-relaxed">
                                        Our partnership expert will reach out to <span className="text-slate-900">{step1Data.ownerName}</span> within 24 hours to onboard your <span className="text-primary font-black uppercase tracking-tight">{step1Data.partnerType === 'restaurant' ? 'Restaurant' : 'Tiffin Service'}</span>.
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

            {/* Stats Section */}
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

            {/* Benefits Section */}
            <section className="pt-12 md:pt-20 pb-8 md:pb-12 bg-slate-50 relative overflow-hidden">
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

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {benefits.map((benefit, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: i * 0.1, duration: 0.5 }}
                                className="group bg-white rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-900/5 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 border border-slate-100 hover:border-primary/20"
                            >
                                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:scale-110 transition-all duration-500">
                                    <benefit.icon size={28} className="text-primary group-hover:text-white transition-colors" />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 mb-3">{benefit.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed">{benefit.description}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 md:py-24 bg-slate-50 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-primary/5 to-transparent" />
                <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 mb-6 tracking-tight">
                            Ready to grow your business?
                        </h2>
                        <p className="text-slate-500 text-lg mb-10 max-w-2xl mx-auto">
                            Join the BringBite family and start receiving orders from thousands of hungry customers in your area.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <Button
                                onClick={() => document.getElementById('registration-form')?.scrollIntoView({ behavior: 'smooth' })}
                                className="px-10 py-5 text-[10px] font-semibold uppercase tracking-[0.2em] rounded-2xl shadow-2xl shadow-primary/30"
                            >
                                Get Started Now
                                <ArrowRight size={16} className="ml-2" />
                            </Button>
                        </div>
                    </motion.div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default RestaurantRegistrationView;
