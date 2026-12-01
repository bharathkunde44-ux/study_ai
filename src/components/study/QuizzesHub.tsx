import React from 'react';
import { motion } from 'framer-motion';
import {
  HelpCircle,
  Play,
  Trash2,
  Sparkles,
  BookOpen,
  BarChart2,
} from 'lucide-react';
import type { Quiz, QuizAttempt, StudyMaterial } from '../../types';

interface QuizzesHubProps {
  quizzes: Quiz[];
  attempts: QuizAttempt[];
  activeMaterial: StudyMaterial | null;
  onStartQuiz: (quiz: Quiz) => void;
  onOpenGenerator: () => void;
  onDeleteQuiz: (id: string) => void;
  onGoToMaterial: () => void;
}

export const QuizzesHub: React.FC<QuizzesHubProps> = ({
  quizzes,
  attempts,
  activeMaterial,
  onStartQuiz,
  onOpenGenerator,
  onDeleteQuiz,
  onGoToMaterial,
}) => {
  if (quizzes.length === 0 && attempts.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-12 text-center pb-28">
        <div className="p-8 sm:p-12 rounded-3xl premium-surface flex flex-col items-center justify-center max-w-lg mx-auto shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 flex items-center justify-center mb-4 shadow-sm">
            <HelpCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[var(--color-text-primary)] font-heading">
            No Quizzes Generated Yet
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)] mt-2 leading-relaxed">
            Generate custom Multiple Choice & True/False quizzes directly from your uploaded study materials to test retention and pinpoint weak areas.
          </p>

          {activeMaterial ? (
            <button
              onClick={onOpenGenerator}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-semibold text-xs shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate Quiz for {activeMaterial.name}</span>
            </button>
          ) : (
            <button
              onClick={onGoToMaterial}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-semibold text-xs shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <BookOpen className="w-4 h-4" />
              <span>Upload Study Material First</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 space-y-8 pb-28">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl premium-surface shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-[var(--color-accent)]" />
            <h2 className="text-xl font-bold text-[var(--color-text-primary)] font-heading">
              Grounded AI Quizzes & Test Hub
            </h2>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1 max-w-xl leading-relaxed">
            Interactive quizzes created strictly from your uploaded materials with instant scoring, topic weakness detection, and detailed explanations.
          </p>
        </div>

        {activeMaterial && (
          <button
            onClick={onOpenGenerator}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-bold text-xs shadow-sm transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate New Quiz</span>
          </button>
        )}
      </div>

      {/* Available Quizzes */}
      <div className="space-y-4">
        <h3 className="text-xs uppercase font-mono tracking-wider font-semibold text-[var(--color-text-secondary)] px-1">
          Available Quizzes ({quizzes.length})
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((quiz) => (
            <motion.div
              key={quiz.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-3xl premium-surface flex flex-col justify-between group hover:border-[var(--color-accent-border)] transition-all shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-[var(--color-surface-2)] text-[var(--color-accent)] text-[10px] font-mono border border-[var(--color-border)] font-semibold">
                      {quiz.difficulty}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-[var(--color-surface-2)] text-[var(--color-text-muted)] text-[10px] font-mono border border-[var(--color-border)] font-semibold">
                      {quiz.questions.length} Questions
                    </span>
                  </div>

                  <button
                    onClick={() => onDeleteQuiz(quiz.id)}
                    className="p-1 text-[var(--color-text-muted)] hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity rounded cursor-pointer"
                    title="Delete quiz"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <h4 className="font-bold text-sm text-[var(--color-text-primary)] font-heading group-hover:text-[var(--color-accent)] transition-colors">
                  {quiz.title}
                </h4>
                <p className="text-xs text-[var(--color-text-muted)] mt-1 font-mono truncate">
                  Source: {quiz.materialName}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[var(--color-border)] flex items-center justify-between">
                <span className="text-[11px] text-[var(--color-text-muted)] font-mono">
                  {new Date(quiz.createdAt).toLocaleDateString()}
                </span>

                <button
                  onClick={() => onStartQuiz(quiz)}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-bold text-xs shadow-sm transition-all cursor-pointer active:scale-95"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Start Quiz</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Past Quiz Attempts History */}
      {attempts.length > 0 && (
        <div className="space-y-4 pt-4">
          <h3 className="text-xs uppercase font-mono tracking-wider font-semibold text-[var(--color-text-secondary)] px-1 flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-[var(--color-accent)]" />
            <span>Recent Quiz Performance History</span>
          </h3>

          <div className="space-y-2">
            {attempts.slice(0, 10).map((att) => (
              <div
                key={att.id}
                className="p-4 rounded-2xl premium-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 shadow-sm ${
                      att.percentage >= 80
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                        : att.percentage >= 50
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                        : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30'
                    }`}
                  >
                    {att.percentage}%
                  </div>
                  <div>
                    <div className="font-semibold text-[var(--color-text-primary)] font-heading">
                      {att.quizTitle}
                    </div>
                    <div className="text-[11px] text-[var(--color-text-muted)] font-mono">
                      Score: {att.score} / {att.totalQuestions} • {new Date(att.completedAt).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {att.weakTopics.length > 0 ? (
                    <span className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-500/10 px-2 py-0.5 rounded-lg border border-rose-500/20 truncate max-w-[200px] font-semibold">
                      Needs Rev: {att.weakTopics[0]}
                    </span>
                  ) : (
                    <span className="text-[11px] text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20 font-semibold">
                      Perfect Score!
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
