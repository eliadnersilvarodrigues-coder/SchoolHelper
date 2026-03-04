
import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Essay, Toast } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import TrashIcon from './icons/TrashIcon';
import SparklesIcon from './icons/SparklesIcon';
import AcademicCapIcon from './icons/AcademicCapIcon';

interface EssayManagerProps {
  addToast: (message: string, type: Toast['type']) => void;
}

const EssayItem: React.FC<{
  essay: Essay;
  onUpdate: (updatedEssay: Essay) => void;
  onDelete: (id: string) => void;
  addToast: (message: string, type: Toast['type']) => void;
}> = ({ essay, onUpdate, onDelete, addToast }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const currentChars = essay.content?.length || 0;
  const gradeMatch = essay.feedback?.match(/Nota[:\s]+(\d+)/i);
  const grade = gradeMatch ? gradeMatch[1] : null;

  const generateOutline = async () => {
    setIsProcessing(true);
    try {
      // Fix: Initializing GoogleGenAI with the required named parameter and environment variable.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Crie um Roteiro Estruturado para o tema de redação: "${essay.theme}". Retorne um JSON com: checklist (array de objetos com label e description), vocabulary (array de strings), argumentationTips (array de strings).`;
      
      // Fix: Using 'gemini-3-flash-preview' for text generation.
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      onUpdate({ ...essay, outline: JSON.parse(response.text) });
      addToast('Roteiro pronto! Veja no Passo 1.', 'success');
    } catch (e) { addToast('Erro ao gerar roteiro.', 'error'); } finally { setIsProcessing(false); }
  };

  const correctEssay = async () => {
    if (currentChars < 100) return addToast('Escreva um pouco mais antes de corrigir.', 'error');
    setIsProcessing(true);
    try {
      // Fix: Initializing GoogleGenAI with the required named parameter and environment variable.
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Atue como corretor oficial do ENEM. Corrija a redação sobre "${essay.theme}": "${essay.content}". Dê uma nota final (0-1000) e liste erros gramaticais e sugestões de melhoria.`;
      
      // Fix: Using 'gemini-3-flash-preview' for text generation.
      const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
      onUpdate({ ...essay, feedback: response.text, status: 'review' });
      addToast('Correção finalizada! Veja no Passo 3.', 'success');
    } catch (e) { addToast('Erro na correção.', 'error'); } finally { setIsProcessing(false); }
  };

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-all ${isExpanded ? 'ring-2 ring-indigo-500 shadow-lg' : ''}`}>
      <div className="p-5 flex justify-between items-center cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div>
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{essay.theme}</h3>
          <div className="flex items-center gap-3 mt-1">
             <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                {grade ? `NOTA: ${grade}/1000` : (essay.status === 'writing' ? 'ESCREVENDO' : 'AGUARDANDO')}
             </span>
             <span className="text-[10px] text-slate-400 font-bold">• {currentChars} CHARS</span>
          </div>
        </div>
        <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
            <button onClick={() => setIsExpanded(!isExpanded)} className={`px-4 py-2 rounded-xl font-bold text-xs uppercase transition-colors ${isExpanded ? 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300' : 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700'}`}>
                {isExpanded ? 'Fechar' : 'Editar Redação'}
            </button>
            <button onClick={() => onDelete(essay.id)} className="p-2 text-slate-300 hover:text-red-500">
                <TrashIcon className="w-5 h-5" />
            </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in">
          <div className="lg:col-span-4 space-y-8">
            <section className="space-y-3">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-indigo-600 font-bold">1</span>
                Planejamento
              </h4>
              {!essay.outline ? (
                  <button onClick={generateOutline} disabled={isProcessing} className="w-full py-4 bg-white dark:bg-slate-800 border-2 border-dashed border-indigo-200 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400 rounded-2xl font-bold text-sm hover:border-indigo-500 transition-all flex items-center justify-center gap-2">
                     <SparklesIcon className="w-4 h-4" /> {isProcessing ? 'Gerando...' : 'Sugerir Estrutura IA'}
                  </button>
              ) : (
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-indigo-100 dark:border-indigo-900/30 shadow-sm max-h-80 overflow-y-auto">
                      <p className="text-[10px] font-black text-indigo-500 mb-3 uppercase">Roteiro Sugerido</p>
                      <div className="space-y-3">
                        {typeof essay.outline === 'object' && essay.outline.checklist?.map((c: any, i: number) => (
                            <div key={i} className="flex gap-2 text-xs">
                                <span className="text-indigo-500 font-bold">•</span>
                                <p className="text-slate-600 dark:text-slate-300"><strong>{c.label}:</strong> {c.description}</p>
                            </div>
                        ))}
                      </div>
                  </div>
              )}
            </section>

            <section className="space-y-3">
              <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 shadow-sm flex items-center justify-center text-indigo-600 font-bold">3</span>
                Avaliação Final
              </h4>
              {!essay.feedback ? (
                  <button onClick={correctEssay} disabled={isProcessing} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-sm shadow-lg hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                     <AcademicCapIcon className="w-4 h-4" /> {isProcessing ? 'Analisando...' : 'Corrigir e dar Nota'}
                  </button>
              ) : (
                  <div className="bg-indigo-50 dark:bg-indigo-900/20 p-5 rounded-2xl border border-indigo-200 dark:border-indigo-800/30 max-h-80 overflow-y-auto">
                      <div className="prose prose-sm dark:prose-invert whitespace-pre-wrap text-slate-700 dark:text-slate-300 leading-relaxed">
                        {essay.feedback}
                      </div>
                  </div>
              )}
            </section>
          </div>

          <div className="lg:col-span-8 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">2</span>
                  Área de Escrita
                </h4>
              </div>
              <textarea 
                value={essay.content || ''}
                onChange={e => onUpdate({ ...essay, content: e.target.value, status: 'writing' })}
                placeholder="Comece seu texto aqui... Dica: use os conectivos sugeridos no roteiro."
                className="w-full h-[500px] p-8 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-3xl focus:ring-4 focus:ring-indigo-500/10 outline-none resize-none text-slate-700 dark:text-slate-200 leading-loose shadow-inner font-serif text-lg"
              />
          </div>
        </div>
      )}
    </div>
  );
};

