import { motion } from 'framer-motion';
import { Clock, Wallet, Shield, Bike, Headphones, TrendingUp } from 'lucide-react';

const benefits = [
  {
    icon: Clock,
    title: 'Flexible Hours',
    description: 'Work when you want. Login anytime, deliver, and log off — no minimum hours required.',
    color: 'from-blue-500 to-indigo-600',
  },
  {
    icon: Wallet,
    title: 'Weekly Payouts',
    description: 'Get your earnings deposited directly to your bank every week. No delays, no hassle.',
    color: 'from-primary to-primary-dark',
  },
  {
    icon: Shield,
    title: 'Insurance Coverage',
    description: 'Every delivery partner gets accident and health insurance while on active delivery.',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    icon: TrendingUp,
    title: 'Incentives & Bonuses',
    description: 'Earn extra through peak-hour bonuses, rain incentives, and milestone rewards.',
    color: 'from-violet-500 to-purple-600',
  },
  {
    icon: Bike,
    title: 'Use Any Vehicle',
    description: 'Deliver with your bike, scooter, or even bicycle. We welcome all vehicle types.',
    color: 'from-rose-500 to-pink-600',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Our dedicated support team is always available to help you with any issues.',
    color: 'from-amber-500 to-orange-600',
  },
];

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.5 },
  }),
};

const Benefits = () => {
  return (
    <section id="benefits" className="py-16 md:py-20 bg-surface relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-primary/3 blur-[150px]" />

      <div className="relative max-w-7xl mx-auto px-5 md:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14 md:mb-16"
        >
          <span className="text-primary font-bold text-xs sm:text-sm uppercase tracking-widest">Why Eatizo?</span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold mt-2 sm:mt-3 mb-3 sm:mb-5 text-dark">
            Built for delivery partners
          </h2>
          <p className="text-muted text-base sm:text-lg max-w-2xl mx-auto px-2 sm:px-0">
            We've designed everything around making your delivery experience smooth, profitable, and stress-free.
          </p>
        </motion.div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 md:gap-8">
          {benefits.map((benefit, i) => (
            <motion.div
              key={benefit.title}
              custom={i}
              variants={cardVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="group bg-white rounded-xl sm:rounded-2xl p-5 sm:p-7 md:p-8 border border-gray-100 hover:border-primary/20 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 cursor-default"
            >
              <div className={`w-10 sm:w-12 h-10 sm:h-12 rounded-lg sm:rounded-xl bg-gradient-to-br ${benefit.color} flex items-center justify-center mb-3 sm:mb-5 group-hover:scale-110 transition-transform`}>
                <benefit.icon size={20} className="text-white sm:hidden" strokeWidth={2.5} />
                <benefit.icon size={22} className="text-white hidden sm:block" strokeWidth={2.5} />
              </div>
              <h3 className="font-display text-lg sm:text-xl font-bold mb-1.5 sm:mb-2 text-dark">{benefit.title}</h3>
              <p className="text-muted leading-relaxed text-sm sm:text-[15px]">{benefit.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Benefits;
