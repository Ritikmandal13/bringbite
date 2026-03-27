import { motion } from 'framer-motion';
import { Package, Clock, MapPin, Navigation } from 'lucide-react';
import Button from '../../../shared/Button';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { confirmStartup, confirmDelivery } from '../../../store/slices/riderSlice';

interface ActiveMissionCardProps {
  mission: {
    id?: string;
    restaurant: string;
    customer: string;
    distance: string;
    timeLeft: string;
    status: string;
  };
}

const ActiveMissionCard = ({ mission }: ActiveMissionCardProps) => {
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector(state => state.rider);

  const handleNavigate = () => {
    // Open Google Maps with restaurant location
    const query = encodeURIComponent(mission.restaurant);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  const handleConfirmAction = async () => {
    if (!mission.id) return;
    
    if (mission.status === 'pickup') {
      await dispatch(confirmStartup(mission.id));
    } else {
      await dispatch(confirmDelivery(mission.id));
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-[#03081F] to-[#1a1f3a] rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center">
              <Package size={24} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                ACTIVE MISSION
              </p>
              <h3 className="text-xl font-black">{mission.restaurant}</h3>
            </div>
          </div>
          <div className="bg-primary/20 text-primary px-4 py-2 rounded-xl">
            <Clock size={16} className="inline mr-2" />
            <span className="text-sm font-bold">{mission.timeLeft}</span>
          </div>
        </div>

        <div className="space-y-4 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin size={16} className="text-primary" />
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">
                PICKUP LOCATION
              </p>
              <p className="text-sm font-semibold">{mission.restaurant}</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-white/10 rounded-xl flex items-center justify-center flex-shrink-0">
              <Navigation size={16} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wider font-bold">
                DELIVERY TO
              </p>
              <p className="text-sm font-semibold">{mission.customer}</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Button 
            variant="secondary" 
            className="py-4 rounded-2xl bg-white/10 text-white border-white/10 hover:bg-white/20"
            onClick={handleNavigate}
          >
            Navigate
          </Button>
          <Button 
            variant="primary" 
            className="py-4 rounded-2xl shadow-lg shadow-primary/20"
            onClick={handleConfirmAction}
            disabled={isLoading || !mission.id}
          >
            {isLoading ? 'Processing...' : mission.status === 'pickup' ? 'Confirm Pickup' : 'Complete Delivery'}
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default ActiveMissionCard;
