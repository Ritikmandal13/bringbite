import { Filter } from 'lucide-react';

interface TaskFiltersProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

const TaskFilters = ({ activeFilter, onFilterChange }: TaskFiltersProps) => {
  const filters = [
    { id: 'all', label: 'All Tasks' },
    { id: 'nearby', label: 'Nearby' },
    { id: 'high-pay', label: 'High Pay' },
    { id: 'urgent', label: 'Urgent' },
  ];

  return (
    <div className="bg-white rounded-3xl p-4 shadow-lg border border-slate-100 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Filter size={18} className="text-slate-600" />
        <span className="text-sm font-bold text-slate-800">Filter Tasks</span>
      </div>
      <div className="flex gap-2 flex-wrap">
        {filters.map((filter) => (
          <button
            key={filter.id}
            onClick={() => onFilterChange(filter.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeFilter === filter.id
                ? 'bg-primary text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TaskFilters;
