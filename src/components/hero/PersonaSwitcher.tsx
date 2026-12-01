import React from 'react';
import { Smile, GraduationCap } from 'lucide-react';
import type { PersonalityMode } from '../../types';

interface PersonaSwitcherProps {
  currentPersona: PersonalityMode;
  onSelectPersona: (mode: PersonalityMode) => void;
}

export const PersonaSwitcher: React.FC<PersonaSwitcherProps> = ({
  currentPersona,
  onSelectPersona,
}) => {
  return (
    <div className="flex items-center justify-center gap-1.5 p-1.5 rounded-2xl bg-[var(--color-surface-2)] border border-[var(--color-border)] backdrop-blur-xl max-w-sm mx-auto shadow-sm">
      <button
        onClick={() => onSelectPersona('Friendly')}
        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
          currentPersona === 'Friendly'
            ? 'bg-[var(--color-surface-0)] text-[var(--color-accent)] border border-[var(--color-border)] shadow-sm'
            : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
        }`}
        title="Friendly mode: Uses analogies, encouraging tone, easy to digest"
      >
        <Smile className={`w-4 h-4 ${currentPersona === 'Friendly' ? 'text-[var(--color-accent)]' : ''}`} />
        <span>Friendly</span>
      </button>

      <button
        onClick={() => onSelectPersona('Academic')}
        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer ${
          currentPersona === 'Academic'
            ? 'bg-[var(--color-surface-0)] text-indigo-600 dark:text-indigo-400 border border-[var(--color-border)] shadow-sm'
            : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
        }`}
        title="Academic mode: Structured, formal, precise technical terms"
      >
        <GraduationCap className={`w-4 h-4 ${currentPersona === 'Academic' ? 'text-indigo-500' : ''}`} />
        <span>Academic</span>
      </button>
    </div>
  );
};
