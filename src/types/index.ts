export type PersonalityMode = 'Friendly' | 'Academic';

export type MessageRole = 'user' | 'assistant' | 'system';

export type MessageStatus = 'idle' | 'thinking' | 'streaming' | 'complete' | 'error';

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  persona: PersonalityMode;
  status?: MessageStatus;
  error?: string;
  feedback?: 'liked' | 'disliked' | null;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  persona: PersonalityMode;
  messages: ChatMessage[];
}

export interface QuickPrompt {
  id: string;
  title: string;
  description: string;
  category: string;
  prompt: string;
  persona?: PersonalityMode;
  iconName: string;
}

export interface UserSettings {
  defaultPersona: PersonalityMode;
  autoScroll: boolean;
  soundEffects: boolean;
  screenShareMode?: boolean;
  themeMode?: 'light' | 'dark';
}

export interface StreamChunkPayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
      role?: string;
    };
    finishReason?: string;
  }>;
  error?: {
    message?: string;
    code?: string | number;
  };
}

/* ============================================================
   STUDY DOMAIN MODELS
   ============================================================ */

export type WorkspaceTab = 'chat' | 'material' | 'summaries' | 'notes' | 'quizzes';

export interface StudyMaterial {
  id: string;
  name: string;
  size: string;
  type: 'pdf' | 'docx' | 'doc' | 'text' | 'image' | 'unsupported';
  mimeType: string;
  content: string; // Extracted text
  imageData?: string; // Base64 data for images
  previewUrl?: string;
  isScanned?: boolean;
  pageCount?: number;
  tableCount?: number;
  imageCount?: number;
  extractedLength: number;
  createdAt: number;
  // RAG indexing fields (added for Step 4)
  ragIndexed?: boolean;
  ragChunkCount?: number;
}

export interface RagDocument extends StudyMaterial {
  ragIndexed: boolean;
  ragChunkCount: number;
}

export type SummaryMode = 'Comprehensive' | 'ExamFocused' | 'QuickReview';

export interface StudySummary {
  id: string;
  materialId: string;
  materialName: string;
  title: string;
  mode: SummaryMode;
  content: string; // Markdown formatted with 9 sections
  createdAt: number;
}

export type NoteType = 'QuickNotes' | 'ExamNotes' | 'RevisionNotes';

export interface ShortNote {
  id: string;
  materialId: string;
  materialName: string;
  title: string;
  noteType: NoteType;
  content: string; // Markdown formatted with definition, bullets, formulas, terms, memory tricks, exam tips
  createdAt: number;
}

export type QuizDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Mixed';

export type QuizQuestionType = 'MCQ' | 'TF' | 'Mixed';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[]; // 4 options for MCQ (e.g. "A) ...", "B) ...") or 2 for TF ("True", "False")
  correctIndex: number; // 0-indexed
  explanation: string;
  sourceConcept: string;
}

export interface Quiz {
  id: string;
  materialId: string;
  materialName: string;
  title: string;
  difficulty: QuizDifficulty;
  questionType: QuizQuestionType;
  isExamMode: boolean;
  questions: QuizQuestion[];
  createdAt: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string;
  quizTitle: string;
  materialName: string;
  score: number;
  totalQuestions: number;
  percentage: number;
  userAnswers: Record<string, number>; // questionId -> selectedIndex
  strongTopics: string[];
  weakTopics: string[];
  completedAt: number;
}
