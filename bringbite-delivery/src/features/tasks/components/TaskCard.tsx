import { motion } from 'framer-motion';
import { MapPin, IndianRupee, Clock, Navigation } from 'lucide-react';
import Button from '../../../shared/Button';

interface Task {
  id: string;
  restaurant: string;
  address: string;
  distance: string;
  earnings: number;
  estimatedTime: string;
  status: string;
}

interface TaskCardProps {
  task: Task;
  onAccept: (taskId: string) => void;
  index: number;
}

const TaskCard = ({ task, onAccept, index }: TaskCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-3xl p-6 shadow-lg border border-slate-100"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center">
            <MapPin className="text-primary" size={24} />
          </div>
          <div>
            <h3 className="font-black text-lg text-slate-800">{task.restaurant}</h3>
            <p className="text-xs text-slate-500">{task.address}</p>
          </div>
        </div>
        <div className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-xl">
          <span className="text-xs font-bold flex items-center gap-1">
            <IndianRupee size={12} />
            {task.earnings}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4 mb-4 text-sm text-slate-600">
        <div className="flex items-center gap-2">
          <Navigation size={16} className="text-slate-400" />
          <span>{task.distance}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-slate-400" />
          <span>{task.estimatedTime}</span>
        </div>
      </div>

      <Button
        variant="primary"
        fullWidth
        className="py-3 rounded-2xl"
        onClick={() => onAccept(task.id)}
      >
        Accept Task
      </Button>
    </motion.div>
  );
};

export default TaskCard;
