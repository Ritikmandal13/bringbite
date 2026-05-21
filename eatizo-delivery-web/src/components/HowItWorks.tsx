import { motion } from 'framer-motion';
import { UserPlus, FileCheck, Rocket } from 'lucide-react';

const steps = [
  {
    icon: UserPlus,
    step: '01',
    title: 'Sign Up',
    description: 'Download the Eatizo Delivery app and register with your basic details. It takes less than 2 minutes.',
  },
  {
    icon: FileCheck,
    step: '02',
    title: 'Submit Documents',
    description: 'Upload your ID proof, vehicle documents, and a selfie. Our team verifies within 24 hours.',
  },
  {
    icon: Rocket,
    step: '03',
    title: 'Start Earning',
    description: 'Once verified, go online and start accepting orders. Your first payout arrives within a week!',
  },
];

const HowItWorks = () => {
  return (
    <section id="how-it-works" className="py-16 md:py-20 bg-white relative">
      <div className="max-w-7xl mx-auto px-5 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14 md:mb-16"
        >
          <span className="text-primary font-bold text-xs sm:text-sm uppercase tracking-widest">Get Started</span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold mt-2 sm:mt-3 mb-3 sm:mb-5 text-dark">
            3 simple steps to start
          </h2>
          <p className="text-muted text-base sm:text-lg max-w-2xl mx-auto px-2 sm:px-0">
            From sign-up to your first delivery — it's quick, easy, and completely free.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-12 relative">
          {/* Connector line (desktop) */}
          <div className="hidden md:block absolute top-16 left-[16%] right-[16%] h-[2px] bg-gradient-to-r from-primary/30 via-primary to-primary/30" />

          {steps.map((step, i) => (
            <motion.div
              key={step.step}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15, duration: 0.5 }}
              className="relative flex flex-col items-center text-center"
            >
              {/* Step circle */}
              <div className="relative mb-4 sm:mb-6">
                <div className="w-16 sm:w-20 h-16 sm:h-20 rounded-xl sm:rounded-2xl gradient-bg flex items-center justify-center shadow-lg shadow-primary/20 relative z-10">
                  <step.icon size={28} className="text-white sm:hidden" strokeWidth={2} />
                  <step.icon size={32} className="text-white hidden sm:block" strokeWidth={2} />
                </div>
                <span className="absolute -top-1.5 sm:-top-2 -right-1.5 sm:-right-2 w-6 sm:w-8 h-6 sm:h-8 rounded-full bg-dark text-white text-[10px] sm:text-xs font-bold flex items-center justify-center z-20">
                  {step.step}
                </span>
              </div>

              <h3 className="font-display text-lg sm:text-xl md:text-2xl font-bold mb-2 sm:mb-3 text-dark">{step.title}</h3>
              <p className="text-muted leading-relaxed max-w-xs text-sm sm:text-base">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
