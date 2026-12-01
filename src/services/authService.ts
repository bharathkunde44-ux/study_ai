import { supabase, isSupabaseConfigured } from './supabase';
import type { UserProfile } from '../types/auth';

const LOCAL_USERS_KEY = 'study_ai_registered_users_v1';

interface LocalUserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
}

const getLocalUsers = (): LocalUserRecord[] => {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveLocalUser = (userRecord: LocalUserRecord) => {
  try {
    const users = getLocalUsers();
    const filtered = users.filter((u) => u.email.toLowerCase() !== userRecord.email.toLowerCase());
    filtered.push(userRecord);
    localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(filtered));
  } catch (err) {
    console.warn('Failed to save local user backup:', err);
  }
};

const findLocalUser = (email: string): LocalUserRecord | undefined => {
  const users = getLocalUsers();
  return users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
};

export const signInWithPassword = async (email: string, password: string): Promise<UserProfile> => {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Attempt Supabase Auth first
  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (!error && data.user) {
        return {
          id: data.user.id,
          email: data.user.email || cleanEmail,
          name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'Scholar',
          isGuest: false,
        };
      }
    } catch (sbErr) {
      console.warn('Supabase sign in attempt warning:', sbErr);
    }
  }

  // 2. Fallback to local user account store
  const localUser = findLocalUser(cleanEmail);
  if (localUser && localUser.passwordHash === password) {
    return {
      id: localUser.id,
      email: localUser.email,
      name: localUser.name,
      isGuest: false,
    };
  }

  throw new Error('Invalid email or password. Please verify your credentials or create a new account.');
};

export const signUpWithEmail = async (name: string, email: string, password: string): Promise<UserProfile> => {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim() || cleanEmail.split('@')[0];
  const newUserId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

  // Save to local user backup
  saveLocalUser({
    id: newUserId,
    email: cleanEmail,
    name: cleanName,
    passwordHash: password,
  });

  if (isSupabaseConfigured()) {
    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
          },
        },
      });

      if (error) {
        console.warn('Supabase sign up notice:', error.message);
      }

      if (data?.user) {
        return {
          id: data.user.id,
          email: data.user.email || cleanEmail,
          name: cleanName,
          isGuest: false,
        };
      }
    } catch (err) {
      console.warn('Supabase sign up warning:', err);
    }
  }

  return {
    id: newUserId,
    email: cleanEmail,
    name: cleanName,
    isGuest: false,
  };
};

export const sendOtpEmail = async (email: string): Promise<void> => {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase environment variables are missing or unconfigured.');
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: email.trim(),
  });

  if (error) {
    throw new Error(error.message || 'Could not send verification code.');
  }
};

export const verifyOtpCode = async (email: string, token: string): Promise<UserProfile> => {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase environment variables are missing or unconfigured.');
  }

  const { data, error } = await supabase.auth.verifyOtp({
    email: email.trim(),
    token: token.trim(),
    type: 'email',
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Invalid verification code.');
  }

  return {
    id: data.user.id,
    email: data.user.email || email,
    name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'Scholar',
    isGuest: false,
  };
};

export const signOutUser = async (): Promise<void> => {
  if (!isSupabaseConfigured()) return;
  try {
    await supabase.auth.signOut();
  } catch (err) {
    console.warn('Sign out warning:', err);
  }
};

export const createGuestUser = (): UserProfile => {
  return {
    id: `guest_${Date.now()}`,
    email: 'guest@studyai.app',
    name: 'Guest Scholar',
    isGuest: true,
  };
};
