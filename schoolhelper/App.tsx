
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Task, Toast, Subtask, AppSection } from './types';
import { useLocalStorage } from './hooks/useLocalStorage';
import { useTheme } from './hooks/useTheme';
import TaskInput from './components/TaskInput';
import TaskList from './components/TaskList';
import ToastContainer from './components/ToastContainer';
import GearIcon from './components/icons/GearIcon';
import SettingsModal from './components/SettingsModal';
import Confetti from './components/Confetti';
import { requestNotificationPermission, scheduleNotification, cancelNotification } from './utils/notifications';
import Dashboard from './components/Dashboard';
import ThemeToggle from './components/ThemeToggle';
import EssayManager from './components/EssayManager';
import TestManager from './components/TestManager';
import ClipboardListIcon from './components/icons/ClipboardListIcon';
import DocumentTextIcon from './components/icons/DocumentTextIcon';
import ClipboardDocumentCheckIcon from './components/icons/ClipboardDocumentCheckIcon';
import ChartBarIcon from './components/icons/ChartBarIcon';
import PastDueTasks from './components/PastDueTasks';
import FocusTimer from './components/FocusTimer';
import TaskFilters, { FilterStatus, FilterPriority, FilterDate, SortOption, SortOrder } from './components/TaskFilters';
import ConfirmationModal from './components/ConfirmationModal';
import ChevronDownIcon from './components/icons/ChevronDownIcon';
import QuestionMarkCircleIcon from './components/icons/QuestionMarkCircleIcon';
import TutorialModal from './components/TutorialModal';

// Short placeholder for the success sound to ensure functionality without excessive file size.
const COMPLETION_SOUND_DATA_URI = 'data:audio/mp3;base64,//uQRAAAAWMSLwUIYAAsYkXgoQwAEaYLWfkWgAI0wWs/ItAAAGDgYtAgAyN+QWaAAihwMWm4G8QQRDiMcCBcH3Cc+CDv/7cV9erIgESw1jFdn+cvD58eAdpmqaRLbtM3197//95c8eP2gbJlI/zcvL+A';

