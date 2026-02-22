import { motion } from 'framer-motion';
import { Award, Star, Zap, Target } from 'lucide-react';

const AchievementBadges = () => {
  const badges = [
    { icon: Award, label: 'Top Performer', color: 'amber', unlocked: true },
    { icon: Star, label: '5-Star Rating', color: 'yellow', unlocked: true },
    { icon: Zap, label: 'Speed Demon', color: 'blue', unlocked: true },
    { icon: Target, label: '100 Deliveries', color: 'emerald', unlocked: false },
  ];

  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
      <h3 className="text-lg font-black mb-6 text-slate-800">Achievements</h3>
      <div className="grid grid-cols-2 gap-4">
        {badges.map((badge, index) => (
          <motion.div
            key={badge.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className={`rounded-2xl p-4 text-center ${
              badge.unlocked
                ? `bg-${badge.color}-50 border-2 border-${badge.color}-200`
                : 'bg-slate-50 border-2 border-slate-200 opacity-50'
            }`}
          >
            <div
              className={`w-12 h-12 mx-auto mb-3 rounded-xl flex items-center justify-center ${
                badge.unlocked ? `bg-${badge.color}-100` : 'bg-slate-200'
              }`}
            >
              <badge.icon
                size={24}
                className={badge.unlocked ? `text-${badge.color}-600` : 'text-slate-400'}
              />
            </div>
            <p className="text-xs font-bold text-slate-800">{badge.label}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AchievementBadges;
