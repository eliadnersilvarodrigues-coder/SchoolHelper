import React from 'react';
import ClipboardListIcon from './icons/ClipboardListIcon';

interface EmptyStateProps {
    title?: string;
    message?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({
    title = "Tudo Limpo!",
    message = "Você não tem tarefas pendentes. Adicione uma acima para começar."
}) => {
  return (
    <div className="text-center py-16 px-6 bg-slate-50/50 dark:bg-slate-800/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700">
      <ClipboardListIcon className="mx-auto h-16 w-16 text-slate-400 dark:text-slate-500" />
      <h3 className="mt-5 text-xl font-semibold text-slate-800 dark:text-slate-200">{title}</h3>
      <p className="mt-2 text-lg text-slate-500 dark:text-slate-400">{message}</p>
    </div>
  );
};

export default EmptyState;
