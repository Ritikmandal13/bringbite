import { motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface MenuItem {
  label: string;
  icon: any;
  color: string;
  path: string;
}

interface ProfileMenuProps {
  items: MenuItem[];
}

const ProfileMenu = ({ items }: ProfileMenuProps) => {
  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100">
      <div className="space-y-2">
        {items.map((item, index) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Link
              to={item.path}
              className="flex items-center justify-between p-4 rounded-2xl hover:bg-slate-50 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 bg-${item.color}-100 rounded-xl flex items-center justify-center`}
                >
                  <item.icon size={20} className={`text-${item.color}-600`} />
                </div>
                <span className="font-semibold text-slate-800">{item.label}</span>
              </div>
              <ChevronRight
                size={18}
                className="text-slate-300 group-hover:text-slate-400 transition-colors"
              />
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default ProfileMenu;
