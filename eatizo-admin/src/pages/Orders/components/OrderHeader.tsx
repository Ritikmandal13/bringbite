import React from 'react';
import { Search, Download, Filter, Settings, FileText, FileCode, Printer, ChevronDown } from 'lucide-react';

interface OrderHeaderProps {
  title: string;
  totalCount: number;
  search: string;
  onSearchChange: (val: string) => void;
  showExport: boolean;
  setShowExport: (val: boolean) => void;
  onExport: (type: string) => void;
  showColumnFilter: boolean;
  setShowColumnFilter: (val: boolean) => void;
  columns: string[];
  visibleColumns: Record<string, boolean>;
  onToggleColumn: (col: string) => void;
  exportRef: React.RefObject<HTMLDivElement | null>;
}

const OrderHeader: React.FC<OrderHeaderProps> = ({
  title,
  totalCount,
  search,
  onSearchChange,
  showExport,
  setShowExport,
  onExport,
  showColumnFilter,
  setShowColumnFilter,
  columns,
  visibleColumns,
  onToggleColumn,
  exportRef
}) => {
  return (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 pb-8 border-b border-slate-100">
      <div className="flex items-center gap-4">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight">{title}</h2>
        <div className="bg-blue-50 text-blue-600 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border border-blue-100 shadow-sm shrink-0">
          {totalCount} Total
        </div>
      </div>
      
      <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
        <div className="relative flex-1 md:w-80 group">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors" size={18} />
          <input
            type="text"
            placeholder="Search your order..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full bg-white border border-slate-100 rounded-[2rem] py-4 pl-14 pr-6 text-sm font-bold text-slate-900 placeholder:text-slate-300 shadow-sm hover:shadow-xl hover:shadow-slate-100 focus:outline-none focus:ring-4 focus:ring-blue-50 transition-all border-transparent hover:border-slate-100"
          />
        </div>

        <div className="relative group/export" ref={exportRef}>
          <button
            onClick={() => setShowExport(!showExport)}
            className="flex items-center gap-3 bg-white px-8 py-4 rounded-[2rem] border border-slate-100 text-slate-600 hover:text-slate-900 hover:shadow-xl hover:shadow-slate-100 transition-all text-xs font-black uppercase tracking-widest shadow-sm border-transparent hover:border-slate-100"
          >
            <Download size={18} className="text-slate-400 group-hover/export:text-blue-500 transition-colors" />
            Export
            <ChevronDown size={14} className={`text-slate-400 transition-transform ${showExport ? 'rotate-180' : ''}`} />
          </button>
          
          {showExport && (
            <div className="absolute right-0 top-[calc(100%+12px)] w-60 bg-white rounded-[2rem] shadow-2xl border border-slate-100 py-3 z-[100] animate-in fade-in slide-in-from-top-4 duration-300 overflow-hidden ring-4 ring-slate-900/5">
              {[
                { label: 'Export as Excel', icon: FileText, type: 'excel' },
                { label: 'Export as CSV', icon: FileCode, type: 'csv' },
                { label: 'Print List', icon: Printer, type: 'print' }
              ].map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => onExport(item.type)}
                  className="w-full h-14 flex items-center gap-4 px-8 text-[10px] font-black uppercase tracking-widest text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-all text-left"
                >
                  <item.icon size={18} className="text-slate-400" />
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="relative">
          <button
            onClick={() => setShowColumnFilter(!showColumnFilter)}
            className="flex items-center gap-3 bg-white px-8 py-4 rounded-[2rem] border border-slate-100 text-slate-600 hover:text-slate-900 hover:shadow-xl hover:shadow-slate-100 transition-all text-xs font-black uppercase tracking-widest shadow-sm border-transparent hover:border-slate-100"
          >
            <Filter size={18} className="text-slate-400" />
            Filters
          </button>

          {showColumnFilter && (
            <div className="absolute right-0 top-[calc(100%+12px)] w-64 bg-white rounded-[2rem] shadow-2xl border border-slate-100 p-6 z-[100] animate-in fade-in slide-in-from-top-4 duration-300 ring-4 ring-slate-900/5">
              <div className="flex items-center justify-between mb-6 border-b border-slate-50 pb-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Column visibility</span>
                <Settings size={14} className="text-slate-300" />
              </div>
              <div className="space-y-3">
                {columns.map(col => (
                  <label key={col} className="flex items-center justify-between group cursor-pointer p-2 hover:bg-slate-50 rounded-xl transition-all">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 group-hover:text-slate-900">{col}</span>
                    <input
                      type="checkbox"
                      checked={visibleColumns[col]}
                      onChange={() => onToggleColumn(col)}
                      className="w-5 h-5 rounded-lg border-2 border-slate-200 text-blue-600 focus:ring-blue-500 checked:bg-blue-600 transition-all cursor-pointer"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderHeader;
