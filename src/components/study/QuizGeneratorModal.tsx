import React, { useState } from 'react';
import { HelpCircle, Sparkles, Clock, Loader2 } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { StudyMaterial, QuizDifficulty, QuizQuestionType } from '../../types';

interface QuizGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  material: StudyMaterial | null;
  onGenerate: (
    count: 5 | 10 | 15 | 20,
    difficulty: QuizDifficulty,
    questionType: QuizQuestionType,
    isExamMode: boolean
  ) => void;
  isGenerating?: boolean;
}

export const QuizGeneratorModal: React.FC<QuizGeneratorModalProps> = ({
  isOpen,
  onClose,
  material,
  onGenerate,
  isGenerating = false,
}) => {
  const [count, setCount] = useState<5 | 10 | 15 | 20>(10);
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('Medium');
  const [questionType, setQuestionType] = useState<QuizQuestionType>('MCQ');
  const [isExamMode, setIsExamMode] = useState<boolean>(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!material || isGenerating) return;
    onGenerate(count, difficulty, questionType, isExamMode);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Generate Grounded AI Quiz">
      <form onSubmit={handleSubmit} className="space-y-5 text-[var(--color-text-primary)]">
        {material && (
          <div className="p-3.5 rounded-2xl bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] flex items-center gap-2.5">
            <HelpCircle className="w-4 h-4 text-[var(--color-accent)] shrink-0" />
            <div className="min-w-0">
              <div className="text-[11px] text-[var(--color-accent)] font-mono font-semibold">Source Material</div>
              <div className="text-xs font-bold text-[var(--color-text-primary)] truncate font-heading">
                {material.name} ({material.size})
              </div>
            </div>
          </div>
        )}

        {/* Question Count */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--color-text-secondary)] block font-heading">
            Number of Questions
          </label>
          <div className="grid grid-cols-4 gap-2">
            {([5, 10, 15, 20] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setCount(n)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm ${
                  count === n
                    ? 'bg-[var(--color-accent)] text-white'
                    : 'bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border)]'
                }`}
              >
                {n} Qs
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--color-text-secondary)] block font-heading">
            Difficulty Level
          </label>
          <div className="grid grid-cols-4 gap-2">
            {(['Easy', 'Medium', 'Hard', 'Mixed'] as const).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setDifficulty(diff)}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm ${
                  difficulty === diff
                    ? 'bg-[var(--color-accent)] text-white'
                    : 'bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border)]'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </div>

        {/* Question Type */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-[var(--color-text-secondary)] block font-heading">
            Question Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { type: 'MCQ' as const, label: 'Multiple Choice' },
              { type: 'TF' as const, label: 'True / False' },
              { type: 'Mixed' as const, label: 'Mixed Format' },
            ].map(({ type, label }) => (
              <button
                key={type}
                type="button"
                onClick={() => setQuestionType(type)}
                className={`py-2 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm ${
                  questionType === type
                    ? 'bg-[var(--color-accent)] text-white'
                    : 'bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Exam Mode Toggle */}
        <div className="p-3.5 rounded-2xl bg-[var(--color-surface-2)] border border-[var(--color-border)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Clock className="w-4 h-4 text-amber-500" />
            <div>
              <div className="text-xs font-bold text-[var(--color-text-primary)] font-heading">Exam Mode (Timed)</div>
              <div className="text-[11px] text-[var(--color-text-muted)]">Enforces 60s per question countdown</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsExamMode(!isExamMode)}
            className={`w-11 h-6 rounded-full transition-all duration-200 p-0.5 flex items-center cursor-pointer ${
              isExamMode ? 'bg-amber-500 justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-md" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--color-border)]">
          <Button variant="ghost" size="sm" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            type="submit"
            disabled={!material || isGenerating}
            icon={isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          >
            {isGenerating ? 'Generating Quiz...' : `Generate ${count} Questions`}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
