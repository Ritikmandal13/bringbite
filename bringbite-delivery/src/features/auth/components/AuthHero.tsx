import { motion } from 'framer-motion';
import { IndianRupee, Zap } from 'lucide-react';

const AuthHero = () => {
  return (
    <div className="hidden lg:block">
      <motion.div
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        className="p-12"
      >
        <div className="flex items-center gap-4 mb-12">
          <img src="/logo.svg" alt="BringBite" className="h-12 brightness-0 invert" />
          <div className="h-6 w-px bg-white/20" />
          <span className="text-primary text-[10px] font-semibold uppercase tracking-[0.3em]">
            Fleet Portal
          </span>
        </div>

        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-semibold text-white leading-[0.95] tracking-tighter mb-8 md:mb-10 uppercase italic">
          Earn with <br />
          <span className="text-primary">Every Mile.</span>
        </h1>

        <p className="text-white/70 text-base sm:text-lg mb-12 leading-relaxed max-w-md">
          Join thousands of riders earning flexible income on their own schedule. Your bike, your
          time, your earnings.
        </p>

        <div className="space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <IndianRupee className="text-primary" size={24} />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg mb-1">Earn More</h3>
              <p className="text-white/60 text-sm">
                Average ₹15,000-25,000 per month with flexible hours
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-primary/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Zap className="text-primary" size={24} />
            </div>
            <div>
              <h3 className="text-white font-semibold text-lg mb-1">Instant Payouts</h3>
              <p className="text-white/60 text-sm">Get paid daily directly to your bank account</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthHero;
