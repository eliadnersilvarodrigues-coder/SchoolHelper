import React, { useRef, useState, useCallback } from 'react';
import { Toast } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSound: (sound: string) => void;
  onResetSound: () => void;
  addToast: (message: string, type: Toast['type']) => void;
  notificationPermission: NotificationPermission;
  onRequestPermission: () => void;
  onExportData: () => void;
}

const SettingsModal: React.FC<SettingsModalProps> = ({ 
    isOpen, 
    onClose, 
    onSaveSound, 
    onResetSound, 
    addToast,
    notificationPermission,
    onRequestPermission,
    onExportData
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
          addToast('O arquivo é muito grande. Por favor, selecione um arquivo menor que 2MB.', 'error');
          return;
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        onSaveSound(result);
        addToast('Som personalizado salvo com sucesso!', 'success');
        setSelectedFileName(file.name);
      };
      reader.onerror = () => {
        addToast('Falha ao ler o arquivo de áudio.', 'error');
      }
      reader.readAsDataURL(file);
    }
  };

  const handleReset = () => {
    onResetSound();
    addToast('O som foi restaurado para o padrão.', 'info');
    setSelectedFileName(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }

  const renderNotificationStatus = () => {
    switch (notificationPermission) {
      case 'granted':
        return <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div><span className="text-sm text-green-700 dark:text-green-400 font-medium">Ativadas</span></div>;
      case 'denied':
        return <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-red-500"></div><span className="text-sm text-red-700 dark:text-red-400 font-medium">Bloqueadas</span></div>;
      default:
        return <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-slate-400"></div><span className="text-sm text-slate-600 dark:text-slate-400 font-medium">Não solicitado</span></div>;
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-slate-800 bg-opacity-50 dark:bg-slate-900/80 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl p-6 w-full max-w-md m-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Configurações</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
        
        <div className="space-y-6">
            <div className="space-y-2">
                <div className="flex justify-between items-center">
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400">
                        Notificações de Lembrete
                    </label>
                    {renderNotificationStatus()}
                </div>
                <button
                    onClick={onRequestPermission}
                    disabled={notificationPermission === 'granted'}
                    className="w-full px-4 py-2 bg-indigo-600 text-white font-semibold rounded-lg shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all text-sm disabled:bg-indigo-400 dark:disabled:bg-indigo-800/50 disabled:cursor-not-allowed dark:focus:ring-offset-slate-800"
                >
                    {notificationPermission === 'granted' ? 'Notificações Ativadas' : 'Ativar Notificações'}
                </button>
                {notificationPermission === 'denied' && (
                    <p className="text-xs text-yellow-600 dark:text-yellow-500 text-center mt-2">
                        Para reativar, você precisa alterar as permissões de notificação para este site nas configurações do seu navegador.
                    </p>
                )}
            </div>

             <div className="border-t border-slate-200 dark:border-slate-700"></div>

            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400">
                    Som de Conclusão Personalizado
                </label>
                <div className="flex items-center gap-3">
                    <label htmlFor="sound-upload" className="cursor-pointer flex-grow text-center px-4 py-2 bg-white text-indigo-600 font-semibold rounded-lg border border-indigo-200 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 transition-all text-sm dark:bg-slate-700 dark:text-indigo-400 dark:border-indigo-900/50 dark:hover:bg-slate-600 dark:focus:ring-offset-slate-800">
                        {selectedFileName ? 'Alterar Som' : 'Carregar Som'}
                    </label>
                    <input
                        id="sound-upload"
                        type="file"
                        accept="audio/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                    />
                    <button 
                        onClick={handleReset}
                        className="px-4 py-2 bg-slate-100 text-slate-700 font-semibold rounded-lg border border-slate-200 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2 transition-all text-sm dark:bg-slate-700 dark:text-slate-300 dark:border-slate-600 dark:hover:bg-slate-600 dark:focus:ring-offset-slate-800"
                    >
                        Restaurar
                    </button>
                </div>
                {selectedFileName && <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">Arquivo atual: {selectedFileName}</p>}
            </div>
            <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-600 dark:text-slate-400">
                    Backup e Exportação
                </label>
                <button
                    onClick={onExportData}
                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg shadow-sm hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-all text-sm dark:focus:ring-offset-slate-800"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Exportar Dados (JSON)
                </button>
                <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-700 mt-2">
                    <p className="text-[10px] text-slate-600 dark:text-slate-400 leading-relaxed">
                        <span className="font-bold">Dica:</span> Para baixar o código-fonte completo (.zip), utilize o botão de download na barra lateral ou no menu superior da plataforma AI Studio.
                    </p>
                </div>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700"></div>
            
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;