import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Bike, Zap, DollarSign, Clock,
    ChevronRight, CheckCircle2, Shield, Heart,
    Smartphone, CreditCard, MapPin,
    SmartphoneIcon, User, Star, ArrowRight, Mail,
    TrendingUp, ShieldCheck, Coffee, Lock, Eye, EyeOff, XCircle,
    ArrowLeft, Car, Fuel, FileText, Building2
} from 'lucide-react';
import Navbar from '../../shared/Navbar';
import Footer from '../../components/Footer';
import Button from '../../shared/Button';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { register, clearError, requestOtp, verifyOtp } from '../../store/slices/authSlice';
import api from '../../api/axios';

const RiderRegistrationView = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { isLoading, error, isAuthenticated } = useAppSelector(state => state.auth);

    // Form Steps & OTP
    const [step, setStep] = useState(1);
    const [otpStep, setOtpStep] = useState<'IDLE' | 'SENT' | 'VERIFIED'>('IDLE');
    const [otpInput, setOtpInput] = useState('');

    const [formData, setFormData] = useState({
        phone: '',
        fullName: '',
        email: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        zone: '',
        vehicleType: 'Bike',
        vehicleNumber: '',
        vehicleBrand: '',
        vehicleModel: '',
        drivingLicenseNumber: '',
        aadharNumber: '',
        panNumber: '',
        jobType: 'Freelance',
        accountNumber: '',
        ifscCode: '',
        bankName: '',
        accountHolderName: ''
    });

    const [isSubmitted, setIsSubmitted] = useState(false);
    const [localErrors, setLocalErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        dispatch(clearError());
        if (isAuthenticated && step < 6) {
            navigate('/delivery');
        }
        return () => {
            dispatch(clearError());
        };
    }, [isAuthenticated, navigate, dispatch, step]);

    const validateStep = () => {
        const errors: Record<string, string> = {};
        
        if (step === 1) {
            const phoneDigits = formData.phone.replace(/\D/g, '');
            if (!phoneDigits || phoneDigits.length !== 10) errors.phone = '* 10-digits required';
            if (otpStep === 'SENT' && otpInput.length < 6) errors.otp = '* Enter 6-digit OTP';
        } 
        else if (step === 2) {
            if (!formData.fullName.trim()) errors.fullName = '* Required';
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(formData.email)) errors.email = '* Invalid email address';
            if (!formData.address.trim()) errors.address = '* Required';
            if (!formData.city.trim()) errors.city = '* Required';
            if (!formData.state.trim()) errors.state = '* Required';
            if (formData.pincode.replace(/\D/g, '').length !== 6) errors.pincode = '* 6-digit pincode required';
        } 
        else if (step === 3) {
            if (formData.vehicleType !== 'Cycle' && !formData.vehicleNumber.trim()) {
                errors.vehicleNumber = '* Vehicle registration number required';
            }
            if (formData.vehicleType !== 'Cycle' && !formData.vehicleBrand.trim()) {
                errors.vehicleBrand = '* Vehicle brand required';
            }
            if (formData.vehicleType !== 'Cycle' && !formData.vehicleModel.trim()) {
                errors.vehicleModel = '* Vehicle model required';
            }
        } 
        else if (step === 4) {
            if (formData.aadharNumber.replace(/\D/g, '').length !== 12) errors.aadharNumber = '* 12-digit Aadhar required';
            
            const cleanPan = formData.panNumber.replace(/\s/g, '').toUpperCase();
            if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(cleanPan)) {
                errors.panNumber = '* Invalid PAN format (Example: ABCDE1234F)';
            }
            
            if (!formData.drivingLicenseNumber.trim()) {
                errors.drivingLicenseNumber = '* Driving license required';
            }
        }
        else if (step === 5) {
            if (!formData.accountNumber.trim()) errors.accountNumber = '* Required';
            const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
            if (!ifscRegex.test(formData.ifscCode.toUpperCase())) {
                errors.ifscCode = '* Invalid IFSC (Example: HDFC0001234)';
            }
            if (!formData.bankName.trim()) errors.bankName = '* Required';
            if (!formData.accountHolderName.trim()) errors.accountHolderName = '* Required';
        }

        // Preserve "Already registered" errors from API checks
        Object.keys(localErrors).forEach(key => {
            if (localErrors[key].includes('registered') && !errors[key]) {
                errors[key] = localErrors[key];
            }
        });

        setLocalErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleNext = async () => {
        if (!validateStep()) return;

        if (step === 1) {
            if (otpStep === 'IDLE') {
                const result = await dispatch(requestOtp(formData.phone.replace(/\D/g, '')));
                if (requestOtp.fulfilled.match(result)) {
                    setOtpStep('SENT');
                }
            } else if (otpStep === 'SENT') {
                const result = await dispatch(verifyOtp({ phone: formData.phone.replace(/\D/g, ''), otp: otpInput }));
                if (verifyOtp.fulfilled.match(result)) {
                    const data = result.payload as any;
                    if (data.isNewUser) {
                        setOtpStep('VERIFIED');
                        setStep(2);
                    }
                }
            }
            return;
        }

        setStep(s => s + 1);
    };

    const handlePrev = () => {
        if (step === 2) {
            setStep(1);
            setOtpStep('IDLE');
            setOtpInput('');
        } else {
            setStep(s => Math.max(1, s - 1));
        }
        setLocalErrors({});
        dispatch(clearError());
    };

    const handleSubmitComplete = async () => {
        if (!validateStep()) return;

        const cleanedPhone = formData.phone.replace(/\D/g, '');
        const formattedVehicleType = formData.vehicleType.toUpperCase();

        const payload = {
            email: formData.email,
            password: 'DUMMYPASSWORD123', 
            fullName: formData.fullName,
            phone: cleanedPhone,
            address: formData.address.trim(),
            city: formData.city.trim(),
            state: formData.state.trim(),
            pincode: formData.pincode.trim(),
            zone: `${formData.city}, ${formData.state}, India`,
            vehicleType: formattedVehicleType,
            vehicleNumber: formData.vehicleNumber.trim() || 'N/A',
            vehicleBrand: formData.vehicleBrand.trim() || 'N/A',
            vehicleModel: formData.vehicleModel.trim() || 'N/A',
            drivingLicenseNumber: formData.drivingLicenseNumber.trim(),
            aadharNumber: formData.aadharNumber.replace(/\D/g, ''),
            panNumber: formData.panNumber.replace(/\s/g, '').toUpperCase(),
            jobType: formData.jobType,
            signupMethod: 'Phone'
        };

        const resultAction = await dispatch(register(payload));

        if (register.fulfilled.match(resultAction)) {
            try {
                if (formData.accountNumber) {
                    await api.put('/delivery/auth/bank', {
                        accountNumber: formData.accountNumber,
                        ifscCode: formData.ifscCode.toUpperCase(),
                        bankName: formData.bankName,
                        accountHolderName: formData.accountHolderName
                    });
                }
            } catch (err) {
                console.log('Bank details failed:', err);
            }
            
            setIsSubmitted(true);
            setStep(6);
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

    const checkFieldExistence = async (name: string, value: string) => {
        if (!value) return;
        try {
            const res = await api.get(`/delivery/auth/check-existence?${name}=${value}`);
            if (res.data.exists) {
                setLocalErrors(prev => ({ ...prev, [name]: `* ${res.data.message}` }));
            }
        } catch (err) {
            console.error('Existence check failed:', err);
        }
    };

    const renderInput = (
        name: keyof typeof formData, 
        label: string, 
        icon: any, 
        type = "text", 
        placeholder = "",
        uppercase = false,
        disabled = false,
        maxLength?: number,
        typeNumberOnly = false,
        typeAlphanumericOnly = false
    ) => {
        const Icon = icon;
        return (
            <div className="space-y-1.5 w-full">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">
                    {label} {localErrors[name] && <span className="text-red-500 normal-case ml-2">{localErrors[name]}</span>}
                </label>
                <div className="relative group">
                    <Icon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                    <input
                        type={type}
                        disabled={disabled}
                        maxLength={maxLength}
                        className={`w-full pl-12 pr-4 py-4 rounded-2xl bg-white/50 border-2 focus:outline-none transition-all font-bold text-sm shadow-sm ${localErrors[name] ? 'border-red-500 focus:border-red-500 bg-red-50/50' : 'border-slate-100 focus:border-primary focus:bg-white'} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                        placeholder={placeholder}
                        onBlur={() => {
                            if (name === 'email' || name === 'phone' || name === 'aadharNumber' || name === 'panNumber') {
                                checkFieldExistence(name, formData[name]);
                            }
                        }}
                        value={formData[name]}
                        onChange={(e) => {
                            let val = e.target.value;
                            if (typeNumberOnly) {
                                val = val.replace(/\D/g, '');
                            }
                            if (typeAlphanumericOnly) {
                                val = val.replace(/[^a-zA-Z0-9]/g, '');
                            }
                            if (maxLength && val.length > maxLength) {
                                val = val.substring(0, maxLength);
                            }
                            if (uppercase) val = val.toUpperCase();
                            setFormData({ ...formData, [name]: val });
                            if (localErrors[name]) setLocalErrors({ ...localErrors, [name]: '' });
                        }}
                    />
                </div>
            </div>
        );
    };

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

                <div className="max-w-7xl mx-auto px-6 w-full">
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
                        </div>

                        {/* Registration Form Card */}
                        <div className="lg:col-span-5 relative">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.4 }}
                                className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] p-5 sm:p-8 md:p-10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] relative z-10 border-t-8 border-primary md:max-w-md lg:max-w-none mx-auto mt-2 lg:mt-0"
                            >
                                {step < 6 ? (
                                    <>
                                        {/* Stepper Dots inside the form */}
                                        <div className="flex justify-center gap-2 mb-8">
                                            {[1,2,3,4,5].map(i => (
                                                <div key={i} className={`w-2 h-2 rounded-full transition-all ${step === i ? 'w-6 bg-primary' : step > i ? 'bg-primary/50' : 'bg-slate-200'}`} />
                                            ))}
                                        </div>

                                        <div className="flex items-center justify-between mb-8">
                                            <div>
                                                <h2 className="text-3xl font-semibold text-[#03081F] tracking-tighter uppercase">
                                                    {step === 1 ? 'Phone Login' : step === 2 ? 'Basic Details' : step === 3 ? 'Vehicle Info' : step === 4 ? 'KYC Docs' : 'Bank Salary Act'}
                                                </h2>
                                                <p className="text-slate-500 text-[10px] font-semibold uppercase tracking-widest mt-1">
                                                    Step {step} of 5
                                                </p>
                                            </div>
                                            <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center shadow-inner">
                                                <Zap className="text-primary fill-primary/20" size={24} />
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

                                        <form onSubmit={(e) => { e.preventDefault(); step === 5 ? handleSubmitComplete() : handleNext(); }} noValidate className="grid gap-5">
                                            
                                            {/* STEP 1: Phone & OTP */}
                                            {step === 1 && (
                                                <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="space-y-5">
                                                    {renderInput('phone', 'Phone Number', Smartphone, 'tel', '9999999999', false, otpStep === 'SENT', 10, true)}
                                                    
                                                    {otpStep === 'SENT' && (
                                                        <motion.div initial={{opacity:0, height:0}} animate={{opacity:1, height:'auto'}} className="space-y-1.5 w-full">
                                                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">
                                                                Enter 6-Digit OTP {localErrors.otp && <span className="text-red-500 normal-case ml-2">{localErrors.otp}</span>}
                                                            </label>
                                                            <div className="relative group">
                                                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={18} />
                                                                <input
                                                                    type="text"
                                                                    maxLength={6}
                                                                    value={otpInput}
                                                                    onChange={(e) => {
                                                                        setOtpInput(e.target.value.replace(/\D/g, ''));
                                                                         if (localErrors.otp) setLocalErrors({ ...localErrors, otp: '' });
                                                                    }}
                                                                    className={`w-full pl-12 pr-4 py-4 rounded-2xl bg-white/50 border-2 focus:outline-none transition-all font-bold tracking-widest text-sm shadow-sm ${localErrors.otp ? 'border-red-500 focus:border-red-500' : 'border-slate-100 focus:border-primary focus:bg-white'}`}
                                                                    placeholder="123456"
                                                                />
                                                            </div>
                                                            <div className="flex justify-end mt-1">
                                                                <button type="button" onClick={() => { setOtpStep('IDLE'); setOtpInput(''); }} className="text-[10px] text-primary font-bold uppercase tracking-widest">
                                                                    Change Number
                                                                </button>
                                                            </div>
                                                        </motion.div>
                                                    )}
                                                </motion.div>
                                            )}

                                            {/* STEP 2: Basics */}
                                            {step === 2 && (
                                                <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="space-y-5">
                                                    {renderInput('fullName', 'Full Name (As per Aadhar)', User, 'text', 'John Doe')}
                                                    {renderInput('email', 'Email Address', Mail, 'email', 'name@example.com')}
                                                    {renderInput('address', 'Full Address', MapPin, 'text', 'House No, Street, Area')}
                                                    <div className="grid grid-cols-2 gap-3">
                                                        {renderInput('city', 'City', MapPin, 'text', 'Mainpuri')}
                                                        {renderInput('state', 'State', MapPin, 'text', 'Uttar Pradesh')}
                                                    </div>
                                                    {renderInput('pincode', 'Pincode', MapPin, 'text', '205001', false, false, 6, true)}
                                                </motion.div>
                                            )}

                                            {/* STEP 3: Vehicle */}
                                            {step === 3 && (
                                                <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="space-y-5">
                                                    <div className="space-y-1.5">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Delivery Vehicle</label>
                                                        <div className="grid grid-cols-3 gap-3">
                                                            {['Bike', 'Cycle', 'Scooter'].map((v) => (
                                                                <button
                                                                    key={v}
                                                                    type="button"
                                                                    onClick={() => setFormData({ ...formData, vehicleType: v, vehicleNumber: v === 'Cycle' ? '' : formData.vehicleNumber })}
                                                                    className={`py-3 rounded-xl border-2 font-semibold text-xs transition-all ${formData.vehicleType === v ? 'border-primary bg-primary/10 text-primary shadow-sm' : 'border-slate-100 bg-white/50 text-slate-500 hover:border-slate-200'}`}
                                                                >
                                                                    {v}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    {formData.vehicleType !== 'Cycle' && (
                                                        <>
                                                            {renderInput('vehicleNumber', 'Vehicle Reg. Number (RC)', Car, 'text', 'HR 26 AB 1234', true, false, 12, false, true)}
                                                            <div className="grid grid-cols-2 gap-3">
                                                                {renderInput('vehicleBrand', 'Brand', Car, 'text', 'Honda')}
                                                                {renderInput('vehicleModel', 'Model', Car, 'text', 'Activa')}
                                                            </div>
                                                        </>
                                                    )}
                                                    <div className="space-y-1.5">
                                                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Job Type</label>
                                                        <div className="grid grid-cols-3 gap-3">
                                                            {['Freelance', 'Full-time', 'Part-time'].map((j) => (
                                                                <button
                                                                    key={j}
                                                                    type="button"
                                                                    onClick={() => setFormData({ ...formData, jobType: j })}
                                                                    className={`py-3 rounded-xl border-2 font-semibold text-xs transition-all ${formData.jobType === j ? 'border-primary bg-primary/10 text-primary shadow-sm' : 'border-slate-100 bg-white/50 text-slate-500 hover:border-slate-200'}`}
                                                                >
                                                                    {j}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}

                                            {/* STEP 4: KYC */}
                                            {step === 4 && (
                                                <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="space-y-5">
                                                    {renderInput('aadharNumber', 'Aadhar Number (12 Digits)', FileText, 'text', 'xxxx xxxx xxxx', false, false, 12, true)}
                                                    {renderInput('panNumber', 'PAN Number', CreditCard, 'text', 'ABCDE1234F', true, false, 10, false, true)}
                                                    {renderInput('drivingLicenseNumber', 'Driving License Number', FileText, 'text', 'DL1234567890', true, false, 20)}
                                                </motion.div>
                                            )}

                                            {/* STEP 5: Bank */}
                                            {step === 5 && (
                                                <motion.div initial={{opacity:0, x:20}} animate={{opacity:1, x:0}} className="space-y-5">
                                                    {renderInput('bankName', 'Bank Name', Building2, 'text', 'HDFC Bank')}
                                                    {renderInput('accountNumber', 'Account Number', CreditCard, 'text', 'xxx xxxx xxxx', false, false, 18, true)}
                                                    {renderInput('ifscCode', 'IFSC Code', FileText, 'text', 'HDFC0001234', true, false, 11, false, true)}
                                                    {renderInput('accountHolderName', 'Account Holder Name', User, 'text', 'John Doe')}
                                                </motion.div>
                                            )}

                                            {/* Form Buttons */}
                                            <div className="flex gap-3 mt-4 pt-2 border-t border-slate-100">
                                                {step > 1 && (
                                                    <Button type="button" onClick={handlePrev} variant="secondary" className="px-5 py-4 rounded-2xl">
                                                        <ArrowLeft size={18} />
                                                    </Button>
                                                )}
                                                <Button
                                                    variant="primary"
                                                    type="submit"
                                                    disabled={isLoading}
                                                    className="w-full py-4 rounded-2xl text-xs font-semibold uppercase tracking-widest shadow-xl shadow-primary/30 flex items-center justify-center gap-2"
                                                >
                                                    {isLoading ? (
                                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                    ) : (
                                                        <>
                                                           {step === 1 && otpStep === 'IDLE' ? 'Get OTP' : step === 1 && otpStep === 'SENT' ? 'Verify OTP' : step === 5 ? 'Submit Profile' : 'Proceed'}
                                                           {step !== 5 && <ArrowRight size={18} />}
                                                        </>
                                                    )}
                                                </Button>
                                            </div>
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
                                            onClick={() => navigate('/delivery')}
                                            variant="primary"
                                            className="w-full py-4 text-[10px] font-semibold uppercase tracking-widest rounded-2xl"
                                        >
                                            Go to Dashboard
                                        </Button>
                                    </motion.div>
                                )}
                            </motion.div>

                            {/* Decorative Floating Elements */}
                            <div className="absolute -top-6 -right-6 w-24 h-24 bg-yellow-400 rounded-full blur-[60px] opacity-30 animate-pulse pointer-events-none" />
                            <div className="absolute -bottom-6 -left-6 w-32 h-32 bg-primary rounded-full blur-[80px] opacity-20 pointer-events-none" />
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
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Requirements Section */}
            <section className="py-16 md:py-24">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="bg-[#03081F] rounded-[2.5rem] md:rounded-[4rem] p-8 md:p-20 relative overflow-hidden">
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
                                        We prioritize your safety above all else. Every partner is fully insured from day one.
                                    </p>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    );
};

export default RiderRegistrationView;
