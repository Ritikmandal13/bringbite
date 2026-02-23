import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ChevronLeft, Phone, MessageSquare,
    ShieldCheck, Clock, Bike, Package, CheckCircle2
} from 'lucide-react';
import Navbar from "../../components/layout/component/Navbar";
import { useAppSelector } from "../../store/hooks";

const OrderTrackingView = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { user } = useAppSelector(state => state.user);
    const [status, setStatus] = useState('Accepted');

    const statuses = ['Accepted', 'Preparing', 'Out for Delivery', 'Arriving Soon'];
    const currentStep = statuses.indexOf(status);

    // Simulate order progress
    useEffect(() => {
        let current = 0;
        const interval = setInterval(() => {
            if (current < statuses.length - 1) {
                current++;
                setStatus(statuses[current]);
            }
        }, 8000);
        return () => clearInterval(interval);
    }, []);

    const steps = [
        { id: 1, label: 'Order Confirmed', icon: ShieldCheck, done: true },
        { id: 2, label: 'Preparing Food', icon: Package, done: currentStep >= 1 },
        { id: 3, label: 'Out for Delivery', icon: Bike, done: currentStep >= 2 },
        { id: 4, label: 'Delivered', icon: CheckCircle2, done: false }
    ];

    useEffect(() => {
        if (!user) {
            navigate('/auth');
        }
    }, [user, navigate]);

    if (!user) return null;

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex flex-col">
            <div className="hidden md:block">
                <Navbar />
            </div>

            {/* Mobile Header */}
            <header className="md:hidden bg-white border-b border-gray-100 px-4 py-3 flex items-center gap-4 sticky top-0 z-50 shrink-0">
                <button
                    onClick={() => navigate('/')}
                    className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center -ml-2 transition-colors"
                >
                    <ChevronLeft size={24} className="text-[#03081F]" />
                </button>
                <h1 className="text-lg font-black text-[#03081F]">Track Order</h1>
            </header>

            <main className="flex-1 flex flex-col md:flex-row md:h-[calc(100vh-80px)] overflow-hidden">
                {/* Left side: Map placeholder */}
                <div className="h-[250px] md:h-full md:flex-1 bg-slate-200 relative overflow-hidden shrink-0">
                    <img
                        src="https://images.unsplash.com/photo-1524661135-423995f22d0b?w=1200"
                        className="w-full h-full object-cover grayscale opacity-50"
                        alt="Map"
                    />

                    {/* Animated Delivery Dot */}
                    <motion.div
                        animate={{
                            x: [0, 50, 100, 50, 0],
                            y: [0, -20, 30, -10, 0]
                        }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        className="absolute top-1/2 left-1/2 w-12 h-12 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center"
                    >
                        <div className="absolute inset-0 bg-primary/20 rounded-full animate-ping" />
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white shadow-xl relative z-10 border-2 border-white">
                            <Bike size={16} />
                        </div>
                    </motion.div>

                    <button
                        onClick={() => navigate('/')}
                        className="hidden md:flex absolute top-6 left-6 w-12 h-12 bg-white rounded-2xl shadow-xl items-center justify-center hover:bg-slate-50 transition-all border border-slate-100"
                    >
                        <ChevronLeft size={24} className="text-slate-600" />
                    </button>
                </div>

                {/* Right side: Tracking Details */}
                <aside className="flex-1 md:w-[450px] md:flex-none bg-white md:shadow-2xl z-10 flex flex-col overflow-y-auto no-scrollbar">
                    <div className="p-6 md:p-8 flex-1">
                        <header className="mb-8 md:mb-10">
                            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest mb-4 border border-emerald-100">
                                <Clock size={12} /> {status === 'Arriving Soon' ? 'Arriving Now' : 'Arriving in 12 mins'}
                            </div>
                            <h1 className="text-2xl md:text-3xl font-black text-[#03081F] tracking-tight mb-2 uppercase">Tracking Order</h1>
                            <p className="text-gray-400 text-sm font-bold uppercase tracking-widest">Order #{orderId} from Haldiram's</p>
                        </header>

                        {/* Status Steps */}
                        <div className="space-y-8 relative mb-12">
                            <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-gray-100" />
                            {steps.map((step: any, idx: number) => (
                                <div key={step.id} className="flex gap-6 relative z-10">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${step.done ? 'bg-[#028643] text-white shadow-lg shadow-green-500/20 scale-105' : 'bg-gray-50 text-gray-300'}`}>
                                        <step.icon size={20} />
                                    </div>
                                    <div className="flex flex-col justify-center">
                                        <p className={`font-black text-sm uppercase tracking-wide ${step.done ? 'text-[#03081F]' : 'text-gray-300'}`}>{step.label}</p>
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                                            {step.done ? (idx === currentStep ? 'In Progress' : 'Completed') : 'Pending'}
                                        </p>
                                    </div>
                                    {idx === currentStep && (
                                        <div className="absolute -right-2 top-1/2 -translate-y-1/2">
                                            <div className="w-2 h-2 bg-[#028643] rounded-full animate-ping" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Rider Card */}
                        <div className="bg-[#03081F] rounded-[2rem] p-6 text-white mb-6 shadow-xl relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 transition-transform group-hover:scale-110" />

                            <div className="flex items-center gap-4 mb-6 relative">
                                <div className="w-14 h-14 bg-white/10 rounded-2xl overflow-hidden border border-white/10 ring-4 ring-white/5">
                                    <img src="https://ui-avatars.com/api/?name=Rahul+Singh&background=FF8A00&color=fff" className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#FF8A00] mb-0.5">Your Delivery Hero</p>
                                    <h4 className="text-lg font-black tracking-tight">Rahul Singh</h4>
                                </div>
                                <div className="flex gap-2">
                                    <button className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-all active:scale-95">
                                        <Phone size={18} className="text-white" />
                                    </button>
                                    <button className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center hover:bg-white/20 transition-all active:scale-95">
                                        <MessageSquare size={18} className="text-white" />
                                    </button>
                                </div>
                            </div>
                            <div className="flex items-start gap-3 bg-white/5 p-3 rounded-2xl border border-white/5">
                                <ShieldCheck className="text-green-400 shrink-0 mt-0.5" size={16} />
                                <p className="text-[10px] font-bold text-white/60 leading-relaxed uppercase tracking-wider">Rahul is following all BringBite safety protocols for your delivery.</p>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 md:p-8 bg-gray-50 border-t border-gray-100 md:mt-auto">
                        <button
                            onClick={() => navigate('/')}
                            className="w-full bg-white text-[#03081F] py-4 rounded-xl font-black text-xs uppercase tracking-[0.2em] border-2 border-gray-100 hover:border-gray-200 transition-all active:scale-[0.98]"
                        >
                            Need Help?
                        </button>
                    </div>
                </aside>
            </main>
        </div>
    );
};

export default OrderTrackingView;
