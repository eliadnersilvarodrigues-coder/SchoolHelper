
import React, { useState } from 'react';
import ChartBarIcon from './icons/ChartBarIcon';
import ClipboardListIcon from './icons/ClipboardListIcon';
import DocumentTextIcon from './icons/DocumentTextIcon';
import ClipboardDocumentCheckIcon from './icons/ClipboardDocumentCheckIcon';
import SparklesIcon from './icons/SparklesIcon';
import TrophyIcon from './icons/TrophyIcon';

interface TutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const slides = [
  {
    title: "Bem-vindo ao SchoolHelper!",
    description: "Sua nova central de organização estudantil turbinada com Inteligência Artificial. Vamos aprender como decolar seus estudos?",
    icon: <SparklesIcon className="w-12 h-12 text-indigo-500" />,
    color: "bg-indigo-50 dark:bg-indigo-900/20"
  },
  {
    title: "Gestão de Tarefas + IA",
    description: "Adicione suas lições e clique no ícone de 'Brilho' em cada tarefa. A IA vai sugerir passos menores para você não se sentir sobrecarregado.",
    icon: <ClipboardListIcon className="w-12 h-12 text-blue-500" />,
    color: "bg-blue-50 dark:bg-blue-900/20"
  },
  {
    title: "Redação Nota 1000",
    description: "No Laboratório de Redação, você pode pedir roteiros estruturados para qualquer tema e receber uma correção detalhada no padrão ENEM.",
    icon: <DocumentTextIcon className="w-12 h-12 text-purple-500" />,
    color: "bg-purple-50 dark:bg-purple-900/20"
  },
  {
    title: "Estude com Flashcards",
    description: "Agende suas provas e deixe a IA criar guias de estudo interativos e Flashcards automáticos para praticar a memorização ativa.",
    icon: <ClipboardDocumentCheckIcon className="w-12 h-12 text-green-500" />,
    color: "bg-green-50 dark:bg-green-900/20"
  },
  {
    title: "Dashboard e Metas",
    description: "Acompanhe seu progresso real no Dashboard. Defina uma meta diária de tarefas concluídas e veja seu gráfico de produtividade crescer!",
    icon: <TrophyIcon className="w-12 h-12 text-yellow-500" />,
    color: "bg-yellow-50 dark:bg-yellow-900/20"
  }
];

const TutorialModal: React.FC<TutorialModalProps> = ({ isOpen, onClose }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  if (!isOpen) return null;

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onClose();
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div 
        className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 dark:border-slate-700 transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`p-10 flex flex-col items-center text-center transition-colors duration-500 ${slides[currentSlide].color}`}>
            <div className="mb-6 transform scale-125 animate-bounce-in">
                {slides[currentSlide].icon}
            </div>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-4">
                {slides[currentSlide].title}
            </h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed min-h-[80px]">
                {slides[currentSlide].description}
            </p>
        </div>
        
        <div className="p-6 bg-white dark:bg-slate-800 flex flex-col gap-6">
            <div className="flex justify-center gap-2">
                {slides.map((_, i) => (
                    <div 
                        key={i} 
                        className={`h-1.5 rounded-full transition-all duration-300 ${i === currentSlide ? 'w-8 bg-indigo-600' : 'w-2 bg-slate-200 dark:bg-slate-700'}`}
                    ></div>
                ))}
            </div>

            <div className="flex justify-between items-center">
                <button
                    onClick={prevSlide}
                    className={`text-sm font-bold px-4 py-2 rounded-xl transition-opacity ${currentSlide === 0 ? 'opacity-0 pointer-events-none' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
                >
                    Anterior
                </button>
                
                <button
                    onClick={nextSlide}
                    className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-none hover:bg-indigo-700 transition-all transform active:scale-95"
                >
                    {currentSlide === slides.length - 1 ? 'Começar Agora!' : 'Próximo'}
                </button>
            </div>
        </div>
        
        <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
        >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
        </button>
      </div>
    </div>
  );
};

export default TutorialModal;
