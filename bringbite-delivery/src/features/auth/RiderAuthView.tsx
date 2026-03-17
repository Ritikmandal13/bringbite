import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mail, Lock, Bike, Eye, EyeOff, IndianRupee, Zap, User, XCircle } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { login, clearError } from '../../store/slices/authSlice';

const RiderAuthView = () => {
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { isLoading, error, isAuthenticated } = useAppSelector(state => state.auth);
    
    const [mode, setMode] = useState('login');
    const [showPassword, setShowPassword] = useState(false);
    const [loginId, setLoginId] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ loginId?: string; password?: string }>({});

    useEffect(() => {
        if (isAuthenticated) {
            navigate('/delivery');
        }
    }, [isAuthenticated, navigate]);

    useEffect(() => {
        return () => {
            dispatch(clearError());
        };
    }, [dispatch]);

    const validateForm = () => {
        const newErrors: { loginId?: string; password?: string } = {};
        if (!loginId.trim()) {
            newErrors.loginId = 'Email or Phone is required';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        const resultAction = await dispatch(login({ email: loginId, password }));
        if (login.fulfilled.match(resultAction)) {
            navigate('/delivery');
        }
    };

    return (
        <div className="min-h-screen bg-[#03081F] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden font-sans">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src="/images/rider_hero_bg.png"
                    alt="Background"
                    className="w-full h-full object-cover opacity-40 brightness-[0.5]"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#03081F] via-[#03081F]/80 to-transparent" />
            </div>

            <div className="max-w-7xl w-full grid lg:grid-cols-2 gap-12 items-center relative z-10">
                {/* Left Side: Editorial Content */}
                <div className="hidden lg:block">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-12"
                    >
                        <div className="flex items-center gap-4 mb-12">
                            <img src="/logo.svg" alt="BringBite" className="h-12 brightness-0 invert" />
                            <div className="h-6 w-px bg-white/20" />
                            <span className="text-primary text-[10px] font-semibold uppercase tracking-[0.3em]">Fleet Portal</span>
                        </div>

                        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-semibold text-white leading-[0.95] tracking-tighter mb-8 md:mb-10 uppercase italic">
                            Earn with <br />
                            <span className="text-primary">Every Mile.</span>
                        </h1>

                        <div className="space-y-8">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center border border-primary/30 shrink-0">
                                    <IndianRupee className="text-white" size={24} />
                                </div>
                                <div>
                                    <h4 className="text-white font-semibold text-sm uppercase mb-1">Weekly Payouts</h4>
                                    <p className="text-slate-400 text-xs font-medium leading-relaxed max-w-xs">Get your hard-earned money transferred directly to your bank account every week.</p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center border border-primary/30 shrink-0">
                                    <Zap className="text-white" size={24} />
                                </div>
                                <div>
                                    <h4 className="text-white font-semibold text-sm uppercase mb-1">Peak Hour Bonuses</h4>
                                    <p className="text-slate-400 text-xs font-medium leading-relaxed max-w-xs">Maximize your earnings with extra incentives during lunch and dinner rushes.</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-16 pt-12 border-t border-white/5 flex gap-12">
                            <div>
                                <p className="text-white text-3xl font-semibold mb-1">50k+</p>
                                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Active Riders</p>
                            </div>
                            <div>
                                <p className="text-white text-3xl font-semibold mb-1">₹30k</p>
                                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Avg. Monthly Earning</p>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Right Side: Auth Form */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white rounded-[2rem] md:rounded-[3rem] p-6 sm:p-10 md:p-14 shadow-2xl shadow-black relative w-full"
                >
                    <button
                        onClick={() => navigate('/register')}
                        className="flex items-center gap-2 text-slate-500 hover:text-primary transition-all text-[10px] font-semibold uppercase tracking-widest mb-6 md:mb-10"
                    >
                        <ArrowLeft size={14} />
                        Back to Fleet Landing
                    </button>

                    <div className="mb-6 md:mb-10 text-center md:text-left">
                        <h2 className="text-3xl md:text-4xl font-semibold text-slate-900 tracking-tighter mb-2 uppercase">
                            {mode === 'login' ? 'Rider Login' : 'Start Riding'}
                        </h2>
                        <p className="text-slate-500 font-bold text-sm">
                            {mode === 'login' ? "Access your earnings and next delivery tasks." : "Join the fastest delivery fleet in the country."}
                        </p>
                    </div>

                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-600 text-sm font-bold animate-shake">
                            <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center shrink-0">
                                <XCircle size={18} />
                            </div>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} noValidate className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500 ml-1">Registered Phone/Email</label>
                            <div className="relative group">
                                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                                    <User size={18} />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Email or phone number"
                                    value={loginId}
                                    onChange={(e) => {
                                        setLoginId(e.target.value);
                                        if (errors.loginId) setErrors({ ...errors, loginId: undefined });
                                    }}
                                    maxLength={50}
                                    className={`w-full bg-slate-50 border-2 pl-12 sm:pl-14 pr-4 sm:pr-6 py-3.5 sm:py-4 rounded-2xl focus:outline-none focus:bg-white transition-all text-slate-900 font-bold placeholder:text-slate-400 text-sm ${errors.loginId ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-primary'}`}
                                />
                            </div>
                            {errors.loginId && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.loginId}</p>}
                        </div>

                        <div className="space-y-2">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">Password</label>
                                {mode === 'login' && (
                                    <button type="button" className="text-[10px] font-semibold text-primary uppercase tracking-widest hover:underline">Forgot Password?</button>
                                )}
                            </div>
                            <div className="relative group">
                                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">
                                    <Lock size={18} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (errors.password) setErrors({ ...errors, password: undefined });
                                    }}
                                    className={`w-full bg-slate-50 border-2 pl-12 sm:pl-14 pr-10 sm:pr-12 py-3.5 sm:py-4 rounded-2xl focus:outline-none focus:bg-white transition-all text-slate-900 font-bold placeholder:text-slate-400 text-sm ${errors.password ? 'border-red-500 focus:border-red-500' : 'border-slate-200 focus:border-primary'}`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-primary transition-colors z-20 cursor-pointer p-1"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            {errors.password && <p className="text-red-500 text-[10px] font-bold mt-1 ml-1">{errors.password}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-5 rounded-2xl font-semibold text-[11px] uppercase tracking-[0.2em] shadow-2xl transition-all relative overflow-hidden flex justify-center items-center gap-3 group mt-4 h-16 bg-[#FF8A00] text-white hover:bg-[#FF8A00]/90 shadow-[#FF8A00]/30"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    {mode === 'login' ? 'Login to Portfolio' : 'Become a Partner'}
                                    <ArrowLeft size={16} className="rotate-180 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-slate-100 flex flex-col gap-4 text-center">
                        <p className="text-[13px] font-bold text-slate-500">
                            {mode === 'login' ? "Don't have a rider account?" : "Already a partner?"}
                        </p>
                        <Link
                            to={mode === 'login' ? "/register" : "#"}
                            onClick={() => mode === 'signup' && setMode('login')}
                            className="text-primary font-semibold uppercase text-[10px] tracking-widest hover:underline"
                        >
                            {mode === 'login' ? 'Apply to join BringBite Fleet' : 'Sign in here'}
                        </Link>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default RiderAuthView;
