import React, { useEffect, useState } from 'react';
import { Toast as ToastType } from '../types';
import CheckCircleIcon from './icons/CheckCircleIcon';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';
import InformationCircleIcon from './icons/InformationCircleIcon';

interface ToastProps {
  toast: ToastType;
  onRemove: (id: string) => void;
}

const ICONS = {
  success: <CheckCircleIcon className="w-6 h-6 text-green-500" />,
  error: <ExclamationTriangleIcon className="w-6 h-6 text-red-500" />,
  info: <InformationCircleIcon className="w-6 h-6 text-blue-500" />,
};

const TOAST_COLORS = {
  success: 'bg-green-50 border-green-400 dark:bg-green-900/50 dark:border-green-500/30',
  error: 'bg-red-50 border-red-400 dark:bg-red-900/50 dark:border-red-500/30',
  info: 'bg-blue-50 border-blue-400 dark:bg-blue-900/50 dark:border-blue-500/30',
};

const Toast: React.FC<ToastProps> = ({ toast, onRemove }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => onRemove(toast.id), 500); // Wait for animation
    }, 4000); // Toast visible for 4 seconds

    return () => {
      clearTimeout(timer);
    };
  }, [toast.id, onRemove]);
  
  const handleRemove = () => {
    setIsExiting(true);
    setTimeout(() => onRemove(toast.id), 500);
  }

  return (
    <div
      className={`relative flex items-start gap-4 w-full max-w-sm p-4 rounded-lg shadow-lg border-l-4 transition-all duration-500 ${TOAST_COLORS[toast.type]} ${isExiting ? 'animate-toast-out' : 'animate-toast-in'}`}
      role="alert"
    >
      <div className="flex-shrink-0">{ICONS[toast.type]}</div>
      <p className="flex-grow text-sm font-medium text-slate-700 dark:text-slate-200">{toast.message}</p>
      <button 
        onClick={handleRemove}
        className="flex-shrink-0 text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
        aria-label="Fechar notificação"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
};

export default Toast;
