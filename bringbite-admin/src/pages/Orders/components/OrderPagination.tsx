import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface OrderPaginationProps {
  currentPage: number;
  totalPages: number;
  totalOrders: number;
  perPage: number;
  onPageChange: (page: number) => void;
}

const OrderPagination: React.FC<OrderPaginationProps> = ({ 
  currentPage, 
  totalPages, 
  totalOrders, 
  perPage, 
  onPageChange 
}) => {
  if (totalOrders === 0) return null;

  return (
    <div className="flex flex-col md:flex-row items-center justify-between px-6 py-8 border-t border-slate-100 gap-6 bg-white/50 backdrop-blur-sm relative z-10">
      <div className="space-y-1 text-center md:text-left">
        <p className="text-[10px] font-black font-black uppercase tracking-widest text-slate-400">Inventory Range</p>
        <p className="text-sm font-black text-slate-800">
          Showing {(currentPage - 1) * perPage + 1} to {Math.min(currentPage * perPage, totalOrders)} <span className="opacity-30">of</span> {totalOrders} orders
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="p-3 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95 bg-white shadow-sm font-black text-[10px] uppercase tracking-widest flex items-center gap-2"
        >
          <ChevronLeft size={16} />
          <span className="hidden md:inline">Prev</span>
        </button>

        <div className="flex items-center gap-2 bg-slate-100/50 p-1.5 rounded-[1.5rem] border border-slate-200/50">
          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => i + 1).map(page => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`w-10 h-10 text-[10px] rounded-xl font-black transition-all hover:scale-110 active:scale-90 ${
                currentPage === page
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20 shadow-xl scale-110'
                  : 'text-slate-500 hover:bg-white hover:text-blue-600 hover:shadow-sm border border-transparent hover:border-slate-100'
              }`}
            >
              {page}
            </button>
          ))}
          {totalPages > 5 && (
            <span className="px-3 text-slate-400 font-black text-[10px]">...</span>
          )}
        </div>

        <button
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="p-3 border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95 bg-white shadow-sm font-black text-[10px] uppercase tracking-widest flex items-center gap-2"
        >
          <span className="hidden md:inline">Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default OrderPagination;
