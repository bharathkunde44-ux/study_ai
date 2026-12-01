import { supabase, isSupabaseConfigured } from './supabase';
import type {
  StudyMaterial,
  StudySummary,
  ShortNote,
  Quiz,
  QuizAttempt,
} from '../types';

const STUDY_STORAGE_KEYS = {
  ACTIVE_MATERIAL: 'study_ai_active_material_v1',
  MATERIALS: 'study_ai_materials_v1',
  SUMMARIES: 'study_ai_summaries_v1',
  SHORT_NOTES: 'study_ai_short_notes_v1',
  QUIZZES: 'study_ai_quizzes_v1',
  QUIZ_ATTEMPTS: 'study_ai_quiz_attempts_v1',
  PRIVACY_SCREEN_SHARE: 'study_ai_privacy_screen_share_v1',
};

/* ============================================================
   ACTIVE & SAVED STUDY MATERIALS
   ============================================================ */

export const getActiveStudyMaterial = (): StudyMaterial | null => {
  try {
    const raw = localStorage.getItem(STUDY_STORAGE_KEYS.ACTIVE_MATERIAL);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error('Failed to load active study material', err);
    return null;
  }
};

export const saveActiveStudyMaterial = (material: StudyMaterial | null): void => {
  try {
    if (material) {
      localStorage.setItem(STUDY_STORAGE_KEYS.ACTIVE_MATERIAL, JSON.stringify(material));
      saveStoredStudyMaterial(material);
    } else {
      localStorage.removeItem(STUDY_STORAGE_KEYS.ACTIVE_MATERIAL);
    }
  } catch (err) {
    console.error('Failed to save active study material', err);
  }
};

