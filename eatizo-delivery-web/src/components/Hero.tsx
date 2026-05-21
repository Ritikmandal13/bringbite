import { motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';

const Hero = () => {
  return (
    <section className="relative min-h-[100svh] flex items-center overflow-hidden pt-16 md:pt-12">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#FFF8F0] via-white to-[#FFF3E0]" />
      <div className="absolute top-20 right-0 w-[300px] md:w-[600px] h-[300px] md:h-[600px] rounded-full bg-primary/5 blur-[80px] md:blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-[200px] md:w-[400px] h-[200px] md:h-[400px] rounded-full bg-primary/8 blur-[60px] md:blur-[100px]" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-5 md:px-8 w-full grid lg:grid-cols-2 gap-8 lg:gap-8 items-center py-6 md:py-16">
        {/* Left content */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7 }}
          className="flex flex-col gap-4 sm:gap-6 md:gap-8"
        >
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary/10 text-primary font-semibold text-xs sm:text-sm w-fit">
            <span className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-primary animate-pulse" />
            Now hiring delivery partners
          </div>

          <h1 className="font-display text-[2rem] sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-extrabold leading-[1.1] tracking-tight text-dark">
            Deliver with{' '}
            <span className="gradient-text">Eatizo</span>
            <br />
            <span className="text-dark/80">Earn on your</span>{' '}
            <span className="relative inline-block">
              <span className="relative z-10">schedule</span>
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: '100%' }}
                transition={{ delay: 0.8, duration: 0.6 }}
                className="absolute bottom-1 left-0 h-3 bg-primary/20 rounded-full -z-0"
              />
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-muted leading-relaxed max-w-lg font-medium">
            Be your own boss. Choose your hours. Earn great money delivering food with India's fastest-growing delivery platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-1 sm:mt-2">
            <a
              href="#download"
              className="inline-flex items-center justify-center gap-3 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl gradient-bg text-white font-bold text-sm sm:text-base uppercase tracking-wider hover:shadow-xl hover:shadow-primary/30 transition-all hover:scale-[1.03] animate-pulse-glow"
            >
              Start Earning Today
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl bg-dark/5 text-dark font-bold text-sm sm:text-base hover:bg-dark/10 transition-all"
            >
              Learn More
              <ArrowDown size={16} className="animate-bounce" />
            </a>
          </div>

          {/* Trust badges */}
          <div className="flex items-center gap-4 sm:gap-6 mt-2 sm:mt-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-6 sm:w-8 h-6 sm:h-8 rounded-full bg-gradient-to-br from-primary to-primary-dark border-2 border-white flex items-center justify-center text-white text-[10px] sm:text-xs font-bold">
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <span className="text-xs sm:text-sm font-semibold text-muted">10,000+ partners</span>
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <svg key={i} className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-yellow-400 fill-current" viewBox="0 0 20 20">
                  <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                </svg>
              ))}
              <span className="text-xs sm:text-sm font-semibold text-muted ml-1">4.8 rated</span>
            </div>
          </div>
        </motion.div>

        {/* Right image */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative flex justify-center lg:justify-end mt-4 lg:mt-0"
        >
          <div className="relative w-full max-w-[320px] sm:max-w-[420px] lg:max-w-[520px]">
            <div className="absolute -inset-3 sm:-inset-4 rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-primary/20 to-primary/5 blur-xl sm:blur-2xl" />
            <img
              src="/images/delivery_hero.png"
              alt="Eatizo Delivery Partner"
              className="relative w-full rounded-2xl sm:rounded-[2rem] object-cover shadow-xl sm:shadow-2xl shadow-primary/10"
            />
            {/* Floating earnings card */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3, repeat: Infinity }}
              className="absolute -bottom-2 -left-2 sm:bottom-6 sm:-left-6 bg-white rounded-xl sm:rounded-2xl p-2.5 sm:p-4 shadow-lg sm:shadow-xl shadow-black/10 border border-gray-100"
            >
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-8 sm:w-10 h-8 sm:h-10 rounded-lg sm:rounded-xl gradient-bg flex items-center justify-center text-white font-bold text-sm sm:text-lg">₹</div>
                <div>
                  <p className="text-[10px] sm:text-xs text-muted font-medium">Avg. Weekly Earnings</p>
                  <p className="text-sm sm:text-lg font-extrabold text-dark">₹8,000 — ₹15,000</p>
                </div>
              </div>
            </motion.div>

            {/* Floating deliveries card */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 3.5, repeat: Infinity }}
              className="absolute -top-1 -right-1 sm:top-8 sm:-right-4 bg-white rounded-xl sm:rounded-2xl p-2 sm:p-3 shadow-lg sm:shadow-xl shadow-black/10 border border-gray-100"
            >
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="w-6 sm:w-8 h-6 sm:h-8 rounded-md sm:rounded-lg bg-success/10 flex items-center justify-center">
                  <span className="text-success text-sm sm:text-lg">✓</span>
                </div>
                <div>
                  <p className="text-[10px] sm:text-xs text-muted font-medium">Daily Deliveries</p>
                  <p className="text-xs sm:text-base font-extrabold text-dark">15 — 25</p>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
