import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';

const required = [
  'Valid government-issued ID (Aadhaar, PAN, etc.)',
  'Own a bike, scooter, or bicycle',
  'Smartphone with internet connection',
  'Minimum 18 years of age',
  'Valid driving license (for motorized vehicles)',
];

const notRequired = [
  'No experience needed',
  'No joining fee',
  'No fixed working hours',
  'No educational qualification',
];

const Requirements = () => {
  return (
    <section id="requirements" className="py-16 md:py-20 bg-surface relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] rounded-full bg-primary/5 blur-[120px]" />

      <div className="relative max-w-7xl mx-auto px-5 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10 sm:mb-14 md:mb-16"
        >
          <span className="text-primary font-bold text-xs sm:text-sm uppercase tracking-widest">Requirements</span>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold mt-2 sm:mt-3 mb-3 sm:mb-5 text-dark">
            What you need to get started
          </h2>
          <p className="text-muted text-base sm:text-lg max-w-2xl mx-auto px-2 sm:px-0">
            We've kept the requirements minimal so anyone can join and start earning quickly.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8 max-w-4xl mx-auto">
          {/* What you need */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-8 border border-gray-100 shadow-sm"
          >
            <h3 className="font-display text-lg sm:text-xl font-bold mb-4 sm:mb-6 text-dark flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-success/10 flex items-center justify-center">
                <Check size={18} className="text-success" strokeWidth={3} />
              </div>
              What you need
            </h3>
            <ul className="space-y-3 sm:space-y-4">
              {required.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-success/10 flex items-center justify-center mt-0.5 shrink-0">
                    <Check size={12} className="text-success" strokeWidth={3} />
                  </div>
                  <span className="text-dark/80 text-sm sm:text-[15px]">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* What's NOT required */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-xl sm:rounded-2xl p-5 sm:p-8 border border-gray-100 shadow-sm"
          >
            <h3 className="font-display text-lg sm:text-xl font-bold mb-4 sm:mb-6 text-dark flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <X size={18} className="text-primary" strokeWidth={3} />
              </div>
              What's NOT required
            </h3>
            <ul className="space-y-3 sm:space-y-4">
              {notRequired.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center mt-0.5 shrink-0">
                    <X size={12} className="text-primary" strokeWidth={3} />
                  </div>
                  <span className="text-dark/80 text-sm sm:text-[15px]">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default Requirements;
