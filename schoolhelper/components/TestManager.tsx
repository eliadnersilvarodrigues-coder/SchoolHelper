
import React, { useState, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Test, Toast, StudyQuiz } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import PlusIcon from './icons/PlusIcon';
import SparklesIcon from './icons/SparklesIcon';
import TrashIcon from './icons/TrashIcon';
import BookOpenIcon from './icons/BookOpenIcon';
import CheckCircleIcon from './icons/CheckCircleIcon';
import Confetti from './Confetti';

interface TestManagerProps {
  addToast: (message: string, type: Toast['type']) => void;
}

const QuizGame: React.FC<{ questions: StudyQuiz[], onFinish: () => void }> = ({ questions, onFinish }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [hasAnswered, setHasAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [completed, setCompleted] = useState(false);

    const current = questions[currentIndex];
    const progress = ((currentIndex + 1) / questions.length) * 100;

    const handleOptionSelect = (index: number) => {
        if (hasAnswered) return;
        
        setSelectedOption(index);
        setHasAnswered(true);
        
        if (index === current.correctIndex) {
            setScore(s => s + 1);
        }
    };

    const handleNext = () => {
        if (currentIndex < questions.length - 1) {
            setCurrentIndex(v => v + 1);
            setSelectedOption(null);
            setHasAnswered(false);
        } else {
            setCompleted(true);
        }
    };

    if (completed) {
        return (
            <div className="text-center py-10 animate-bounce-in bg-white dark:bg-slate-800 rounded-3xl p-8 shadow-xl border border-slate-100 dark:border-slate-700">
                <div className="w-24 h-24 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <span className="text-5xl">🏆</span>
                </div>
                <h4 className="text-3xl font-black text-slate-800 dark:text-white mb-2">Desafio Concluído!</h4>
                <p className="text-slate-500 mb-8 text-lg">
                    Você acertou <span className="font-black text-indigo-600 dark:text-indigo-400">{score}</span> de {questions.length} questões.
                </p>
                <button onClick={onFinish} className="w-full py-5 bg-indigo-600 text-white font-black rounded-2xl shadow-lg hover:bg-indigo-700 transition-all active:scale-95">
                    VOLTAR PARA AS PROVAS
                </button>
                {score === questions.length && <Confetti />}
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="space-y-3">
                <div className="flex justify-between items-end">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Questão {currentIndex + 1} de {questions.length}</span>
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">Acertos: {score}</span>
                </div>
                <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden border-2 border-white dark:border-slate-800 shadow-inner">
                    <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-8 rounded-[40px] shadow-2xl border border-slate-100 dark:border-slate-700 min-h-[400px] flex flex-col items-center justify-center text-center animate-fade-in relative">
                <div className="mb-8">
                    <h5 className="text-2xl font-black text-slate-800 dark:text-slate-100 leading-tight">
                        {current.question}
                    </h5>
                </div>

                <div className="grid grid-cols-1 gap-3 w-full">
                    {current.options.map((option: string, index: number) => {
                        const isCorrect = index === current.correctIndex;
                        const isSelected = index === selectedOption;
                        
                        let btnStyle = "bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300";
                        if (hasAnswered) {
                            if (isCorrect) btnStyle = "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 border-green-500 shadow-lg scale-[1.02]";
                            else if (isSelected) btnStyle = "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border-red-500 opacity-60";
                            else btnStyle = "opacity-40 border-slate-200 dark:border-slate-700";
                        }

                        return (
                            <button 
                                key={index} 
                                onClick={() => handleOptionSelect(index)}
                                disabled={hasAnswered}
                                className={`group relative p-4 text-left font-bold rounded-2xl border-2 transition-all duration-300 flex items-center gap-4 ${btnStyle}`}
                            >
                                <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black transition-colors ${isSelected ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-400'}`}>
                                    {String.fromCharCode(65 + index)}
                                </span>
                                <span className="text-sm md:text-base">{option}</span>
                            </button>
                        );
                    })}
                </div>

                {hasAnswered && (
                    <button 
                        onClick={handleNext}
                        className="mt-8 px-10 py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 animate-bounce-in flex items-center gap-3 transition-transform active:scale-95"
                    >
                        {currentIndex < questions.length - 1 ? 'PRÓXIMA PERGUNTA' : 'VER RESULTADO FINAL'}
                        <span className="text-lg">➔</span>
                    </button>
                )}
            </div>
        </div>
    );
};

const TestItem: React.FC<{
  test: Test;
  onUpdate: (updatedTest: Test) => void;
  onDelete: (id: string) => void;
  addToast: (message: string, type: Toast['type']) => void;
}> = ({ test, onUpdate, onDelete, addToast }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isStudyTopicVisible, setIsStudyTopicVisible] = useState(false);

  const generateQuiz = async () => {
    setIsProcessing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Crie um Quiz de múltipla escolha para a prova de "${test.subject}" sobre "${test.topics}". Retorne um JSON com um array "quiz" contendo 5 objetos. Cada objeto deve ter: "question" (string), "options" (array de 4 strings) e "correctIndex" (número de 0 a 3).`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });
      const data = JSON.parse(response.text);
      onUpdate({ ...test, studyGuide: data });
      addToast('Quiz preparado! Prepare os neurônios.', 'success');
    } catch (e) { addToast('Erro ao criar quiz.', 'error'); } finally { setIsProcessing(false); }
  };

  const generateTopics = async () => {
    setIsProcessing(true);
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Para a prova de "${test.subject}" (Assuntos: ${test.topics}), liste os 4 pontos mais importantes para focar no estudo. Retorne apenas JSON com array de strings em "topics".`;
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: prompt,
            config: { responseMimeType: 'application/json' }
        });
        const data = JSON.parse(response.text);
        onUpdate({ ...test, studyGuide: { ...test.studyGuide, studyTopics: data.topics, quiz: (test.studyGuide as any)?.quiz || [] } });
        setIsStudyTopicVisible(true);
        addToast('Tópicos de estudo gerados!', 'success');
    } catch (e) { addToast('Erro ao gerar tópicos.', 'error'); } finally { setIsProcessing(false); }
  };

  const toggleStatus = () => {
      const newStatus = test.status === 'completed' ? 'upcoming' : 'completed';
      const completedAt = newStatus === 'completed' ? new Date().toISOString() : undefined;
      onUpdate({ ...test, status: newStatus, completedAt });
      addToast(newStatus === 'completed' ? 'Boa! Prova concluída.' : 'Prova reativada.', 'info');
  };

  const quizQuestions = useMemo(() => {
    return test.studyGuide?.quiz || [];
  }, [test.studyGuide]);

  const studyTopics = useMemo(() => {
    return test.studyGuide?.studyTopics || [];
  }, [test.studyGuide]);

  return (
    <div className={`bg-white dark:bg-slate-800 rounded-[32px] shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-all ${isExpanded ? 'shadow-2xl ring-4 ring-indigo-500/10 mb-8' : 'hover:border-indigo-200'} ${test.status === 'completed' ? 'opacity-60 grayscale-[0.5]' : ''}`}>
      <div className="p-6 flex justify-between items-center cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center gap-5">
            <button 
                onClick={(e) => { e.stopPropagation(); toggleStatus(); }}
                title={test.status === 'completed' ? "Desmarcar como concluída" : "Marcar como concluída"}
                className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${test.status === 'completed' ? 'bg-green-500 text-white' : 'bg-indigo-600 text-white hover:scale-105'}`}
            >
                {test.status === 'completed' ? <CheckCircleIcon className="w-6 h-6" /> : <span className="text-xl font-black">{new Date(test.date + 'T00:00:00').getDate()}</span>}
            </button>
            <div>
                <h3 className={`text-lg font-bold leading-tight ${test.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-800 dark:text-white'}`}>
                    {test.subject}
                </h3>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-tight truncate max-w-[180px]">{test.topics}</p>
            </div>
        </div>
        <div className="flex items-center gap-3" onClick={e => e.stopPropagation()}>
            <button 
                onClick={() => setIsExpanded(!isExpanded)} 
                className={`px-5 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all ${quizQuestions.length > 0 ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}
            >
                {quizQuestions.length > 0 ? 'DESAFIO' : 'ESTUDAR'}
            </button>
            <button onClick={() => onDelete(test.id)} className="p-2 text-slate-200 hover:text-red-500 transition-colors">
                <TrashIcon className="w-5 h-5" />
            </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-8 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 animate-fade-in">
            {quizQuestions.length === 0 ? (
                <div className="flex flex-col items-center gap-6 text-center max-w-sm mx-auto">
                    <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-3xl shadow-sm flex items-center justify-center">
                        <BookOpenIcon className="w-10 h-10 text-indigo-400" />
                    </div>
                    <div>
                        <h4 className="text-2xl font-black text-slate-800 dark:text-white mb-2">Preparado para o Estudo?</h4>
                        <p className="text-sm text-slate-500 font-medium">Use a IA para criar um Quiz de múltipla escolha ou receber tópicos essenciais do conteúdo.</p>
                    </div>
                    
                    <div className="flex flex-col gap-3 w-full">
                        <button 
                            onClick={generateQuiz} 
                            disabled={isProcessing} 
                            className="w-full py-4 bg-indigo-600 text-white font-black rounded-2xl shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-3"
                        >
                            {isProcessing ? <span className="animate-spin">⌛</span> : <span>🎮</span>}
                            {isProcessing ? 'PREPARANDO...' : 'CRIAR QUIZ COM IA'}
                        </button>
                        <button 
                            onClick={generateTopics} 
                            disabled={isProcessing} 
                            className="w-full py-4 bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 font-black rounded-2xl border-2 border-indigo-100 dark:border-indigo-900 transition-all hover:bg-indigo-50 flex items-center justify-center gap-3"
                        >
                            <span>💡</span>
                            O QUE ESTUDAR?
                        </button>
                    </div>

                    {isStudyTopicVisible && studyTopics.length > 0 && (
                         <div className="mt-4 w-full text-left bg-white dark:bg-slate-800 p-6 rounded-3xl border-2 border-indigo-500/10 shadow-lg animate-fade-in">
                            <h5 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-4">Foco sugerido pela IA:</h5>
                            <ul className="space-y-2">
                                {studyTopics.map((topic, i) => (
                                    <li key={i} className="text-sm font-bold text-slate-700 dark:text-slate-200 flex gap-3">
                                        <span className="text-indigo-500">•</span>
                                        {topic}
                                    </li>
                                ))}
                            </ul>
                         </div>
                    )}
                </div>
            ) : (
                <QuizGame questions={quizQuestions} onFinish={() => setIsExpanded(false)} />
            )}
        </div>
      )}
    </div>
  );
};

const TestManager: React.FC<TestManagerProps> = ({ addToast }) => {
  const [tests, setTests] = useLocalStorage<Test[]>('schoolhelper-tests', []);
  const [subject, setSubject] = useState('');
  const [topics, setTopics] = useState('');
  const [date, setDate] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !date) return;
    const test: Test = { id: Date.now().toString(), subject, topics, date, status: 'upcoming', studyGuide: { quiz: [], studyTopics: [] }, flashcards: [] };
    setTests([test, ...tests]);
    setSubject(''); setTopics(''); setDate('');
    addToast('Prova agendada com sucesso!', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
        <header className="bg-white dark:bg-slate-800 p-8 rounded-[40px] shadow-sm border border-slate-100 dark:border-slate-700">
            <h2 className="text-3xl font-black text-slate-800 dark:text-white mb-2">Agenda de Provas</h2>
            <p className="text-slate-500 font-medium mb-8">Agende seus exames e transforme o estudo em um desafio interativo.</p>
            
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input type="text" value={subject} onChange={e => setSubject(e.target.value)} placeholder="Matéria" className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none" />
                <input type="text" value={topics} onChange={e => setTopics(e.target.value)} placeholder="O que vai cair?" className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none" />
                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="px-6 py-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl outline-none dark:[color-scheme:dark]" />
                <button type="submit" className="bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                    <PlusIcon className="w-5 h-5"/> SALVAR
                </button>
            </form>
        </header>

        <div className="space-y-4">
            {tests.length === 0 ? (
                <div className="text-center py-20 bg-slate-50 dark:bg-slate-800/30 rounded-[40px] border-4 border-dashed border-slate-200 dark:border-slate-700">
                    <p className="text-slate-400 font-black uppercase tracking-widest">Nenhuma prova agendada</p>
                </div>
            ) : tests.map(test => (
                <TestItem key={test.id} test={test} onUpdate={u => setTests(tests.map(t => t.id === u.id ? u : t))} onDelete={id => setTests(tests.filter(t => t.id !== id))} addToast={addToast} />
            ))}
        </div>
    </div>
  );
};

export default TestManager;
