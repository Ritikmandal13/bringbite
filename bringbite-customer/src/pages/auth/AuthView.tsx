import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Mail, Lock, User, Eye, EyeOff } from 'lucide-react';

const AuthView = () => {
    const navigate = useNavigate();
    const [mode, setMode] = useState('login'); // 'login' or 'signup'
    const [isLoading, setIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = (e: FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Simulate auth
        setTimeout(() => {
            setIsLoading(false);
            navigate('/');
        }, 1500);
    };

    return (
        <div className="min-h-screen bg-white flex overflow-hidden font-sans">
            {/* Left: Brand/Visual Side - Production Grade Editorial Look */}
            <div className="hidden lg:flex w-1/2 relative items-center justify-center overflow-hidden">
                <div className="absolute inset-0 z-0">
                    <img
                        src="/auth_food_bg_1768127050877.png"
                        alt="Gourmet Food"
                        className="w-full h-full object-cover scale-105"
                    />
                    {/* Dark gradient overlay for text readability */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-[#03081F]/90 via-[#03081F]/40 to-transparent"></div>

                    {/* Branding texture overlay */}
                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none"
                        style={{ backgroundImage: 'radial-gradient(#FF8A00 0.5px, transparent 0.5px)', backgroundSize: '32px 32px' }}
                    />
                </div>

                <div className="relative z-10 p-20 w-full max-w-2xl">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                    >
                        <div className="flex items-center gap-2 mb-16">
                            <img src="/logo.svg" alt="BringBite" className="h-14 w-auto brightness-0 invert" />
                        </div>

                        <h1 className="text-6xl md:text-8xl font-black text-white leading-[0.9] tracking-[-0.04em] mb-8">
                            The finest <br />
                            <span className="text-[#FF8A00] italic">meals,</span> <br />
                            <span className="opacity-90">delivered.</span>
                        </h1>

                        <p className="text-white/70 text-lg md:text-xl font-medium max-w-md leading-relaxed">
                            Join thousands of foodies enjoying the best restaurants in the city with BringBite's premium delivery service.
                        </p>
                    </motion.div>

                    {/* Bottom stats/social indicator on visual side */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.8 }}
                        className="absolute bottom-12 left-20 flex items-center gap-10"
                    >
                        <div className="flex -space-x-3">
                            {['AM', 'AV', 'VS'].map((initials, i) => (
                                <div key={i} className={`w-10 h-10 rounded-full border-2 border-white/20 flex items-center justify-center text-[10px] font-black text-white ${i === 0 ? 'bg-primary' : i === 1 ? 'bg-emerald-500' : 'bg-blue-500'}`}>
                                    {initials}
                                </div>
                            ))}
                            <div className="w-10 h-10 rounded-full border-2 border-white/20 bg-slate-800 flex items-center justify-center text-[10px] font-bold text-white">4k+</div>
                        </div>
                        <p className="text-white/60 text-sm font-semibold tracking-tight">Active ritualists near you</p>
                    </motion.div>
                </div>

                {/* Corner Branding Footer */}
                <div className="absolute bottom-10 right-10 flex gap-8 text-white/30 text-[10px] font-bold uppercase tracking-[0.2em] group">
                    <span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
                    <span className="hover:text-white transition-colors cursor-pointer">Terms & Conditions</span>
                </div>
            </div>

            {/* Right: Auth Form Side - Clean, Warm, Premium UI */}
            <div className="flex-1 flex flex-col justify-center px-6 sm:px-12 md:px-16 lg:px-20 bg-[#FDFCFB] relative overflow-hidden h-screen">
                {/* Decorative background circle */}
                <div className="absolute top-10 right-10 w-48 h-48 bg-[#FF8A00]/5 rounded-full blur-[80px] pointer-events-none" />

                <div className="max-w-[400px] w-full mx-auto relative z-10">
                    <motion.button
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={() => navigate('/')}
                        className="inline-flex items-center gap-2.5 text-gray-400 hover:text-[#03081F] transition-all text-[11px] font-semibold uppercase tracking-widest mb-6 group"
                    >
                        <div className="w-7 h-7 rounded-full border border-gray-100 flex items-center justify-center group-hover:bg-white group-hover:shadow-sm transition-all">
                            <ArrowLeft size={12} />
                        </div>
                        Back to Home
                    </motion.button>

                    <div className="mb-6">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={mode}
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -5 }}
                                transition={{ duration: 0.3, ease: "easeOut" }}
                            >
                                <h2 className="text-[32px] md:text-[38px] font-bold text-[#03081F] tracking-tighter leading-tight mb-1">
                                    {mode === 'login' ? 'Welcome back' : 'Start your journey'}
                                </h2>
                                <p className="text-gray-500 font-semibold text-sm">
                                    {mode === 'login' ? "Please enter your details to sign in." : "Create an account for your gourmet rituals."}
                                </p>
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <AnimatePresence mode="wait">
                            {mode === 'signup' && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden space-y-1.5"
                                >
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 ml-1">Full Name</label>
                                    <div className="relative group">
                                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#FF8A00] transition-colors">
                                            <User size={16} />
                                        </div>
                                        <input
                                            type="text"
                                            required={mode === 'signup'}
                                            placeholder="Enter your name"
                                            className="w-full bg-[#F8F9FA] border-2 border-gray-200 pl-12 pr-6 py-3.5 rounded-xl focus:outline-none focus:bg-white focus:border-[#FF8A00]/50 focus:shadow-[0_0_20px_rgba(255,138,0,0.1)] transition-all text-[#03081F] font-semibold placeholder:text-gray-400 placeholder:font-medium"
                                        />
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="space-y-1.5">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 ml-1">Email Address</label>
                            <div className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#FF8A00] transition-colors">
                                    <Mail size={16} />
                                </div>
                                <input
                                    type="email"
                                    required
                                    placeholder="name@example.com"
                                    className="w-full bg-[#F8F9FA] border-2 border-gray-200 pl-12 pr-6 py-3.5 rounded-xl focus:outline-none focus:bg-white focus:border-[#FF8A00]/50 focus:shadow-[0_0_20px_rgba(255,138,0,0.1)] transition-all text-[#03081F] font-semibold placeholder:text-gray-400 placeholder:font-medium"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex justify-between items-center ml-1">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Password</label>
                                {mode === 'login' && (
                                    <button type="button" className="text-[10px] font-black text-[#FF8A00] uppercase tracking-[0.2em] hover:underline">Forgot?</button>
                                )}
                            </div>
                            <div className="relative group">
                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#FF8A00] transition-colors">
                                    <Lock size={16} />
                                </div>
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    placeholder="••••••••"
                                    className="w-full bg-[#F8F9FA] border-2 border-gray-200 pl-12 pr-12 py-3.5 rounded-xl focus:outline-none focus:bg-white focus:border-[#FF8A00]/50 focus:shadow-[0_0_20px_rgba(255,138,0,0.1)] transition-all text-[#03081F] font-semibold placeholder:text-gray-400"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#FF8A00] transition-colors z-20 cursor-pointer p-1"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-[#03081F] text-white py-4 rounded-xl font-semibold text-[15px] uppercase tracking-widest shadow-xl shadow-[#03081F]/10 hover:bg-[#0a112e] active:scale-[0.98] transition-all relative overflow-hidden flex justify-center items-center gap-2 group mt-2"
                        >
                            {isLoading ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                                    <ArrowLeft size={14} className="rotate-180 group-hover:translate-x-1 transition-transform" />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6">
                        <div className="relative flex items-center justify-center mb-6">
                            <div className="w-full border-t border-gray-100"></div>
                            <span className="absolute bg-[#FDFCFB] px-4 text-[9px] font-black text-gray-300 uppercase tracking-[0.3em]">Or continue with</span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <button className="flex items-center justify-center gap-3 bg-white border-2 border-gray-100 py-3 rounded-xl hover:border-gray-200 transition-all font-semibold text-xs text-[#03081F] shadow-sm active:scale-95">
                                <svg className="w-4 h-4" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                                </svg>
                                Google
                            </button>
                            <button className="flex items-center justify-center gap-3 bg-white border-2 border-gray-100 py-3 rounded-xl hover:border-gray-200 transition-all font-semibold text-xs text-[#03081F] shadow-sm active:scale-95">
                                <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M17.073 21.376c-1.354 0-2.884-.712-3.877-.712-.99 0-2.316.634-3.415.634-3.411 0-6.126-4.634-6.126-8.239 0-3.321 2.457-5.066 4.881-5.066 1.487 0 2.51.812 3.51.812.923 0 1.94-.887 3.65-.887 1.34 0 4.19.467 5.513 2.812-3.511 1.616-2.903 6.034.42 7.234-1.298 2.29-2.73 3.412-4.556 3.412zm-3.14-16.143c.96-1.124 1.652-2.668 1.45-4.233-1.42.062-2.934.965-3.791 2.008-.888 1.056-1.488 2.508-1.24 3.966 1.516.12 2.887-.905 3.581-1.741z" />
                                </svg>
                                Apple
                            </button>
                        </div>
                    </div>

                    <div className="mt-8 text-center">
                        <p className="text-[13px] font-semibold text-gray-400">
                            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
                            <button
                                type="button"
                                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                                className="text-[#FF8A00] font-bold hover:underline ml-1"
                            >
                                {mode === 'login' ? 'Sign up now' : 'Sign in here'}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthView;