const App: React.FC = () => {
  const [theme, setTheme] = useTheme();
  const [tasks, setTasks] = useLocalStorage<Task[]>('schoolhelper-tasks', []);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTutorialOpen, setIsTutorialOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [dailyGoal, setDailyGoal] = useLocalStorage<number>('schoolhelper-daily-goal', 5);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [completionSound, setCompletionSound] = useLocalStorage<string>('schoolhelper-sound', COMPLETION_SOUND_DATA_URI);
  const [showConfetti, setShowConfetti] = useState(false);
  const [generatingTaskId, setGeneratingTaskId] = useState<string | null>(null);
  const [isMobileNavVisible, setIsMobileNavVisible] = useState(true);
  
  // Logic to show tutorial on first visit
  const [hasSeenTutorial, setHasSeenTutorial] = useLocalStorage<boolean>('schoolhelper-onboarding-complete', false);

  useEffect(() => {
    if (!hasSeenTutorial) {
      setTimeout(() => setIsTutorialOpen(true), 1500);
    }
  }, [hasSeenTutorial]);

  const handleCloseTutorial = () => {
    setIsTutorialOpen(false);
    setHasSeenTutorial(true);
  };
  
  // State for deletion confirmation
  const [taskToDelete, setTaskToDelete] = useState<string | null>(null);

  // Filter and Sort State
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('active');
  const [filterPriority, setFilterPriority] = useState<FilterPriority>('all');
  const [filterDate, setFilterDate] = useState<FilterDate>('all');
  const [sortBy, setSortBy] = useState<SortOption>('dueDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const addToast = useCallback((message: string, type: Toast['type']) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const playCompletionSound = useCallback(() => {
    try {
      const audio = new Audio(completionSound);
      audio.volume = 0.5;
      audio.play().catch(e => console.warn("Audio play failed", e));
    } catch (error) {
      console.warn("Audio setup failed", error);
    }
  }, [completionSound]);

  const handleAddTask = (text: string, dueDate: string, priority: Task['priority']) => {
    const newTask: Task = {
      id: crypto.randomUUID(),
      text,
      dueDate,
      createdAt: new Date().toISOString(),
      priority,
      completed: false,
      subtasks: []
    };
    setTasks([newTask, ...tasks]);
    addToast('Tarefa adicionada com sucesso!', 'success');
    scheduleNotification(newTask);
  };

  // Triggers the confirmation modal
  const handleDeleteTask = (id: string) => {
    setTaskToDelete(id);
  };

  // Performs the actual deletion
  const executeDeleteTask = () => {
    if (taskToDelete) {
      setTasks(tasks.filter((t) => t.id !== taskToDelete));
      cancelNotification(taskToDelete);
      addToast('Tarefa removida.', 'info');
      setTaskToDelete(null);
    }
  };

  const handleToggleComplete = (id: string) => {
    setTasks(tasks.map((t) => {
      if (t.id === id) {
        const isCompleted = !t.completed;
        if (isCompleted) {
          playCompletionSound();
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 3000);
          cancelNotification(id);
          return { ...t, completed: true, completedAt: new Date().toISOString() };
        } else {
            scheduleNotification(t);
            return { ...t, completed: false, completedAt: undefined };
        }
      }
      return t;
    }));
  };

  const handleEditTask = (id: string, newText: string, newDueDate: string, newPriority: Task['priority']) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, text: newText, dueDate: newDueDate, priority: newPriority } : t));
    addToast('Tarefa atualizada.', 'success');
    const task = tasks.find(t => t.id === id);
    if(task && !task.completed) {
         cancelNotification(id);
         scheduleNotification({ ...task, text: newText, dueDate: newDueDate, priority: newPriority });
    }
  };

  const handleAddSubtask = (taskId: string, text: string) => {
      setTasks(tasks.map(t => {
          if (t.id === taskId) {
              const newSubtask: Subtask = { id: crypto.randomUUID(), text, completed: false };
              return { ...t, subtasks: [...(t.subtasks || []), newSubtask] };
          }
          return t;
      }));
  };

  const handleDeleteSubtask = (taskId: string, subtaskId: string) => {
      setTasks(tasks.map(t => {
          if (t.id === taskId) {
              return { ...t, subtasks: t.subtasks?.filter(st => st.id !== subtaskId) };
          }
          return t;
      }));
  };

  const handleToggleSubtaskComplete = (taskId: string, subtaskId: string) => {
       setTasks(tasks.map(t => {
          if (t.id === taskId) {
              return { 
                  ...t, 
                  subtasks: t.subtasks?.map(st => st.id === subtaskId ? { ...st, completed: !st.completed } : st) 
              };
          }
          return t;
      }));
  };

  const handleGenerateSubtasks = async (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    setGeneratingTaskId(taskId);
    try {
      // Fix: Initializing GoogleGenAI with the required named parameter and using the environment variable API_KEY.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Gere uma lista de 3 a 5 sub-tarefas curtas e acionáveis para completar a tarefa: "${task.text}". Retorne APENAS um array JSON de strings. Exemplo: ["Pesquisar fontes", "Escrever rascunho", "Revisar texto"]`;

      // Fix: Using 'gemini-3-flash-preview' for basic text tasks and accessing .text property on response.
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
        }
      });

      const subtasksTexts = JSON.parse(response.text);
      if (Array.isArray(subtasksTexts)) {
          const newSubtasks: Subtask[] = subtasksTexts.map(text => ({
              id: crypto.randomUUID(),
              text: String(text),
              completed: false
          }));
           setTasks(prev => prev.map(t => {
              if (t.id === taskId) {
                  return { ...t, subtasks: [...(t.subtasks || []), ...newSubtasks] };
              }
              return t;
          }));
          addToast('Subtarefas geradas com sucesso!', 'success');
      }
    } catch (error) {
      console.error(error);
      addToast('Erro ao gerar subtarefas.', 'error');
    } finally {
      setGeneratingTaskId(null);
    }
  };

  const handleRequestPermission = async () => {
    const permission = await requestNotificationPermission();
    setNotificationPermission(permission);
    if (permission === 'granted') {
      addToast('Notificações ativadas!', 'success');
    } else {
      addToast('Permissão negada.', 'error');
    }
  };

  const handleExportData = () => {
    try {
      const data = {
        tasks,
        dailyGoal,
        theme,
        exportDate: new Date().toISOString(),
        version: '1.0.0'
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `schoolhelper-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      addToast('Dados exportados com sucesso!', 'success');
    } catch (error) {
      console.error('Export error:', error);
      addToast('Erro ao exportar dados.', 'error');
    }
  };

  // Get local date string YYYY-MM-DD
  const now = new Date();
  const today = new Date(now.getTime() - (now.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
  
  // Robust check for completed tasks today (handling timezone differences correctly)
  const completedTasksToday = tasks.filter(t => {
      if (!t.completed || !t.completedAt) return false;
      const cDate = new Date(t.completedAt);
      const localCDate = new Date(cDate.getTime() - (cDate.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
      return localCDate === today;
  }).length;
  
  // Dashboard logic props
  const dashboardStats = useMemo(() => {
      const totalTasks = tasks.length;
      const completedTasks = tasks.filter(t => t.completed).length;
      const pendingTasks = totalTasks - completedTasks;
      
      const now = new Date();
      now.setHours(0,0,0,0);
      const upcomingTasks = tasks
        .filter(t => !t.completed)
        .filter(t => {
            const d = new Date(t.dueDate + 'T00:00:00');
            const diffTime = d.getTime() - now.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays >= 0 && diffDays <= 7;
        })
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
        .slice(0, 5);

      const priorityCounts = {
          high: tasks.filter(t => !t.completed && t.priority === 'high').length,
          medium: tasks.filter(t => !t.completed && t.priority === 'medium').length,
          low: tasks.filter(t => !t.completed && t.priority === 'low').length,
      };

      return {
          totalTasks,
          completedTasks,
          pendingTasks,
          upcomingTasks,
          priorityCounts,
          allTasks: tasks,
          completedToday: completedTasksToday
      };
  }, [tasks, completedTasksToday]);

  const pastDueTasks = tasks.filter(t => {
      if (t.completed) return false;
      const dueDate = new Date(t.dueDate + 'T00:00:00');
      const todayDate = new Date();
      todayDate.setHours(0,0,0,0);
      return dueDate < todayDate;
  });

  // Filter and Sort Logic for Main Task List
  const filteredAndSortedTasks = useMemo(() => {
    let result = [...tasks];
    const todayDate = new Date();
    todayDate.setHours(0, 0, 0, 0);

    // Filter by Status
    if (filterStatus !== 'all') {
      result = result.filter(t => filterStatus === 'completed' ? t.completed : !t.completed);
    }

    // Filter by Priority
    if (filterPriority !== 'all') {
      result = result.filter(t => t.priority === filterPriority);
    }

    // Filter by Date
    if (filterDate !== 'all') {
       result = result.filter(t => {
          const d = new Date(t.dueDate + 'T00:00:00');
          if (filterDate === 'overdue') {
             return !t.completed && d < todayDate;
          } else if (filterDate === 'today') {
             return d.getTime() === todayDate.getTime();
          } else if (filterDate === 'week') {
             const nextWeek = new Date(todayDate);
             nextWeek.setDate(todayDate.getDate() + 7);
             return d >= todayDate && d <= nextWeek;
          }
          return true;
       });
    }

    // Default behavior if filtering is set to Active/All but no specific date: hide past due from main list to avoid duplication with PastDueTasks component
    // UNLESS the user explicitly asked for 'overdue' in the date filter.
    if (filterDate !== 'overdue' && filterStatus !== 'completed') {
        result = result.filter(t => {
            const dueDate = new Date(t.dueDate + 'T00:00:00');
            return t.completed || dueDate >= todayDate;
        });
    }

    // Sort
    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'dueDate':
          comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
          break;
        case 'priority':
          const pMap = { high: 3, medium: 2, low: 1 };
          comparison = pMap[a.priority] - pMap[b.priority];
          break;
        case 'createdAt':
          // Handle legacy tasks without createdAt
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          comparison = dateA - dateB;
          break;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return result;
  }, [tasks, filterStatus, filterPriority, filterDate, sortBy, sortOrder]);


  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 transition-colors duration-300 font-sans antialiased">
      {showConfetti && <Confetti />}
      <ToastContainer toasts={toasts} setToasts={setToasts} />
      
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)}
        onSaveSound={setCompletionSound}
        onResetSound={() => setCompletionSound(COMPLETION_SOUND_DATA_URI)}
        addToast={addToast}
        notificationPermission={notificationPermission}
        onRequestPermission={handleRequestPermission}
        onExportData={handleExportData}
      />

      <TutorialModal 
        isOpen={isTutorialOpen} 
        onClose={handleCloseTutorial} 
      />
      
      <ConfirmationModal 
        isOpen={taskToDelete !== null}
        onClose={() => setTaskToDelete(null)}
        onConfirm={executeDeleteTask}
        title="Excluir Tarefa?"
        message="Tem certeza que deseja excluir esta tarefa permanentemente? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
      />

      {/* Mobile Header */}
      <div className="md:hidden bg-white dark:bg-slate-800 p-4 flex justify-between items-center shadow-sm sticky top-0 z-20">
         <h1 className="text-xl font-bold text-indigo-600 dark:text-indigo-400">SchoolHelper</h1>
         <div className="flex gap-2">
            <button onClick={() => setIsTutorialOpen(true)} className="p-2 text-slate-500">
                <QuestionMarkCircleIcon className="w-6 h-6" />
            </button>
            <ThemeToggle theme={theme} setTheme={setTheme} />
            <button onClick={() => setIsSettingsOpen(true)} className="p-2 text-slate-500">
                <GearIcon className="w-6 h-6" />
            </button>
         </div>
      </div>

      <div className="flex flex-col md:flex-row max-w-7xl mx-auto md:p-6 gap-6">
        {/* Sidebar Navigation */}
        <aside className="hidden md:flex flex-col w-64 flex-shrink-0 sticky top-6 h-fit space-y-6">
             <div className="flex items-center gap-3 px-2">
                 <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 dark:shadow-none">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
                    </svg>
                 </div>
                 <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">SchoolHelper</h1>
             </div>

             <nav className="space-y-2">
                 {[
                     { id: 'dashboard', label: 'Dashboard', icon: ChartBarIcon },
                     { id: 'tasks', label: 'Tarefas', icon: ClipboardListIcon },
                     { id: 'essays', label: 'Redação', icon: DocumentTextIcon },
                     { id: 'tests', label: 'Provas', icon: ClipboardDocumentCheckIcon },
                 ].map(item => (
                     <button
                        key={item.id}
                        onClick={() => setActiveSection(item.id as AppSection)}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${activeSection === item.id ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                     >
                         <item.icon className="w-5 h-5" />
                         {item.label}
                     </button>
                 ))}
             </nav>

             <div className="pt-6 border-t border-slate-200 dark:border-slate-700 space-y-4">
                 <div className="flex items-center justify-between px-2">
                     <span className="text-sm font-medium text-slate-500 dark:text-slate-400">Tema</span>
                     <ThemeToggle theme={theme} setTheme={setTheme} />
                 </div>
                 <button 
                    onClick={() => setIsTutorialOpen(true)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors font-medium"
                 >
                     <QuestionMarkCircleIcon className="w-5 h-5" />
                     Ajuda / Tutorial
                 </button>
                 <button 
                    onClick={() => setIsSettingsOpen(true)}
                    className="w-full flex items-center gap-3 px-4 py-3 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors font-medium"
                 >
                     <GearIcon className="w-5 h-5" />
                     Configurações
                 </button>
             </div>
        </aside>

        {/* Main Content */}
        <main className={`flex-grow p-4 md:p-0 overflow-x-hidden transition-all duration-300 ${activeSection !== 'dashboard' && isMobileNavVisible ? 'pb-24' : 'pb-16'} md:pb-0`}>
            {activeSection === 'dashboard' && (
                <div className="animate-fade-in space-y-6">
                    <Dashboard 
                        stats={dashboardStats} 
                        dailyGoal={dailyGoal}
                        setDailyGoal={setDailyGoal}
                    />
                     {pastDueTasks.length > 0 && (
                         <PastDueTasks 
                             tasks={pastDueTasks}
                             onDeleteTask={handleDeleteTask}
                             onToggleComplete={handleToggleComplete}
                             onEditTask={handleEditTask}
                             onAddSubtask={handleAddSubtask}
                             onDeleteSubtask={handleDeleteSubtask}
                             onToggleSubtaskComplete={handleToggleSubtaskComplete}
                             onGenerateSubtasks={handleGenerateSubtasks}
                             generatingTaskId={generatingTaskId}
                         />
                     )}
                </div>
            )}

            {activeSection === 'tasks' && (
                <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50">
                            <h2 className="text-2xl font-semibold text-slate-800 dark:text-slate-200 mb-4">Nova Tarefa</h2>
                            <TaskInput onAddTask={handleAddTask} addToast={addToast} />
                        </div>

                        {pastDueTasks.length > 0 && filterDate !== 'overdue' && (
                            <PastDueTasks 
                                tasks={pastDueTasks}
                                onDeleteTask={handleDeleteTask}
                                onToggleComplete={handleToggleComplete}
                                onEditTask={handleEditTask}
                                onAddSubtask={handleAddSubtask}
                                onDeleteSubtask={handleDeleteSubtask}
                                onToggleSubtaskComplete={handleToggleSubtaskComplete}
                                onGenerateSubtasks={handleGenerateSubtasks}
                                generatingTaskId={generatingTaskId}
                            />
                        )}

                        <div>
                            <div className="flex items-center justify-between mb-4 px-1">
                                <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-200">Suas Tarefas</h2>
                            </div>
                            
                            <div className="mb-4">
                                <TaskFilters 
                                    status={filterStatus}
                                    setStatus={setFilterStatus}
                                    priority={filterPriority}
                                    setPriority={setFilterPriority}
                                    dateRange={filterDate}
                                    setDateRange={setFilterDate}
                                    sortBy={sortBy}
                                    setSortBy={setSortBy}
                                    sortOrder={sortOrder}
                                    setSortOrder={setSortOrder}
                                />
                            </div>

                            <TaskList 
                                tasks={filteredAndSortedTasks} 
                                onDeleteTask={handleDeleteTask}
                                onToggleComplete={handleToggleComplete}
                                onEditTask={handleEditTask}
                                onAddSubtask={handleAddSubtask}
                                onDeleteSubtask={handleDeleteSubtask}
                                onToggleSubtaskComplete={handleToggleSubtaskComplete}
                                onGenerateSubtasks={handleGenerateSubtasks}
                                generatingTaskId={generatingTaskId}
                                emptyStateTitle={filterStatus === 'completed' ? "Nenhuma tarefa concluída" : "Lista vazia!"}
                                emptyStateMessage={filterStatus === 'completed' ? "Você ainda não completou tarefas com esses filtros." : "Você não tem tarefas pendentes com os filtros selecionados."}
                            />
                        </div>
                    </div>
                    <div className="hidden lg:block lg:col-span-1">
                        <FocusTimer />
                    </div>
                </div>
            )}

            {activeSection === 'essays' && <EssayManager addToast={addToast} />}
            
            {activeSection === 'tests' && <TestManager addToast={addToast} />}
        </main>
        
        {/* Mobile Toggle Button */}
        <button
            onClick={() => setIsMobileNavVisible(!isMobileNavVisible)}
            className={`md:hidden fixed z-40 right-4 bottom-20 p-2.5 bg-indigo-600 text-white rounded-full shadow-lg border-2 border-white dark:border-slate-800 transition-all duration-300 transform ${isMobileNavVisible ? 'translate-y-0 rotate-0' : 'translate-y-12 rotate-180'}`}
            aria-label={isMobileNavVisible ? "Esconder Menu" : "Mostrar Menu"}
        >
            <ChevronDownIcon className="w-6 h-6" />
        </button>

        {/* Mobile Bottom Nav */}
        <nav className={`md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 flex justify-around p-3 z-30 safe-area-bottom transition-transform duration-300 shadow-[0_-4px_10px_rgba(0,0,0,0.05)] ${isMobileNavVisible ? 'translate-y-0' : 'translate-y-full'}`}>
            {[
                 { id: 'dashboard', label: 'Dash', icon: ChartBarIcon },
                 { id: 'tasks', label: 'Tarefas', icon: ClipboardListIcon },
                 { id: 'essays', label: 'Redação', icon: DocumentTextIcon },
                 { id: 'tests', label: 'Provas', icon: ClipboardDocumentCheckIcon },
            ].map(item => (
                <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id as AppSection)}
                    className={`flex flex-col items-center gap-1 ${activeSection === item.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`}
                >
                    <item.icon className="w-6 h-6" />
                    <span className="text-[10px] font-medium">{item.label}</span>
                </button>
            ))}
        </nav>
      </div>
    </div>
  );
};

export default App;
