import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface ThemeToggleProps {
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
  const { toggleTheme, isDark } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`
        relative inline-flex h-10 w-18 items-center justify-center rounded-full 
        transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        ${isDark 
          ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' 
          : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
        }
        ${className}
      `}
      aria-label={`Cambiar a modo ${isDark ? 'claro' : 'oscuro'}`}
      title={`Cambiar a modo ${isDark ? 'claro' : 'oscuro'}`}
    >
      <div className="relative flex items-center justify-center w-full h-full">
        <div className={`
          absolute transition-all duration-300 ease-in-out
          ${isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}
        `}>
          <Moon className="h-5 w-5" />
        </div>
        <div className={`
          absolute transition-all duration-300 ease-in-out
          ${!isDark ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}
        `}>
          <Sun className="h-5 w-5" />
        </div>
      </div>
    </button>
  );
};

// Componente toggle simplificado para usar en diferentes contextos
export const SimpleThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { toggleTheme, isDark } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`
        p-2 rounded-lg transition-colors duration-200
        ${isDark 
          ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' 
          : 'bg-white text-gray-600 hover:bg-gray-100'
        }
        border border-gray-300 dark:border-gray-600
        ${className}
      `}
      aria-label={`Cambiar a modo ${isDark ? 'claro' : 'oscuro'}`}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
};

export default ThemeToggle;
