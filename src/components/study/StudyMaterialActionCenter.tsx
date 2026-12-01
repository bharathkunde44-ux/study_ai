import React from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  BookOpen,
  HelpCircle,
  Zap,
  MessageSquare,
  X,
  Loader2,
} from 'lucide-react';
import type { StudyMaterial } from '../../types';

interface StudyMaterialActionCenterProps {
  material: StudyMaterial;
  onSummarize: () => void;
  onShortNotes: () => void;
  onGenerateQuiz: () => void;
  onAskStudyAI: () => void;
  onClearMaterial?: () => void;
  isGenerating?: boolean;
  generationProgress?: string;
  className?: string;
}

export const StudyMaterialActionCenter: React.FC<StudyMaterialActionCenterProps> = ({
  material,
  onSummarize,
  onShortNotes,
  onGenerateQuiz,
  onAskStudyAI,
  onClearMaterial,
  isGenerating = false,
  generationProgress = '',
  className = '',
}) => {
  const isImage = material.type === 'image';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.99 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`relative rounded-3xl premium-surface p-5 shadow-sm overflow-hidden ${className}`}
    >
      {/* Header Info */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-[var(--color-surface-2)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-accent)] shrink-0 shadow-sm">
            {isImage && material.previewUrl ? (
              <img
                src={material.previewUrl}
                alt={material.name}
                className="w-full h-full object-cover rounded-2xl"
              />
            ) : (
              <FileText className="w-5 h-5" />
            )}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm sm:text-base text-[var(--color-text-primary)] truncate font-heading">
                {material.name}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-[10px] font-mono border border-[var(--color-accent-border)] uppercase tracking-wider font-semibold shrink-0">
                {material.type}
              </span>
            </div>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5 flex items-center gap-2 font-mono">
              <span>{material.size}</span>
              <span>•</span>
              <span>
                {material.extractedLength > 0
                  ? `${material.extractedLength.toLocaleString()} chars`
                  : 'Multimodal content'}
              </span>
              {material.tableCount ? (
                <>
                  <span>•</span>
                  <span>{material.tableCount} tables</span>
                </>
              ) : null}
            </p>
          </div>
        </div>

        {onClearMaterial && (
          <button
            onClick={onClearMaterial}
            className="p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)] rounded-lg transition-colors cursor-pointer"
            title="Dismiss study material"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Progress status if generating */}
      {isGenerating ? (
        <div className="my-3 p-3.5 rounded-2xl bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] flex items-center gap-3 animate-pulse">
          <Loader2 className="w-4 h-4 text-[var(--color-accent)] animate-spin shrink-0" />
          <div className="text-xs text-[var(--color-accent)] font-semibold truncate">
            {generationProgress || 'StudyAI is analyzing your material...'}
          </div>
        </div>
      ) : (
        /* Action Grid */
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
          {/* Summarize */}
          <button
            onClick={onSummarize}
            disabled={isGenerating}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--color-surface-1)] hover:bg-[var(--color-surface-2)] border border-[var(--color-border)] hover:border-[var(--color-accent-border)] text-[var(--color-text-primary)] transition-all duration-200 group cursor-pointer active:scale-95 disabled:opacity-50 shadow-sm"
          >
            <div className="p-2 rounded-xl bg-[var(--color-accent-soft)] text-[var(--color-accent)] group-hover:scale-110 transition-transform mb-1.5 border border-[var(--color-accent-border)]">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold font-heading">Summarize</span>
            <span className="text-[10px] text-[var(--color-text-muted)] mt-0.5">9-Section Analysis</span>
          </button>

          {/* Short Notes */}
          <button
            onClick={onShortNotes}
            disabled={isGenerating}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--color-surface-1)] hover:bg-[var(--color-surface-2)] border border-[var(--color-border)] hover:border-[var(--color-accent-border)] text-[var(--color-text-primary)] transition-all duration-200 group cursor-pointer active:scale-95 disabled:opacity-50 shadow-sm"
          >
            <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform mb-1.5 border border-indigo-500/20">
              <Zap className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold font-heading">Short Notes</span>
            <span className="text-[10px] text-[var(--color-text-muted)] mt-0.5">Fast Revision</span>
          </button>

          {/* Generate Quiz */}
          <button
            onClick={onGenerateQuiz}
            disabled={isGenerating}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--color-surface-1)] hover:bg-[var(--color-surface-2)] border border-[var(--color-border)] hover:border-[var(--color-accent-border)] text-[var(--color-text-primary)] transition-all duration-200 group cursor-pointer active:scale-95 disabled:opacity-50 shadow-sm"
          >
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform mb-1.5 border border-purple-500/20">
              <HelpCircle className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold font-heading">Generate Quiz</span>
            <span className="text-[10px] text-[var(--color-text-muted)] mt-0.5">Test Knowledge</span>
          </button>

          {/* Ask StudyAI */}
          <button
            onClick={onAskStudyAI}
            disabled={isGenerating}
            className="flex flex-col items-center justify-center p-3 rounded-2xl bg-[var(--color-surface-1)] hover:bg-[var(--color-surface-2)] border border-[var(--color-border)] hover:border-[var(--color-accent-border)] text-[var(--color-text-primary)] transition-all duration-200 group cursor-pointer active:scale-95 disabled:opacity-50 shadow-sm"
          >
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform mb-1.5 border border-emerald-500/20">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold font-heading">Ask Questions</span>
            <span className="text-[10px] text-[var(--color-text-muted)] mt-0.5">Interactive Chat</span>
          </button>
        </div>
      )}
    </motion.div>
  );
};
