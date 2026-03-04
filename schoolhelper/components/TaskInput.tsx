
import React, { useState } from 'react';
import PlusIcon from './icons/PlusIcon';
import { Toast, Task } from '../types';

interface TaskInputProps {
  onAddTask: (text: string, dueDate: string, priority: Task['priority']) => void;
  addToast: (message: string, type: Toast['type']) => void;
}

const priorityOptions: { value: Task['priority']; label: string; color: string }[] = [
    { value: 'low', label: 'Baixa', color: 'bg-green-500' },
    { value: 'medium', label: 'Média', color: 'bg-yellow-500' },
    { value: 'high', label: 'Alta', color: 'bg-red-500' },
];

const TaskInput: React.FC<TaskInputProps> = ({ onAddTask, addToast }) => {
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Task['priority']>('medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim() && dueDate) {
      onAddTask(text.trim(), dueDate, priority);
      setText('');
      setDueDate('');
      setPriority('medium');
    } else {
      addToast("Por favor, forneça uma descrição para a tarefa e uma data de entrega.", "error");
    }
  };
  
  // Get local date string YYYY-MM-DD
  const now = new Date();
  const today = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Ex: Terminar a lição de casa de matemática"
            className="flex-grow w-full px-4 py-3 text-slate-700 bg-slate-100 dark:bg-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow text-base dark:placeholder-slate-400"
            aria-label="Descrição da tarefa"
        />
        <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            min={today}
            className="px-4 py-3 text-slate-700 bg-slate-100 dark:bg-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow text-base dark:[color-scheme:dark]"
            aria-label="Data de entrega"
        />
        <button
            type="submit"
            className="flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 transition-all duration-200 transform hover:scale-105"
        >
            <PlusIcon className="w-5 h-5" />
            <span>Adicionar</span>
        </button>
      </div>
      <div className="flex items-center gap-4 pt-1">
        <span className="text-base font-medium text-slate-700 dark:text-slate-300">Prioridade:</span>
        <div className="flex gap-2">
            {priorityOptions.map(option => (
                <button
                    key={option.value}
                    type="button"
                    onClick={() => setPriority(option.value)}
                    className={`px-4 py-1.5 text-sm font-semibold rounded-full transition-all transform hover:scale-105 ${priority === option.value ? `ring-2 ring-offset-2 dark:ring-offset-slate-800 ring-indigo-500 ${option.color} text-white shadow-md` : 'bg-slate-200 dark:bg-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-500'}`}
                >
                    {option.label}
                </button>
            ))}
        </div>
      </div>
    </form>
  );
};

export default TaskInput;
