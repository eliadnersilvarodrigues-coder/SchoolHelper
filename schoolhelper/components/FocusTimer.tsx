
import React, { useState, useEffect, useRef } from 'react';
import PlayIcon from './icons/PlayIcon';

const FocusTimer: React.FC = () => {
  const [mode, setMode] = useState<'focus' | 'short' | 'long'>('focus');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef<number | null>(null);

  const MODES = {
    focus: { label: 'Foco Total', time: 25 * 60, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-600' },
    short: { label: 'Pausa Curta', time: 5 * 60, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-600' },
    long: { label: 'Pausa Longa', time: 15 * 60, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-600' },
  };

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      if (timerRef.current) clearInterval(timerRef.current);
      // Play a notification sound here if desired
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(MODES[mode].time);
  };

  const changeMode = (newMode: 'focus' | 'short' | 'long') => {
    setMode(newMode);
    setIsActive(false);
    setTimeLeft(MODES[newMode].time);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((MODES[mode].time - timeLeft) / MODES[mode].time) * 100;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg border border-slate-200/50 dark:border-slate-700/50 p-6 flex flex-col items-center sticky top-6">
      <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-6 flex items-center gap-2">
        ⏱️ Cronômetro Pomodoro
      </h3>

      <div className="flex bg-slate-100 dark:bg-slate-700 p-1 rounded-xl mb-8 w-full">
        {(Object.keys(MODES) as Array<keyof typeof MODES>).map((m) => (
          <button
            key={m}
            onClick={() => changeMode(m)}
            className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-lg transition-all ${
              mode === m
                ? 'bg-white dark:bg-slate-600 shadow-sm text-slate-800 dark:text-slate-100'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
            }`}
          >
            {MODES[m].label.split(' ')[0]}
          </button>
        ))}
      </div>

      <div className="relative w-48 h-48 flex items-center justify-center mb-8">
        {/* Ring Background */}
        <svg className="absolute w-full h-full transform -rotate-90">
          <circle
            cx="96"
            cy="96"
            r="88"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-slate-100 dark:text-slate-700"
          />
          <circle
            cx="96"
            cy="96"
            r="88"
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={2 * Math.PI * 88}
            strokeDashoffset={2 * Math.PI * 88 * (1 - progress / 100)}
            className={`${MODES[mode].color} transition-all duration-1000 ease-linear`}
            strokeLinecap="round"
          />
        </svg>
        
        <div className="text-center z-10">
          <div className={`text-5xl font-bold font-mono tracking-wider ${MODES[mode].color}`}>
            {formatTime(timeLeft)}
          </div>
          <p className="text-sm text-slate-400 mt-1 font-medium">{isActive ? 'Focando...' : 'Pausado'}</p>
        </div>
      </div>

      <div className="flex gap-4 w-full">
        <button
          onClick={toggleTimer}
          className={`flex-1 py-3 px-6 rounded-xl font-bold text-white shadow-lg shadow-indigo-200 dark:shadow-none transition-transform active:scale-95 ${MODES[mode].bg} hover:opacity-90`}
        >
          {isActive ? 'Pausar' : 'Iniciar'}
        </button>
        <button
          onClick={resetTimer}
          className="p-3 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
          title="Reiniciar"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
            <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default FocusTimer;
