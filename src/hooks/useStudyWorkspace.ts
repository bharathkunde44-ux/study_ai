import { useState, useEffect, useCallback, useRef } from 'react';
import type {
  StudyMaterial,
  StudySummary,
  ShortNote,
  Quiz,
  QuizAttempt,
  WorkspaceTab,
  SummaryMode,
  NoteType,
  QuizDifficulty,
  QuizQuestionType,
} from '../types';
import {
  getActiveStudyMaterial,
  saveActiveStudyMaterial,
  getStoredSummaries,
  saveStoredSummary,
  deleteStoredSummary,
  getStoredShortNotes,
  saveStoredShortNote,
  deleteStoredShortNote,
  getStoredQuizzes,
  saveStoredQuiz,
  deleteStoredQuiz,
  getStoredQuizAttempts,
  saveStoredQuizAttempt,
  getStoredScreenShareMode,
  saveStoredScreenShareMode,
} from '../services/studyStorage';
import {
  generateStudySummaryStream,
  generateShortNotesStream,
  generateQuizFromMaterial,
} from '../services/aiService';

export const useStudyWorkspace = (userId?: string) => {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('chat');
  const [activeMaterial, setActiveMaterialState] = useState<StudyMaterial | null>(null);
  const [summaries, setSummaries] = useState<StudySummary[]>([]);
  const [shortNotes, setShortNotes] = useState<ShortNote[]>([]);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState<string>('');
  const [screenShareMode, setScreenShareModeState] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Load initial data
  useEffect(() => {
    setActiveMaterialState(getActiveStudyMaterial());
    setSummaries(getStoredSummaries());
    setShortNotes(getStoredShortNotes());
    setQuizzes(getStoredQuizzes());
    setQuizAttempts(getStoredQuizAttempts());
    setScreenShareModeState(getStoredScreenShareMode());
  }, []);

  const setActiveMaterial = useCallback((material: StudyMaterial | null) => {
    setActiveMaterialState(material);
    saveActiveStudyMaterial(material);
  }, []);

  const setScreenShareMode = useCallback((enabled: boolean) => {
    setScreenShareModeState(enabled);
    saveStoredScreenShareMode(enabled);
  }, []);

  const stopGeneration = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsGenerating(false);
    setGenerationProgress('');
  }, []);

  // Generate Summary
  const generateSummary = useCallback(
    async (
      material: StudyMaterial,
      mode: SummaryMode = 'Comprehensive'
    ): Promise<StudySummary> => {
      stopGeneration();
      setIsGenerating(true);
      setGenerationProgress('Reading document & structuring summary...');

      return new Promise<StudySummary>((resolve, reject) => {
        let accumulated = '';

        abortControllerRef.current = generateStudySummaryStream({
          material,
          mode,
          persona: 'Academic',
          onProgress: (status) => setGenerationProgress(status),
          onChunk: (chunk) => {
            accumulated += chunk;
          },
          onError: (err) => {
            setIsGenerating(false);
            setGenerationProgress('');
            reject(err);
          },
          onFinish: async (fullText) => {
            setIsGenerating(false);
            setGenerationProgress('');

            const newSummary: StudySummary = {
              id: `sum_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
              materialId: material.id,
              materialName: material.name,
              title: `${material.name.replace(/\.[^/.]+$/, '')} Summary`,
              mode,
              content: fullText || accumulated,
              createdAt: Date.now(),
            };

            await saveStoredSummary(newSummary, userId);
            setSummaries((prev) => [newSummary, ...prev]);
            setActiveTab('summaries');
            resolve(newSummary);
          },
        });
      });
    },
    [userId, stopGeneration]
  );

  // Generate Short Notes
  const generateShortNotes = useCallback(
    async (
      material: StudyMaterial,
      noteType: NoteType = 'RevisionNotes'
    ): Promise<ShortNote> => {
      stopGeneration();
      setIsGenerating(true);
      setGenerationProgress(`Synthesizing high-yield ${noteType}...`);

      return new Promise<ShortNote>((resolve, reject) => {
        let accumulated = '';

        abortControllerRef.current = generateShortNotesStream({
          material,
          noteType,
          persona: 'Friendly',
          onProgress: (status) => setGenerationProgress(status),
          onChunk: (chunk) => {
            accumulated += chunk;
          },
          onError: (err) => {
            setIsGenerating(false);
            setGenerationProgress('');
            reject(err);
          },
          onFinish: async (fullText) => {
            setIsGenerating(false);
            setGenerationProgress('');

            const newNote: ShortNote = {
              id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
              materialId: material.id,
              materialName: material.name,
              title: `${material.name.replace(/\.[^/.]+$/, '')} Notes`,
              noteType,
              content: fullText || accumulated,
              createdAt: Date.now(),
            };

            await saveStoredShortNote(newNote, userId);
            setShortNotes((prev) => [newNote, ...prev]);
            setActiveTab('notes');
            resolve(newNote);
          },
        });
      });
    },
    [userId, stopGeneration]
  );

  // Generate Quiz
  const generateQuiz = useCallback(
    async (
      material: StudyMaterial,
      count: 5 | 10 | 15 | 20 = 10,
      difficulty: QuizDifficulty = 'Medium',
      questionType: QuizQuestionType = 'MCQ',
      isExamMode: boolean = false
    ): Promise<Quiz> => {
      stopGeneration();
      setIsGenerating(true);
      setGenerationProgress(`Crafting ${count} ${difficulty} questions from ${material.name}...`);

      return new Promise<Quiz>((resolve, reject) => {
        abortControllerRef.current = generateQuizFromMaterial({
          material,
          count,
          difficulty,
          questionType,
          isExamMode,
          onProgress: (status) => setGenerationProgress(status),
          onError: (err) => {
            setIsGenerating(false);
            setGenerationProgress('');
            reject(err);
          },
          onFinish: async (quiz) => {
            setIsGenerating(false);
            setGenerationProgress('');

            await saveStoredQuiz(quiz, userId);
            setQuizzes((prev) => [quiz, ...prev]);
            setActiveQuiz(quiz);
            setActiveTab('quizzes');
            resolve(quiz);
          },
        });
      });
    },
    [userId, stopGeneration]
  );

  // Save Quiz Attempt
  const recordQuizAttempt = useCallback(
    async (attempt: QuizAttempt) => {
      await saveStoredQuizAttempt(attempt, userId);
      setQuizAttempts((prev) => [attempt, ...prev]);
    },
    [userId]
  );

  // Deletions
  const removeSummary = useCallback(
    async (id: string) => {
      await deleteStoredSummary(id, userId);
      setSummaries((prev) => prev.filter((s) => s.id !== id));
    },
    [userId]
  );

  const removeShortNote = useCallback(
    async (id: string) => {
      await deleteStoredShortNote(id, userId);
      setShortNotes((prev) => prev.filter((n) => n.id !== id));
    },
    [userId]
  );

  const removeQuiz = useCallback(
    async (id: string) => {
      await deleteStoredQuiz(id, userId);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
      if (activeQuiz?.id === id) {
        setActiveQuiz(null);
      }
    },
    [userId, activeQuiz]
  );

  return {
    activeTab,
    setActiveTab,
    activeMaterial,
    setActiveMaterial,
    summaries,
    shortNotes,
    quizzes,
    quizAttempts,
    activeQuiz,
    setActiveQuiz,
    isGenerating,
    generationProgress,
    screenShareMode,
    setScreenShareMode,
    stopGeneration,
    generateSummary,
    generateShortNotes,
    generateQuiz,
    recordQuizAttempt,
    removeSummary,
    removeShortNote,
    removeQuiz,
  };
};
