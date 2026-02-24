import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Mail, Lock, Eye, EyeOff, BarChart3, TrendingUp, AlertCircle } from 'lucide-react';
import { useAppDispatch } from '../../store/hooks';
import { loginSuccess, loginFailure } from '../../store/slices/authSlice';
import authService from '../../services/auth.service';

const RestaurantAuthView = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
    const [validationErrors, setValidationErrors] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const validateForm = () => {
        const newErrors: { email?: string; password?: string } = {};
        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^\S+@\S+\.\S+$/.test(email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('🔐 Login Form Submit Started');
        console.log('📋 Form Data:', { email, password: '***' });

        if (!validateForm()) {
            return;
        }

        setValidationErrors([]);
        setIsLoading(true);

        try {
            const response = await authService.login({
                email: email.trim().toLowerCase(),
                password: password,
            });
            
            console.log('✅ Login Response:', response);
            
            dispatch(loginSuccess({
                restaurant: response.data.restaurant,
                token: response.data.token,
            }));
            
            console.log('✅ Login Successful, redirecting to dashboard...');
            navigate('/manage');
        } catch (err: any) {
            console.error('❌ Login Error:', err);
            console.error('❌ Error Response:', err.response?.data);
            console.error('❌ Full Error Object:', JSON.stringify(err, null, 2));
            
            const errorMessage = err.response?.data?.message || 'Login failed. Please try again.';
            const backendErrors = err.response?.data?.errors || [];
            
            console.log('📋 Extracted Error Message:', errorMessage);
            console.log('📋 Backend Errors Array:', backendErrors);
            
            if (backendErrors.length > 0) {
                console.log('❌ Backend Validation Errors:', backendErrors);
                setValidationErrors(backendErrors.map((e: any) => e.msg));
            } else {
                console.log('❌ General Error:', errorMessage);
                setValidationErrors([errorMessage]);
            }
            
            dispatch(loginFailure(errorMessage));
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex overflow-hidden font-sans">
            {/* Left: Brand/Visual Side - Professional Business Look */}
            <div className="hidden lg:flex w-1/2 relative items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src="httfessional Restaurant"
                        className="w-full h-full object-cover scale-105"
                    />
                    {/* Dark gradient overlay for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/95 via-slate-900/60 to-transparent"></div>

                    {/* Grid texture overlay */}
                    <div className="absolute inset-0 opacity-[0.05] pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(#ffffff 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }}
                    />
                </div>

                <div className="relative z-10 p-20 w-full max-w-2xl">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                    >
                        <div className="flex items-center gap-3 mb-16">
                            <img src="/logo.svg" alt="BringBite" className="h-10 w-auto brightness-0 invert" />
                            <span className="bg-white/10 backdrop-blur-md text-white text-[10px] font-semibold px-4 py-1.5 rounded-full uppercase tracking-widest border border-white/10">
                                Partner Portal
                            </span>
                        </div>

                        <h1 className="text-4xl sm:text-5xl md:text-7xl font-semibold text-white leading-[0.95] tracking-tight mb-8">
                            Empower your <br />
                            <span className="text-primary">culinary</span> <br />
                            <span className="opacity-90 uppercase">Enterprise.</span>
                        </h1>

                        <p className="text-slate-300 text-lg md:text-xl font-medium max-w-md leading-relaxed mb-20">
                            Access your BringBite dashboard to manage orders, analyze growth, and reach thousands of new customers.
                        </p>
                    </motion.div>

                    {/* Bottom stats Indicator */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                        className="absolute bottom-20 left-20 right-20 flex items-center gap-12"
                    >
                        <div className="flex gap-10">
                            <div>
                                <p className="text-white text-3xl font-semibold mb-1">15k+</p>
                                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Active Partners</p>
                            </div>
                            <div className="w-px h-10 bg-white/10" />
                            <div>
                                <p className="text-white text-3xl font-semibold mb-1">45%</p>
                                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Avg. Revenue Growth</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Right: Auth Form Side */}
            <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-20 bg-[#FDFCFB] relative min-h-screen overflow-y-auto py-12 lg:py-0">
                {/* Decorative Elements for Mobile */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32 lg:hidden" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -ml-32 -mb-32 lg:hidden" />

                <div className="max-w-[400px] w-full mx-auto relative z-10 flex flex-col h-full lg:h-auto py-10 lg:py-0">
                    {/* Mobile Header - Logo (Visible only on LG hide) */}
                    <div className="flex flex-col items-center mb-12 lg:hidden">
                        <div className="flex items-center gap-2 mb-4">
                            <img src="/logo.svg" alt="BringBite" className="h-8 w-auto" />
                        </div>
                        <span className="bg-primary/10 text-primary text-[9px] font-semibold px-4 py-1.5 rounded-full uppercase tracking-widest border border-primary/10">
                            Partner Portal
                        </span>
                    </div>

                    <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => navigate('/register')}
                        className="inline-flex items-center gap-2.5 text-slate-400 hover:text-slate-900 transition-all text-[10px] font-bold uppercase tracking-widest mb-8 lg:mb-10 group"
                    >
                        <div className="w-8 h-8 rounded-xl border border-slate-200 flex items-center justify-center group-hover:bg-white group-hover:shadow-lg transition-all">
                            <ArrowLeft size={14} />
                        </div>
                        Back to Home
                    </motion.button>

                    <div className="mb-8">
                        <h2 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tighter mb-2 uppercase">
                            Partner Login
                        </h2>
                        <p className="text-slate-500 font-bold text-sm">
                            Manage your culinary operations efficiently.
                        </p>
                    </div>

                    {/* Error Messages */}
                    {validationErrors.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl"
                        >
                            <div className="flex items-start gap-3">
                                <AlertCircle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    {validationErrors.map((err, idx) => (
                                        <p key={idx} className="text-sm text-red-700 font-medium">
                                            {err}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    )}

                    <form onSubmit={handleSubmit} noValidate className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 ml-1">Email Address</label>
                            <div className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                                    <Mail size={18} />
                                </div>
                                <input
                                    type="email"
                                    required
                                    placeholder="partnership@bringbite.com"
                                    className={`w-full bg-white border-2 pl-12 pr-6 py-4 rounded-2xl focus:outline-none transition-all text-slate-900 font-bold placeholder:text-slate-300 placeholder:font-bold ${errors.email ? 'border-red-500 focus:border-red-500 shadow-sm' : 'border-slate-100 focus:border-primary/50 focus:shadow-2xl focus:shadow-primary/5'}`}
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        if (errors.email) setErrors({ ...errors, email: '' });
                                    }}
                                />
                            </div>
                            {errors.email && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.email}</p>}
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Security Password</label>
                                <button type="button" className="text-[10px] font-semibold text-primary uppercase tracking-widest hover:underline">Forgot Access?</button>
                            </div>
                            <div className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    placeholder="••••••••"
                                    className={`w-full bg-white border-2 pl-12 pr-12 py-4 rounded-2xl focus:outline-none transition-all text-slate-900 font-bold placeholder:text-slate-300 ${errors.password ? 'border-red-500 focus:border-red-500 shadow-sm' : 'border-slate-100 focus:border-primary/50 focus:shadow-2xl focus:shadow-primary/5'}`}
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (errors.password) setErrors({ ...errors, password: '' });
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors z-20 cursor-pointer p-1"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.password && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.password}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-5 rounded-2xl font-semibold text-[11px] uppercase tracking-[0.2em] shadow-2xl transition-all relative overflow-hidden flex justify-center items-center gap-3 group mt-4 h-16 bg-slate-900 text-white hover:bg-slate-800 shadow-slate-900/10 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    Enter Dashboard
                                    <ArrowLeft size={16} className="rotate-180 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 border-t border-slate-100 pt-8">
                        <div className="flex flex-col gap-4">
                            <p className="text-[13px] font-bold text-slate-400 text-center">
                                Not a partner yet?
                            </p>
                            <Link
                                to="/register"
                                className="w-full py-4 border-2 border-slate-200 rounded-2xl font-semibold text-[10px] uppercase tracking-widest text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all text-center"
                            >
                                Learn More & Register
                            </Link>
                        </div>
                    </div>

                    <div className="mt-12 flex justify-center gap-8">
                        <div className="flex items-center gap-2">
                            <TrendingUp size={16} className="text-green-500" />
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Growth First</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <BarChart3 size={16} className="text-primary" />
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Real-time Analytics</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RestaurantAuthView;
