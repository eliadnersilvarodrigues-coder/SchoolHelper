
import React from 'react';
import FunnelIcon from './icons/FunnelIcon';
import ArrowsUpDownIcon from './icons/ArrowsUpDownIcon';

export type FilterStatus = 'all' | 'active' | 'completed';
export type FilterPriority = 'all' | 'high' | 'medium' | 'low';
export type FilterDate = 'all' | 'today' | 'week' | 'overdue';
export type SortOption = 'dueDate' | 'createdAt' | 'priority';
export type SortOrder = 'asc' | 'desc';

interface TaskFiltersProps {
  status: FilterStatus;
  setStatus: (status: FilterStatus) => void;
  priority: FilterPriority;
  setPriority: (priority: FilterPriority) => void;
  dateRange: FilterDate;
  setDateRange: (range: FilterDate) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  sortOrder: SortOrder;
  setSortOrder: (order: SortOrder) => void;
}

const TaskFilters: React.FC<TaskFiltersProps> = ({
  status,
  setStatus,
  priority,
  setPriority,
  dateRange,
  setDateRange,
  sortBy,
  setSortBy,
  sortOrder,
  setSortOrder,
}) => {
  return (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        
        {/* Filtering Section */}
        <div className="flex flex-col gap-2 flex-grow">
            <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 mb-1">
                <FunnelIcon className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Filtrar</span>
            </div>
            <div className="flex flex-wrap gap-2">
                <select 
                    value={status} 
                    onChange={(e) => setStatus(e.target.value as FilterStatus)}
                    className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
                >
                    <option value="all">Todos os Status</option>
                    <option value="active">Pendentes</option>
                    <option value="completed">Concluídos</option>
                </select>

                <select 
                    value={priority} 
                    onChange={(e) => setPriority(e.target.value as FilterPriority)}
                    className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
                >
                    <option value="all">Todas Prioridades</option>
                    <option value="high">Alta</option>
                    <option value="medium">Média</option>
                    <option value="low">Baixa</option>
                </select>

                <select 
                    value={dateRange} 
                    onChange={(e) => setDateRange(e.target.value as FilterDate)}
                    className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
                >
                    <option value="all">Todas as Datas</option>
                    <option value="today">Para Hoje</option>
                    <option value="week">Próximos 7 Dias</option>
                    <option value="overdue">Atrasadas</option>
                </select>
            </div>
        </div>

        {/* Sorting Section */}
        <div className="flex flex-col gap-2">
             <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300 mb-1">
                <ArrowsUpDownIcon className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wider">Ordenar</span>
            </div>
            <div className="flex gap-2">
                <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 dark:text-slate-200"
                >
                    <option value="dueDate">Data de Entrega</option>
                    <option value="priority">Prioridade</option>
                    <option value="createdAt">Data de Criação</option>
                </select>
                <button
                    onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                    className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-600 transition-colors text-slate-700 dark:text-slate-200"
                    title={sortOrder === 'asc' ? 'Ascendente' : 'Descendente'}
                >
                    {sortOrder === 'asc' ? '↑' : '↓'}
                </button>
            </div>
        </div>

      </div>
    </div>
  );
};

export default TaskFilters;
