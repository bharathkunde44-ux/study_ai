import type { Conversation, PersonalityMode, UserSettings } from '../types';

const STORAGE_KEYS = {
  CONVERSATIONS: 'study_ai_conversations_v1',
  ACTIVE_ID: 'study_ai_active_id_v1',
  PERSONA: 'study_ai_persona_v1',
  SETTINGS: 'study_ai_settings_v1',
};

export const getStoredConversations = (): Conversation[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    console.error('Failed to load stored conversations', err);
    return [];
  }
};

export const saveStoredConversation = (conversation: Conversation): void => {
  try {
    const conversations = getStoredConversations();
    const index = conversations.findIndex((c) => c.id === conversation.id);
    
    if (index >= 0) {
      conversations[index] = conversation;
    } else {
      conversations.unshift(conversation); // New conversations at the top
    }
    
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
  } catch (err) {
    console.error('Failed to save conversation', err);
  }
};

export const deleteStoredConversation = (id: string): void => {
  try {
    const conversations = getStoredConversations().filter((c) => c.id !== id);
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
    
    if (getActiveStoredConversationId() === id) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
    }
  } catch (err) {
    console.error('Failed to delete conversation', err);
  }
};

export const clearAllStoredConversations = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEYS.CONVERSATIONS);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
  } catch (err) {
    console.error('Failed to clear conversations', err);
  }
};

export const getActiveStoredConversationId = (): string | null => {
  try {
    return localStorage.getItem(STORAGE_KEYS.ACTIVE_ID);
  } catch {
    return null;
  }
};

export const setActiveStoredConversationId = (id: string | null): void => {
  try {
    if (id) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ID, id);
    } else {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_ID);
    }
  } catch (err) {
    console.error('Failed to set active conversation ID', err);
  }
};

export const getStoredPersona = (): PersonalityMode => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PERSONA);
    return raw === 'Academic' ? 'Academic' : 'Friendly';
  } catch {
    return 'Friendly';
  }
};

export const saveStoredPersona = (persona: PersonalityMode): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.PERSONA, persona);
  } catch (err) {
    console.error('Failed to save persona preference', err);
  }
};

export const getStoredSettings = (): UserSettings => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (raw) return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to load settings', err);
  }
  return {
    defaultPersona: 'Friendly',
    autoScroll: true,
    soundEffects: true,
  };
};

export const saveStoredSettings = (settings: UserSettings): void => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch (err) {
    console.error('Failed to save settings', err);
  }
};

export const getStoredThemeMode = (): 'light' | 'dark' => {
  try {
    const raw = localStorage.getItem('study_ai_theme_mode_v1');
    if (raw === 'dark' || raw === 'light') return raw;
    // Default to 'light' for clean Apple aesthetic or check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
};

export const saveStoredThemeMode = (mode: 'light' | 'dark'): void => {
  try {
    localStorage.setItem('study_ai_theme_mode_v1', mode);
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (err) {
    console.error('Failed to save theme mode', err);
  }
};