export const getStoredStudyMaterials = (): StudyMaterial[] => {
  try {
    const raw = localStorage.getItem(STUDY_STORAGE_KEYS.MATERIALS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveStoredStudyMaterial = (material: StudyMaterial): void => {
  try {
    const list = getStoredStudyMaterials();
    const index = list.findIndex((m) => m.id === material.id);
    if (index >= 0) {
      list[index] = material;
    } else {
      list.unshift(material);
    }
    // Limit local storage size by retaining top 20 materials
    if (list.length > 20) list.pop();
    localStorage.setItem(STUDY_STORAGE_KEYS.MATERIALS, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to store study material', err);
  }
};

export const deleteStoredStudyMaterial = (id: string): void => {
  try {
    const list = getStoredStudyMaterials().filter((m) => m.id !== id);
    localStorage.setItem(STUDY_STORAGE_KEYS.MATERIALS, JSON.stringify(list));
    const active = getActiveStudyMaterial();
    if (active?.id === id) {
      saveActiveStudyMaterial(null);
    }
  } catch (err) {
    console.error('Failed to delete study material', err);
  }
};

/* ============================================================
   SUMMARIES
   ============================================================ */

export const getStoredSummaries = (): StudySummary[] => {
  try {
    const raw = localStorage.getItem(STUDY_STORAGE_KEYS.SUMMARIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveStoredSummary = async (summary: StudySummary, userId?: string): Promise<void> => {
  try {
    const list = getStoredSummaries();
    const index = list.findIndex((s) => s.id === summary.id);
    if (index >= 0) {
      list[index] = summary;
    } else {
      list.unshift(summary);
    }
    localStorage.setItem(STUDY_STORAGE_KEYS.SUMMARIES, JSON.stringify(list));

    // Async sync to Supabase if configured and authenticated
    if (userId && isSupabaseConfigured()) {
      try {
        await supabase.from('study_summaries').upsert({
          id: summary.id,
          user_id: userId,
          material_id: summary.materialId,
          material_name: summary.materialName,
          title: summary.title,
          mode: summary.mode,
          content: summary.content,
          created_at: new Date(summary.createdAt).toISOString(),
        });
      } catch (dbErr) {
        console.warn('Supabase sync skipped/failed (using LocalStorage fallback):', dbErr);
      }
    }
  } catch (err) {
    console.error('Failed to save summary', err);
  }
};

export const deleteStoredSummary = async (id: string, userId?: string): Promise<void> => {
  try {
    const list = getStoredSummaries().filter((s) => s.id !== id);
    localStorage.setItem(STUDY_STORAGE_KEYS.SUMMARIES, JSON.stringify(list));

    if (userId && isSupabaseConfigured()) {
      try {
        await supabase.from('study_summaries').delete().eq('id', id).eq('user_id', userId);
      } catch (dbErr) {
        console.warn('Supabase delete skipped:', dbErr);
      }
    }
  } catch (err) {
    console.error('Failed to delete summary', err);
  }
};

/* ============================================================
   SHORT NOTES
   ============================================================ */

export const getStoredShortNotes = (): ShortNote[] => {
  try {
    const raw = localStorage.getItem(STUDY_STORAGE_KEYS.SHORT_NOTES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveStoredShortNote = async (note: ShortNote, userId?: string): Promise<void> => {
  try {
    const list = getStoredShortNotes();
    const index = list.findIndex((n) => n.id === note.id);
    if (index >= 0) {
      list[index] = note;
    } else {
      list.unshift(note);
    }
    localStorage.setItem(STUDY_STORAGE_KEYS.SHORT_NOTES, JSON.stringify(list));

    if (userId && isSupabaseConfigured()) {
      try {
        await supabase.from('study_short_notes').upsert({
          id: note.id,
          user_id: userId,
          material_id: note.materialId,
          material_name: note.materialName,
          title: note.title,
          note_type: note.noteType,
          content: note.content,
          created_at: new Date(note.createdAt).toISOString(),
        });
      } catch (dbErr) {
        console.warn('Supabase sync skipped/failed for short note:', dbErr);
      }
    }
  } catch (err) {
    console.error('Failed to save short note', err);
  }
};

export const deleteStoredShortNote = async (id: string, userId?: string): Promise<void> => {
  try {
    const list = getStoredShortNotes().filter((n) => n.id !== id);
    localStorage.setItem(STUDY_STORAGE_KEYS.SHORT_NOTES, JSON.stringify(list));

    if (userId && isSupabaseConfigured()) {
      try {
        await supabase.from('study_short_notes').delete().eq('id', id).eq('user_id', userId);
      } catch (dbErr) {
        console.warn('Supabase delete skipped:', dbErr);
      }
    }
  } catch (err) {
    console.error('Failed to delete short note', err);
  }
};

/* ============================================================
   QUIZZES & ATTEMPTS
   ============================================================ */

export const getStoredQuizzes = (): Quiz[] => {
  try {
    const raw = localStorage.getItem(STUDY_STORAGE_KEYS.QUIZZES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveStoredQuiz = async (quiz: Quiz, userId?: string): Promise<void> => {
  try {
    const list = getStoredQuizzes();
    const index = list.findIndex((q) => q.id === quiz.id);
    if (index >= 0) {
      list[index] = quiz;
    } else {
      list.unshift(quiz);
    }
    localStorage.setItem(STUDY_STORAGE_KEYS.QUIZZES, JSON.stringify(list));

    if (userId && isSupabaseConfigured()) {
      try {
        await supabase.from('study_quizzes').upsert({
          id: quiz.id,
          user_id: userId,
          material_id: quiz.materialId,
          material_name: quiz.materialName,
          title: quiz.title,
          difficulty: quiz.difficulty,
          question_type: quiz.questionType,
          is_exam_mode: quiz.isExamMode,
          questions: quiz.questions,
          created_at: new Date(quiz.createdAt).toISOString(),
        });
      } catch (dbErr) {
        console.warn('Supabase sync skipped/failed for quiz:', dbErr);
      }
    }
  } catch (err) {
    console.error('Failed to save quiz', err);
  }
};

export const deleteStoredQuiz = async (id: string, userId?: string): Promise<void> => {
  try {
    const list = getStoredQuizzes().filter((q) => q.id !== id);
    localStorage.setItem(STUDY_STORAGE_KEYS.QUIZZES, JSON.stringify(list));

    if (userId && isSupabaseConfigured()) {
      try {
        await supabase.from('study_quizzes').delete().eq('id', id).eq('user_id', userId);
      } catch (dbErr) {
        console.warn('Supabase delete skipped:', dbErr);
      }
    }
  } catch (err) {
    console.error('Failed to delete quiz', err);
  }
};

export const getStoredQuizAttempts = (): QuizAttempt[] => {
  try {
    const raw = localStorage.getItem(STUDY_STORAGE_KEYS.QUIZ_ATTEMPTS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export const saveStoredQuizAttempt = async (attempt: QuizAttempt, userId?: string): Promise<void> => {
  try {
    const list = getStoredQuizAttempts();
    list.unshift(attempt);
    localStorage.setItem(STUDY_STORAGE_KEYS.QUIZ_ATTEMPTS, JSON.stringify(list.slice(0, 50)));

    if (userId && isSupabaseConfigured()) {
      try {
        await supabase.from('study_quiz_attempts').insert({
          id: attempt.id,
          user_id: userId,
          quiz_id: attempt.quizId,
          quiz_title: attempt.quizTitle,
          material_name: attempt.materialName,
          score: attempt.score,
          total_questions: attempt.totalQuestions,
          percentage: attempt.percentage,
          user_answers: attempt.userAnswers,
          strong_topics: attempt.strongTopics,
          weak_topics: attempt.weakTopics,
          completed_at: new Date(attempt.completedAt).toISOString(),
        });
      } catch (dbErr) {
        console.warn('Supabase sync skipped/failed for quiz attempt:', dbErr);
      }
    }
  } catch (err) {
    console.error('Failed to save quiz attempt', err);
  }
};

/* ============================================================
   SCREEN SHARING PRIVACY STATE
   ============================================================ */

export const getStoredScreenShareMode = (): boolean => {
  try {
    return localStorage.getItem(STUDY_STORAGE_KEYS.PRIVACY_SCREEN_SHARE) === 'true';
  } catch {
    return false;
  }
};

export const saveStoredScreenShareMode = (enabled: boolean): void => {
  try {
    localStorage.setItem(STUDY_STORAGE_KEYS.PRIVACY_SCREEN_SHARE, enabled ? 'true' : 'false');
  } catch (err) {
    console.error('Failed to save screen share privacy state', err);
  }
};
