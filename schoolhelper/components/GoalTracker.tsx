
import React, { useState } from 'react';
import TrophyIcon from './icons/TrophyIcon';
import PencilIcon from './icons/PencilIcon';

interface GoalTrackerProps {
  completedToday: number;
  dailyGoal: number;
  onUpdateGoal: (newGoal: number) => void;
}

const GoalTracker: React.FC<GoalTrackerProps> = ({ completedToday, dailyGoal, onUpdateGoal }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [tempGoal, setTempGoal] = useState(dailyGoal.toString());

  const percentage = Math.min((completedToday / dailyGoal) * 100, 100);
  const isGoalMet = completedToday >= dailyGoal;

  const handleSave = () => {
    const val = parseInt(tempGoal, 10);
    if (!isNaN(val) && val > 0) {
      onUpdateGoal(val);
    }
    setIsEditing(false);
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 relative overflow-hidden">
      {/* Background decoration */}
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10 ${isGoalMet ? 'bg-yellow-400' : 'bg-indigo-400'}`}></div>
      
      <div className="flex items-center justify-between mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-lg ${isGoalMet ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400'}`}>
            <TrophyIcon className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300">Meta Diária</h3>
        </div>
        
        {!isEditing ? (
          <button 
            onClick={() => setIsEditing(true)}
            className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"
            title="Editar Meta"
          >
            <PencilIcon className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <input 
              type="number" 
              min="1" 
              max="50"
              value={tempGoal}
              onChange={(e) => setTempGoal(e.target.value)}
              className="w-16 px-2 py-1 text-sm border border-slate-300 dark:border-slate-600 rounded bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-indigo-500 outline-none"
              autoFocus
            />
            <button 
              onClick={handleSave}
              className="text-xs font-semibold bg-indigo-600 text-white px-2 py-1 rounded hover:bg-indigo-700"
            >
              OK
            </button>
          </div>
        )}
      </div>

      <div className="relative z-10">
        <div className="flex items-end gap-2 mb-2">
          <span className={`text-3xl font-bold ${isGoalMet ? 'text-yellow-500 dark:text-yellow-400' : 'text-slate-800 dark:text-slate-100'}`}>
            {completedToday}
          </span>
          <span className="text-sm text-slate-500 dark:text-slate-400 mb-1.5 font-medium">
            / {dailyGoal} tarefas
          </span>
        </div>

        <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-4 overflow-hidden">
          <div 
            className={`h-4 rounded-full transition-all duration-1000 ease-out ${isGoalMet ? 'bg-gradient-to-r from-yellow-400 to-orange-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`}
            style={{ width: `${percentage}%` }}
          >
            {/* Animated shine effect */}
            <div className="w-full h-full animate-pulse opacity-30 bg-white/20"></div>
          </div>
        </div>
        
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          {isGoalMet 
            ? "🎉 Parabéns! Você atingiu sua meta!" 
            : `Faltam ${dailyGoal - completedToday} para atingir sua meta.`}
        </p>
      </div>
    </div>
  );
};

export default GoalTracker;
