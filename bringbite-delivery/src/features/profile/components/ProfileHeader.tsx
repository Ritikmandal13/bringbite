import { motion } from 'framer-motion';
import { Camera, ShieldCheck } from 'lucide-react';

interface ProfileHeaderProps {
  name: string;
  phone: string;
  rating: number;
  verified: boolean;
}

const ProfileHeader = ({ name, phone, rating, verified }: ProfileHeaderProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-primary to-orange-500 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />

      <div className="relative z-10">
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <span className="text-3xl font-black">{name.charAt(0)}</span>
              </div>
              <button className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-xl flex items-center justify-center shadow-lg">
                <Camera size={14} className="text-primary" />
              </button>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="text-2xl font-black">{name}</h2>
                {verified && <ShieldCheck size={18} className="text-white" />}
              </div>
              <p className="text-white/80 text-sm">{phone}</p>
            </div>
          </div>
        </div>

        <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-4 inline-flex items-center gap-3">
          <div className="text-center">
            <p className="text-3xl font-black">{rating}</p>
            <p className="text-xs font-bold uppercase tracking-wider opacity-80">Rating</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ProfileHeader;
