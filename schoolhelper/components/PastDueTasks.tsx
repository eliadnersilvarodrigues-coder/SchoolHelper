import React, { useState } from 'react';
import { Task } from '../types';
import TaskItem from './TaskItem';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import ChevronDownIcon from './icons/ChevronDownIcon';

interface PastDueTasksProps {
  tasks: Task[];
  onDeleteTask: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onEditTask: (id: string, newText: string, newDueDate: string, newPriority: Task['priority']) => void;
  onAddSubtask: (taskId: string, text: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onToggleSubtaskComplete: (taskId: string, subtaskId: string) => void;
  onGenerateSubtasks: (taskId: string) => void;
  generatingTaskId: string | null;
}

const PastDueTasks: React.FC<PastDueTasksProps> = ({ 
  tasks, 
  onDeleteTask, 
  onToggleComplete, 
  onEditTask,
  onAddSubtask,
  onDeleteSubtask,
  onToggleSubtaskComplete,
  onGenerateSubtasks,
  generatingTaskId
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <div className="bg-gradient-to-tr from-red-50 via-red-100 to-orange-100 dark:from-slate-800 dark:via-red-900/20 dark:to-slate-900 border border-red-200/50 dark:border-red-500/20 rounded-2xl shadow-lg">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex justify-between items-center p-5 text-left"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-4">
          <div className="p-2 bg-white/50 dark:bg-slate-700/50 rounded-full">
            <ExclamationTriangleIcon className="w-7 h-7 text-red-500" />
          </div>
          <div>
            <h3 className="font-bold text-xl text-red-800 dark:text-red-300">Tarefas Atrasadas</h3>
            <p className="text-base text-red-700 dark:text-red-400">Você tem {tasks.length} tarefa(s) que passaram do prazo.</p>
          </div>
        </div>
        <ChevronDownIcon className={`w-6 h-6 text-red-600 dark:text-red-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
      </button>

      {isExpanded && (
        <div className="p-5 border-t border-red-200/60 dark:border-red-500/30">
          <ul className="space-y-4">
            {tasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onDelete={onDeleteTask}
                onToggleComplete={onToggleComplete}
                onEdit={onEditTask}
                onAddSubtask={onAddSubtask}
                onDeleteSubtask={onDeleteSubtask}
                onToggleSubtaskComplete={onToggleSubtaskComplete}
                onGenerateSubtasks={onGenerateSubtasks}
                generatingTaskId={generatingTaskId}
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default PastDueTasks;