const EssayManager: React.FC<EssayManagerProps> = ({ addToast }) => {
  const [essays, setEssays] = useLocalStorage<Essay[]>('schoolhelper-essays', []);
  const [newTheme, setNewTheme] = useState('');
  const [isSuggestingTheme, setIsSuggestingTheme] = useState(false);

  const handleAdd = (themeToUse?: string) => {
    const theme = themeToUse || newTheme;
    if (!theme.trim()) return;
    const item: Essay = {
      id: Date.now().toString(),
      theme: theme.trim(),
      status: 'pending',
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      content: '',
    };
    setEssays([item, ...essays]);
    setNewTheme('');
    addToast('Redação adicionada ao laboratório!', 'success');
  };

  const suggestTheme = async () => {
    setIsSuggestingTheme(true);
    try {
        // Fix: Initializing GoogleGenAI with the required named parameter and environment variable.
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = "Sugira um tema de redação inédito e relevante no estilo ENEM (Brasil). Retorne apenas o título do tema em uma frase.";
        const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
        setNewTheme(response.text.replace(/"/g, '').trim());
        addToast('Tema sugerido com sucesso!', 'info');
    } catch (e) {
        addToast('Erro ao sugerir tema.', 'error');
    } finally {
        setIsSuggestingTheme(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in">
        <header className="bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
            <h2 className="text-3xl font-black text-slate-800 dark:text-slate-100 mb-2">Laboratório de Redação</h2>
            <p className="text-slate-500 mb-8">Treine sua escrita com o padrão ENEM e receba feedback instantâneo da nossa IA.</p>
            
            <div className="space-y-4">
                <div className="flex gap-2">
                    <input
                        type="text"
                        value={newTheme}
                        onChange={e => setNewTheme(e.target.value)}
                        placeholder="Qual o tema da sua redação hoje?"
                        className="flex-grow px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button onClick={() => handleAdd()} className="px-8 bg-indigo-600 text-white font-bold rounded-2xl hover:bg-indigo-700 shadow-lg shadow-indigo-100 dark:shadow-none transition-all">
                        Começar
                    </button>
                </div>
                <button 
                    onClick={suggestTheme}
                    disabled={isSuggestingTheme}
                    className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm px-2 hover:underline disabled:opacity-50"
                >
                    <SparklesIcon className={`w-4 h-4 ${isSuggestingTheme ? 'animate-spin' : ''}`} />
                    {isSuggestingTheme ? 'Pensando em um tema...' : 'Sugerir um tema para mim'}
                </button>
            </div>
        </header>

        <div className="space-y-4">
            {essays.length === 0 ? (
                <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/30 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                    <p className="text-slate-500">Sua lista de redações está vazia. Comece definindo um tema acima!</p>
                </div>
            ) : essays.map(essay => (
                <EssayItem key={essay.id} essay={essay} onUpdate={u => setEssays(essays.map(e => e.id === u.id ? u : e))} onDelete={id => setEssays(essays.filter(e => e.id !== id))} addToast={addToast} />
            ))}
        </div>
    </div>
  );
};

export default EssayManager;
