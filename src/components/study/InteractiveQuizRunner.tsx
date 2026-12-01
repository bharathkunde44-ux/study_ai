import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  HelpCircle,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  Sparkles,
  MessageSquare,
  Award,
  AlertTriangle,
  BookOpen,
} from 'lucide-react';
import type { Quiz, QuizAttempt } from '../../types';

interface InteractiveQuizRunnerProps {
  quiz: Quiz;
  onComplete: (attempt: QuizAttempt) => void;
  onAskStudyAIAboutMistakes: (promptText: string) => void;
  onBackToQuizzes: () => void;
}

export const InteractiveQuizRunner: React.FC<InteractiveQuizRunnerProps> = ({
  quiz,
  onComplete,
  onAskStudyAIAboutMistakes,
  onBackToQuizzes,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(quiz.isExamMode ? quiz.questions.length * 60 : 0);

  const currentQuestion = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;
  const answeredCount = Object.keys(selectedAnswers).length;

  // Countdown timer for exam mode
  useEffect(() => {
    if (!quiz.isExamMode || isSubmitted) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [quiz.isExamMode, isSubmitted]);

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optionIndex,
    }));
  };

  const calculateResults = (): QuizAttempt => {
    let score = 0;
    const strongTopicsMap: Record<string, number> = {};
    const weakTopicsMap: Record<string, number> = {};

    quiz.questions.forEach((q) => {
      const userAnswer = selectedAnswers[q.id];
      const concept = q.sourceConcept || 'General Concept';
      if (userAnswer === q.correctIndex) {
        score++;
        strongTopicsMap[concept] = (strongTopicsMap[concept] || 0) + 1;
      } else {
        weakTopicsMap[concept] = (weakTopicsMap[concept] || 0) + 1;
      }
    });

    const percentage = Math.round((score / totalQuestions) * 100);

    return {
      id: `att_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      quizId: quiz.id,
      quizTitle: quiz.title,
      materialName: quiz.materialName,
      score,
      totalQuestions,
      percentage,
      userAnswers: selectedAnswers,
      strongTopics: Object.keys(strongTopicsMap),
      weakTopics: Object.keys(weakTopicsMap),
      completedAt: Date.now(),
    };
  };

  const handleSubmit = () => {
    setIsSubmitted(true);
    const attempt = calculateResults();
    onComplete(attempt);
  };

  const handleAskAboutMistakes = () => {
    const incorrectList = quiz.questions
      .filter((q) => selectedAnswers[q.id] !== q.correctIndex)
      .map(
        (q, i) =>
          `Mistake ${i + 1}:\nQuestion: "${q.question}"\nMy Answer: "${
            selectedAnswers[q.id] !== undefined ? q.options[selectedAnswers[q.id]] : 'Unanswered'
          }"\nCorrect Answer: "${q.options[q.correctIndex]}"\nConcept: ${q.sourceConcept}\n`
      )
      .join('\n');

    const promptText = `I just took a quiz on "${quiz.materialName}" and made the following mistakes:\n\n${incorrectList}\n\nPlease help me understand why my answers were incorrect, break down the core concepts step-by-step, and give me a clear memory trick so I don't repeat these mistakes on my exam!`;

    onAskStudyAIAboutMistakes(promptText);
  };

  const results = isSubmitted ? calculateResults() : null;

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-6 pb-28 select-none">
      {/* Quiz Runner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl premium-surface shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToQuizzes}
            className="p-2 rounded-xl bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
            title="Back to Quizzes Hub"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-[10px] font-mono border border-[var(--color-accent-border)] uppercase font-semibold">
                {quiz.difficulty} • {quiz.questionType}
              </span>
              {quiz.isExamMode && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-300 text-[10px] font-mono border border-amber-500/20 flex items-center gap-1 font-semibold">
                  <Clock className="w-3 h-3" />
                  <span>Exam Mode</span>
                </span>
              )}
            </div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-text-primary)] font-heading mt-0.5">
              {quiz.title}
            </h2>
          </div>
        </div>

        {/* Right Info: Progress & Timer */}
        <div className="flex items-center gap-4">
          {quiz.isExamMode && !isSubmitted && (
            <div
              className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold border flex items-center gap-1.5 ${
                timeLeft < 60
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-500 animate-pulse'
                  : 'bg-[var(--color-surface-2)] border-[var(--color-border)] text-amber-600 dark:text-amber-300'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTimer(timeLeft)}</span>
            </div>
          )}

          <div className="text-right">
            <div className="text-xs text-[var(--color-text-secondary)] font-mono">
              {isSubmitted ? 'Completed' : `Question ${currentIndex + 1} of ${totalQuestions}`}
            </div>
            <div className="text-[10px] text-[var(--color-text-muted)] font-mono">
              {answeredCount}/{totalQuestions} Answered
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-[var(--color-surface-2)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[var(--color-accent)] transition-all duration-300 rounded-full"
          style={{ width: `${((currentIndex + 1) / totalQuestions) * 100}%` }}
        />
      </div>

      {/* ============================================================
          RESULTS VIEW (If Submitted)
         ============================================================ */}
      {isSubmitted && results ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* Score Card */}
          <div className="p-6 sm:p-8 rounded-3xl premium-surface text-center space-y-4 shadow-sm relative overflow-hidden">
            <div className="w-14 h-14 rounded-2xl bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] text-[var(--color-accent)] flex items-center justify-center mx-auto shadow-sm">
              <Award className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-text-primary)] font-heading">
                {results.percentage >= 80
                  ? 'Outstanding Performance!'
                  : results.percentage >= 50
                  ? 'Good Effort — Ready for Revision'
                  : 'Needs Review & Practice'}
              </h3>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                Completed for <span className="text-[var(--color-text-primary)] font-medium">{quiz.materialName}</span>
              </p>
            </div>

            <div className="flex items-center justify-center gap-4 pt-2">
              <div className="p-4 rounded-2xl bg-[var(--color-surface-1)] border border-[var(--color-border)] min-w-[120px] shadow-sm">
                <div className="text-3xl font-extrabold text-[var(--color-accent)] font-heading">
                  {results.score} / {results.totalQuestions}
                </div>
                <div className="text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] font-mono mt-0.5 font-semibold">
                  Score
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[var(--color-surface-1)] border border-[var(--color-border)] min-w-[120px] shadow-sm">
                <div className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400 font-heading">
                  {results.percentage}%
                </div>
                <div className="text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] font-mono mt-0.5 font-semibold">
                  Accuracy
                </div>
              </div>
            </div>

            {/* Topic Performance: Strong vs Weak */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 text-left max-w-xl mx-auto">
              {results.strongTopics.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300 mb-1 font-heading">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Strong Areas</span>
                  </div>
                  <ul className="text-[11px] text-emerald-800 dark:text-emerald-200/90 space-y-0.5 list-disc list-inside">
                    {results.strongTopics.slice(0, 4).map((topic, i) => (
                      <li key={i} className="truncate">{topic}</li>
                    ))}
                  </ul>
                </div>
              )}

              {results.weakTopics.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-rose-700 dark:text-rose-300 mb-1 font-heading">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Needs Revision</span>
                  </div>
                  <ul className="text-[11px] text-rose-800 dark:text-rose-200/90 space-y-0.5 list-disc list-inside">
                    {results.weakTopics.slice(0, 4).map((topic, i) => (
                      <li key={i} className="truncate">{topic}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              {results.weakTopics.length > 0 && (
                <button
                  onClick={handleAskAboutMistakes}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-bold text-xs shadow-md transition-all cursor-pointer active:scale-95"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Ask StudyAI About Your Mistakes</span>
                </button>
              )}

              <button
                onClick={() => {
                  setSelectedAnswers({});
                  setIsSubmitted(false);
                  setCurrentIndex(0);
                  setTimeLeft(quiz.isExamMode ? quiz.questions.length * 60 : 0);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] font-medium text-xs border border-[var(--color-border)] transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retake Quiz</span>
              </button>

              <button
                onClick={onBackToQuizzes}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] font-medium text-xs border border-[var(--color-border)] transition-all cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Back to Hub</span>
              </button>
            </div>
          </div>

          {/* Review Mistakes Section */}
          <div className="space-y-4 pt-4">
            <h3 className="text-xs uppercase font-mono tracking-wider font-semibold text-[var(--color-text-secondary)] px-1">
              Detailed Question Review ({totalQuestions} Questions)
            </h3>

            <div className="space-y-3">
              {quiz.questions.map((q, i) => {
                const userAnswer = selectedAnswers[q.id];
                const isCorrect = userAnswer === q.correctIndex;

                return (
                  <div
                    key={q.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isCorrect
                        ? 'bg-emerald-500/5 border-emerald-500/20'
                        : 'bg-rose-500/5 border-rose-500/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-[var(--color-text-muted)] font-mono">
                          Q{i + 1}.
                        </span>
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] border border-[var(--color-border)]">
                          {q.sourceConcept}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold">
                        {isCorrect ? (
                          <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 className="w-4 h-4" /> Correct
                          </span>
                        ) : (
                          <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                            <XCircle className="w-4 h-4" /> Incorrect
                          </span>
                        )}
                      </div>
                    </div>

                    <h4 className="text-sm font-semibold text-[var(--color-text-primary)] mb-3 font-heading">
                      {q.question}
                    </h4>

                    {/* Options Breakdown */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                      {q.options.map((opt, optIdx) => {
                        const isChosen = userAnswer === optIdx;
                        const isCorrectOption = optIdx === q.correctIndex;

                        return (
                          <div
                            key={optIdx}
                            className={`p-3 rounded-xl text-xs font-medium border flex items-center justify-between ${
                              isCorrectOption
                                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
                                : isChosen
                                ? 'bg-rose-500/15 border-rose-500/30 text-rose-800 dark:text-rose-200 line-through opacity-80'
                                : 'bg-[var(--color-surface-1)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                            }`}
                          >
                            <span>{opt}</span>
                            {isCorrectOption && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />}
                            {isChosen && !isCorrectOption && <XCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation */}
                    <div className="p-3 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      <span className="font-bold text-[var(--color-accent)] block mb-0.5">Explanation:</span>
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      ) : (
        /* ============================================================
            ACTIVE QUESTION RUNNER
           ============================================================ */
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -16 }}
          transition={{ duration: 0.25 }}
          className="premium-surface rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm"
        >
          {/* Question Meta */}
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-mono font-bold border border-[var(--color-accent-border)]">
                Question {currentIndex + 1} / {totalQuestions}
              </span>
              <span className="text-xs text-[var(--color-text-secondary)] font-mono truncate max-w-[200px] sm:max-w-sm">
                Topic: {currentQuestion.sourceConcept}
              </span>
            </div>
          </div>

          {/* Question Text */}
          <div className="py-2">
            <h3 className="text-base sm:text-xl font-bold text-[var(--color-text-primary)] font-heading leading-relaxed">
              {currentQuestion.question}
            </h3>
          </div>

          {/* Options Grid */}
          <div className="space-y-2.5 pt-2">
            {currentQuestion.options.map((optionText, optIdx) => {
              const isSelected = selectedAnswers[currentQuestion.id] === optIdx;

              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleSelectOption(optIdx)}
                  className={`w-full p-4 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-all duration-200 flex items-center justify-between group cursor-pointer active:scale-[0.99] ${
                    isSelected
                      ? 'bg-[var(--color-accent-soft)] border-[var(--color-accent)] text-[var(--color-text-primary)] shadow-sm'
                      : 'bg-[var(--color-surface-1)] hover:bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
                  }`}
                >
                  <div className="flex items-center gap-3 pr-2">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold font-mono transition-colors shrink-0 ${
                        isSelected
                          ? 'bg-[var(--color-accent)] text-white shadow-sm'
                          : 'bg-[var(--color-surface-2)] text-[var(--color-text-muted)] border border-[var(--color-border)] group-hover:bg-[var(--color-surface-3)]'
                      }`}
                    >
                      {String.fromCharCode(65 + optIdx)}
                    </div>
                    <span className="leading-relaxed">{optionText}</span>
                  </div>

                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'border-[var(--color-accent)] bg-[var(--color-accent)]'
                        : 'border-[var(--color-border)]'
                    }`}
                  >
                    {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Navigation */}
          <div className="flex items-center justify-between pt-4 border-t border-[var(--color-border)]">
            <button
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-[var(--color-text-secondary)] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            {currentIndex < totalQuestions - 1 ? (
              <button
                onClick={() => setCurrentIndex((prev) => Math.min(totalQuestions - 1, prev + 1))}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-bold text-xs shadow-sm transition-all cursor-pointer active:scale-95"
              >
                <span>Next Question</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 px-6 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-sm transition-all cursor-pointer active:scale-95"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit Quiz</span>
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};
