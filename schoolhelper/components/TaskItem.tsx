
import React, { useState } from 'react';
import { Task, Subtask } from '../types';
import TrashIcon from './icons/TrashIcon';
import PencilIcon from './icons/PencilIcon';
import PlusIcon from './icons/PlusIcon';
import SparklesIcon from './icons/SparklesIcon';
import BookOpenIcon from './icons/BookOpenIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import { GoogleGenAI } from "@google/genai";

interface TaskItemProps {
  task: Task;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
  onEdit: (id: string, newText: string, newDueDate: string, newPriority: Task['priority']) => void;
  onAddSubtask: (taskId: string, text: string) => void;
  onDeleteSubtask: (taskId: string, subtaskId: string) => void;
  onToggleSubtaskComplete: (taskId: string, subtaskId: string) => void;
  onGenerateSubtasks: (taskId: string) => void;
  generatingTaskId: string | null;
}

const priorityConfig = {
    low: { label: 'Baixa', tagColor: 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300', indicatorColor: 'bg-green-500' },
    medium: { label: 'Média', tagColor: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300', indicatorColor: 'bg-yellow-500' },
    high: { label: 'Alta', tagColor: 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300', indicatorColor: 'bg-red-500' },
};

const TaskItem: React.FC<TaskItemProps> = ({ 
  task, 
  onDelete, 
  onToggleComplete, 
  onEdit, 
  onAddSubtask, 
  onDeleteSubtask, 
  onToggleSubtaskComplete,
  onGenerateSubtasks,
  generatingTaskId
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.text);
  const [editDueDate, setEditDueDate] = useState(task.dueDate);
  const [editPriority, setEditPriority] = useState<Task['priority']>(task.priority);
  const [isExpanded, setIsExpanded] = useState(false);
  const [subtaskText, setSubtaskText] = useState('');
  const [studyTips, setStudyTips] = useState<string[] | null>(null);
  const [isGeneratingTips, setIsGeneratingTips] = useState(false);

  const isGenerating = generatingTaskId === task.id;

  const handleSave = () => {
    if (editText.trim() && editDueDate) {
      onEdit(task.id, editText.trim(), editDueDate, editPriority);
      setIsEditing(false);
    }
  };

  const getStudyTips = async () => {
    if (isGeneratingTips) return;
    setIsGeneratingTips(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Para a tarefa "${task.text}", liste 3 tópicos cruciais de "O que estudar" para dominar este assunto. Retorne apenas um array JSON de strings.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      setStudyTips(JSON.parse(response.text));
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingTips(false);
    }
  };

  const formatDate = (dateString: string) => {
    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit' };
    return new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR', options);
  };
  
  const today = new Date().toISOString().split('T')[0];
  const subtasks = task.subtasks || [];
  const completedSubtasks = subtasks.filter(st => st.completed).length;

  if (isEditing) {
    return (
        <li className="p-5 rounded-3xl bg-white dark:bg-slate-800 shadow-xl border-2 border-indigo-500 dark:border-indigo-600 space-y-4">
            <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full px-4 py-3 text-slate-700 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl outline-none"
            />
            <div className="flex flex-col sm:flex-row gap-3">
                <input
                    type="date"
                    value={editDueDate}
                    min={today}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    className="flex-grow px-4 py-3 text-slate-700 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl dark:[color-scheme:dark]"
                />
                <select 
                    value={editPriority} 
                    onChange={(e) => setEditPriority(e.target.value as Task['priority'])}
                    className="px-4 py-3 text-slate-700 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl"
                >
                    <option value="low">Baixa</option>
                    <option value="medium">Média</option>
                    <option value="high">Alta</option>
                </select>
            </div>
            <div className="flex justify-end gap-3">
                <button onClick={() => setIsEditing(false)} className="px-4 py-2 text-slate-500 font-bold">Cancelar</button>
                <button onClick={handleSave} className="px-6 py-2 bg-indigo-600 text-white font-bold rounded-xl">Salvar</button>
            </div>
        </li>
    );
  }

  return (
    <li className={`group bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700/50 overflow-hidden transition-all ${task.completed ? 'opacity-60' : 'hover:shadow-md'}`}>
      <div className="p-4 flex items-center gap-4">
        <button
            onClick={() => onToggleComplete(task.id)}
            className={`w-8 h-8 rounded-xl border-2 flex-shrink-0 flex items-center justify-center transition-all ${task.completed ? 'bg-green-500 border-green-500 shadow-md' : 'border-slate-200 dark:border-slate-700'}`}
        >
            {task.completed && <CheckCircleIcon className="w-5 h-5 text-white" />}
        </button>

        <div className="flex-grow min-w-0 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
            <h3 className={`font-bold truncate ${task.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                {task.text}
            </h3>
            <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-tight">{formatDate(task.dueDate)}</span>
                <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-lg ${priorityConfig[task.priority].tagColor}`}>
                    {priorityConfig[task.priority].label}
                </span>
            </div>
        </div>

        <div className="flex items-center gap-1">
            {!task.completed && (
                <button 
                onClick={(e) => { e.stopPropagation(); getStudyTips(); }}
                className={`p-2.5 rounded-xl transition-all ${isGeneratingTips ? 'bg-indigo-600 text-white animate-pulse' : 'text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-900/30'}`}
                title="O que estudar?"
                >
                    <SparklesIcon className="w-5 h-5" />
                </button>
            )}
            <button onClick={() => setIsEditing(true)} className="p-2.5 text-slate-300 hover:text-indigo-600 rounded-xl">
                <PencilIcon className="w-5 h-5" />
            </button>
            <button onClick={() => onDelete(task.id)} className="p-2.5 text-slate-300 hover:text-red-500 rounded-xl">
                <TrashIcon className="w-5 h-5" />
            </button>
        </div>
      </div>

      {(isExpanded || studyTips) && !task.completed && (
        <div className="px-6 pb-6 bg-slate-50 dark:bg-slate-900/30 border-t border-slate-100 dark:border-slate-700/50 animate-fade-in space-y-4 pt-4">
            {studyTips && (
                <div className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white p-5 rounded-2xl shadow-xl relative overflow-hidden animate-bounce-in">
                    <div className="flex justify-between items-center mb-4">
                        <h4 className="text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                            <BookOpenIcon className="w-4 h-4" /> FOCO DE ESTUDO IA
                        </h4>
                        <button onClick={() => setStudyTips(null)} className="text-[10px] font-black underline opacity-70">FECHAR</button>
                    </div>
                    <ul className="space-y-2">
                        {studyTips.map((tip, i) => (
                            <li key={i} className="text-sm font-bold leading-tight flex gap-3">
                                <span className="text-white/40">{i+1}.</span> {tip}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {isExpanded && (
                <div className="space-y-4">
                    {subtasks.length === 0 ? (
                        <button
                            onClick={() => onGenerateSubtasks(task.id)}
                            disabled={isGenerating}
                            className="w-full py-4 bg-white dark:bg-slate-800 border-2 border-dashed border-indigo-200 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 font-black rounded-2xl hover:border-indigo-500 transition-all flex items-center justify-center gap-3 text-xs tracking-widest uppercase"
                        >
                            {isGenerating ? <span className="animate-spin text-lg">⌛</span> : <SparklesIcon className="w-4 h-4" />}
                            {isGenerating ? 'ANALISANDO...' : 'DIVIDIR EM PASSOS COM IA'}
                        </button>
                    ) : (
                        <div className="space-y-3">
                            {subtasks.map(st => (
                                <div key={st.id} className="flex items-center gap-3 p-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                                    <input type="checkbox" checked={st.completed} onChange={() => onToggleSubtaskComplete(task.id, st.id)} className="w-5 h-5 text-indigo-600 rounded-lg" />
                                    <span className={`text-sm font-medium flex-grow ${st.completed ? 'line-through text-slate-400' : 'text-slate-700 dark:text-slate-200'}`}>{st.text}</span>
                                    <button onClick={() => onDeleteSubtask(task.id, st.id)} className="text-slate-200 hover:text-red-500"><TrashIcon className="w-4 h-4" /></button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
      )}
    </li>
  );
};

export default TaskItem;
