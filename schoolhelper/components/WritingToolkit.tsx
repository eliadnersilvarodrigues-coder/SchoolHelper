
import React, { useState } from 'react';
import ChevronDownIcon from './icons/ChevronDownIcon';
import BookOpenIcon from './icons/BookOpenIcon';

const CONNECTIVES = {
  'Introdução': ['Atualmente', 'Historicamente', 'Sob a ótica de', 'No contexto de', 'É notório que'],
  'Adição': ['Além disso', 'Ademais', 'Outrossim', 'Vale ressaltar também', 'Somado a isso'],
  'Oposição': ['Contudo', 'Entretanto', 'Todavia', 'Em contrapartida', 'Embora'],
  'Causa/Consequência': ['Visto que', 'Por conseguinte', 'Dessa forma', 'Em virtude de', 'Consequentemente'],
  'Conclusão': ['Portanto', 'Logo', 'Em suma', 'Diante do exposto', 'Assim sendo']
};

const WritingToolkit: React.FC = () => {
  const [openSection, setOpenSection] = useState<string | null>('Introdução');

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 p-5 sticky top-6 h-fit">
      <div className="flex items-center gap-2 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
        <div className="p-1.5 bg-pink-100 dark:bg-pink-900/30 rounded-lg text-pink-600 dark:text-pink-400">
             <BookOpenIcon className="w-5 h-5" />
        </div>
        <h3 className="font-bold text-slate-800 dark:text-slate-200">Guia de Conectivos</h3>
      </div>
      
      <div className="space-y-2">
        {Object.entries(CONNECTIVES).map(([category, words]) => (
          <div key={category} className="border border-slate-100 dark:border-slate-700/50 rounded-xl overflow-hidden">
            <button
              onClick={() => setOpenSection(openSection === category ? null : category)}
              className={`w-full flex justify-between items-center p-3 text-sm font-medium transition-colors ${
                openSection === category 
                  ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/20 dark:text-indigo-300' 
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {category}
              <ChevronDownIcon 
                className={`w-4 h-4 transition-transform ${openSection === category ? 'rotate-180' : ''}`} 
              />
            </button>
            
            {openSection === category && (
              <div className="bg-slate-50 dark:bg-slate-900/30 p-3">
                <div className="flex flex-wrap gap-2">
                  {words.map((word) => (
                    <span 
                      key={word}
                      className="text-xs px-2 py-1 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded text-slate-600 dark:text-slate-300 cursor-copy hover:border-indigo-300 dark:hover:border-indigo-500 transition-colors"
                      title="Clique para copiar (simulado)"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/10 rounded-xl border border-yellow-100 dark:border-yellow-900/30">
        <h4 className="text-xs font-bold text-yellow-800 dark:text-yellow-500 uppercase tracking-wide mb-2">Estrutura Ideal</h4>
        <ul className="text-xs text-slate-600 dark:text-slate-400 space-y-2 list-disc pl-4">
            <li><strong>Intro:</strong> Contexto + Tese (opinião).</li>
            <li><strong>D1:</strong> Tópico frasal + Argumento + Exemplo.</li>
            <li><strong>D2:</strong> Segundo argumento + Fatos.</li>
            <li><strong>Conclusão:</strong> Retomada + Proposta de Intervenção (Quem, O quê, Como, Para quê).</li>
        </ul>
      </div>
    </div>
  );
};

export default WritingToolkit;
