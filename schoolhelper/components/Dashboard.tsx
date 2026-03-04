
import React, { useMemo } from 'react';
import { Task, Essay, Test } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import ChartBarIcon from './icons/ChartBarIcon';
import FireIcon from './icons/FireIcon';
import CalendarDaysIcon from './icons/CalendarDaysIcon';
import DocumentTextIcon from './icons/DocumentTextIcon';
import ClipboardDocumentCheckIcon from './icons/ClipboardDocumentCheckIcon';
import GoalTracker from './GoalTracker';

interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  upcomingTasks: Task[];
  priorityCounts: Record<Task['priority'], number>;
  allTasks?: Task[];
  completedToday: number;
}

interface DashboardProps {
  stats: DashboardStats;
  dailyGoal: number;
  setDailyGoal: (goal: number) => void;
}

const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR', options);
};

const priorityConfig = {
    high: { label: 'Alta', color: 'bg-red-500' },
    medium: { label: 'Média', color: 'bg-yellow-500' },
    low: { label: 'Baixa', color: 'bg-green-500' },
};

const Dashboard: React.FC<DashboardProps> = ({ stats, dailyGoal, setDailyGoal }) => {
  const { totalTasks, completedTasks, pendingTasks, priorityCounts, allTasks, completedToday } = stats;
  
  const [essays] = useLocalStorage<Essay[]>('schoolhelper-essays', []);
  const [tests] = useLocalStorage<Test[]>('schoolhelper-tests', []);

  const completionPercentage = totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

  const testStats = useMemo(() => {
    return {
        upcoming: tests.filter(t => t.status === 'upcoming').length,
        completed: tests.filter(t => t.status === 'completed').length,
        nextTest: tests
          .filter(t => t.status === 'upcoming')
          .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]
    };
  }, [tests]);

  const productivityData = useMemo(() => {
    const days = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(today.getDate() - i);
        days.push(d);
    }

    const completedByDate: Record<string, number> = {};
    
    // Contar tarefas concluídas
    if (allTasks) {
        allTasks.forEach(task => {
            if (task.completed && task.completedAt) {
                const completedDate = new Date(task.completedAt);
                const dateKey = completedDate.toISOString().split('T')[0];
                completedByDate[dateKey] = (completedByDate[dateKey] || 0) + 1;
            }
        });
    }

    // Contar provas concluídas (cada prova concluída conta como um "super evento" de produtividade)
    tests.forEach(test => {
        if (test.status === 'completed' && test.completedAt) {
            const dateKey = test.completedAt.split('T')[0];
            completedByDate[dateKey] = (completedByDate[dateKey] || 0) + 2; // Peso maior para provas
        }
    });

    const chartData = days.map(day => {
        const dateKey = day.toISOString().split('T')[0];
        return {
            dayLabel: day.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', ''),
            date: dateKey,
            count: completedByDate[dateKey] || 0
        };
    });

    const maxCount = Math.max(...chartData.map(d => d.count)) || 1;
    return { chartData, maxCount };
  }, [allTasks, tests]);

  const unifiedUpcoming = useMemo(() => {
      const now = new Date();
      now.setHours(0,0,0,0);

      const taskItems = stats.upcomingTasks.map(t => ({
          id: t.id,
          type: 'task',
          label: t.text,
          date: t.dueDate,
          rawDate: new Date(t.dueDate + 'T00:00:00')
      }));

      const essayItems = essays
        .filter(e => e.status !== 'completed')
        .map(e => ({
            id: e.id,
            type: 'essay',
            label: `Redação: ${e.theme}`,
            date: e.dueDate,
            rawDate: new Date(e.dueDate + 'T00:00:00')
        }));

      const testItems = tests
        .filter(t => t.status !== 'completed')
        .map(t => ({
            id: t.id,
            type: 'test',
            label: `Prova: ${t.subject}`,
            date: t.date,
            rawDate: new Date(t.date + 'T00:00:00')
        }));

      return [...taskItems, ...essayItems, ...testItems]
          .filter(item => item.rawDate >= now)
          .sort((a, b) => a.rawDate.getTime() - b.rawDate.getTime())
          .slice(0, 6);
  }, [stats.upcomingTasks, essays, tests]);

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-6">Visão Geral</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <div className="lg:col-span-1">
            <GoalTracker 
                completedToday={completedToday} 
                dailyGoal={dailyGoal} 
                onUpdateGoal={setDailyGoal} 
            />
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] shadow-sm border border-slate-200/50 dark:border-slate-700/50 lg:col-span-1">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl">
                <ChartBarIcon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">Tarefas</h3>
          </div>
          <div className="flex items-center gap-4">
            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-3 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${completionPercentage}%` }}
              ></div>
            </div>
            <span className="font-black text-lg text-indigo-600 dark:text-indigo-400">{Math.round(completionPercentage)}%</span>
          </div>
          <div className="flex justify-between mt-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
             <span>{completedTasks} Feitas</span>
             <span>{pendingTasks} Abertas</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] shadow-sm border border-slate-200/50 dark:border-slate-700/50 lg:col-span-1 relative overflow-hidden">
             <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-50 dark:bg-purple-900/30 rounded-xl">
                    <DocumentTextIcon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">Redações</h3>
             </div>
             <div className="grid grid-cols-2 gap-3 mt-2">
                 <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-2xl">
                     <span className="block text-2xl font-black text-slate-800 dark:text-white">{essays.filter(e => e.status !== 'completed').length}</span>
                     <span className="text-[9px] font-black uppercase tracking-tighter text-slate-400">Em andamento</span>
                 </div>
                 <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-2xl">
                     <span className="block text-2xl font-black text-green-600 dark:text-green-400">{essays.filter(e => e.status === 'completed').length}</span>
                     <span className="text-[9px] font-black uppercase tracking-tighter text-green-500/70">Concluídas</span>
                 </div>
             </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] shadow-sm border border-slate-200/50 dark:border-slate-700/50 lg:col-span-1">
             <div className="flex items-center gap-3 mb-4 relative z-10">
                <div className="p-2 bg-blue-50 dark:bg-blue-900/30 rounded-xl text-blue-600 dark:text-blue-400">
                    <ClipboardDocumentCheckIcon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">Provas</h3>
             </div>
             <div className="grid grid-cols-2 gap-3 mt-2">
                 <div className="bg-slate-50 dark:bg-slate-700/50 p-3 rounded-2xl">
                     <span className="block text-2xl font-black text-slate-800 dark:text-white">{testStats.upcoming}</span>
                     <span className="text-[9px] font-black uppercase tracking-tighter text-slate-400">Pendentes</span>
                 </div>
                 <div className="bg-indigo-50 dark:bg-indigo-900/20 p-3 rounded-2xl">
                     <span className="block text-2xl font-black text-indigo-600 dark:text-indigo-400">{testStats.completed}</span>
                     <span className="text-[9px] font-black uppercase tracking-tighter text-indigo-500/70">Realizadas</span>
                 </div>
             </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] shadow-sm border border-slate-200/50 dark:border-slate-700/50 flex flex-col lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
                <FireIcon className="w-5 h-5 text-orange-500" />
                <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">Ritmo Estudo</h3>
            </div>
            <div className="flex items-end justify-between gap-1 flex-grow h-28 pt-2">
                {productivityData.chartData.map((data) => (
                    <div key={data.date} className="flex flex-col items-center gap-1 w-full group">
                        <div className="relative w-full flex justify-center h-full items-end">
                            <div className="absolute -top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[9px] font-bold rounded px-2 py-1 whitespace-nowrap z-10 pointer-events-none">
                                {data.count} pontos
                            </div>
                            <div 
                                className={`w-full max-w-[12px] rounded-full transition-all duration-700 ease-out ${data.count > 0 ? 'bg-gradient-to-t from-indigo-600 to-purple-400' : 'bg-slate-50 dark:bg-slate-700 h-[4px]'}`}
                                style={{ height: data.count > 0 ? `${(data.count / productivityData.maxCount) * 100}%` : '4px' }}
                            ></div>
                        </div>
                        <span className="text-[9px] text-slate-400 font-black uppercase mt-1">{data.dayLabel.charAt(0)}</span>
                    </div>
                ))}
            </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-[32px] shadow-sm border border-slate-200/50 dark:border-slate-700/50 col-span-1 md:col-span-2 lg:col-span-3">
            <div className="flex items-center gap-3 mb-5">
                <CalendarDaysIcon className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-700 dark:text-slate-200">Próximos Compromissos</h3>
            </div>
            {unifiedUpcoming.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {unifiedUpcoming.map(item => (
                        <div key={`${item.type}-${item.id}`} className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-transparent hover:border-indigo-100 transition-all group">
                            <div className="flex items-center gap-3 min-w-0">
                                <p className="font-bold text-slate-700 dark:text-slate-200 truncate text-sm">
                                    {item.label}
                                </p>
                            </div>
                            <span className="text-[10px] font-black px-3 py-1 bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 rounded-full flex-shrink-0 shadow-sm">
                                {formatDate(item.date)}
                            </span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-10">
                    <p className="text-slate-400 text-sm font-medium">Nenhum compromisso pendente nos próximos dias.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
