import React from 'react';
import { Theme } from '../hooks/useTheme';
import SunIcon from './icons/SunIcon';
import MoonIcon from './icons/MoonIcon';
import ComputerDesktopIcon from './icons/ComputerDesktopIcon';

interface ThemeToggleProps {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const options = [
  { value: 'light', icon: SunIcon, label: 'Claro' },
  { value: 'dark', icon: MoonIcon, label: 'Escuro' },
  { value: 'system', icon: ComputerDesktopIcon, label: 'Sistema' },
];

const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, setTheme }) => {
  return (
    <div className="flex items-center p-1 bg-slate-200 dark:bg-slate-700 rounded-full">
      {options.map(option => (
        <button
          key={option.value}
          onClick={() => setTheme(option.value as Theme)}
          className={`p-2 rounded-full transition-colors duration-200 ${
            theme === option.value
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
          aria-label={`Mudar para tema ${option.label}`}
          title={`Tema ${option.label}`}
        >
          <option.icon className="w-5 h-5" />
        </button>
      ))}
    </div>
  );
};

export default ThemeToggle;
