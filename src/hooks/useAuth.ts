import { useState, useEffect, useCallback } from 'react';
import type { UserProfile } from '../types/auth';
import {
  signInWithPassword,
  signUpWithEmail,
  sendOtpEmail,
  verifyOtpCode,
  signOutUser,
  createGuestUser,
} from '../services/authService';
import { supabase, isSupabaseConfigured } from '../services/supabase';

const GUEST_STORAGE_KEY = 'study_ai_guest_user_v1';
const USER_SESSION_KEY = 'study_ai_user_session_v1';

export const useAuth = () => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Check stored session on mount
  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);
      try {
        // 1. Check registered user session
        const storedUser = localStorage.getItem(USER_SESSION_KEY);
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
            setIsLoading(false);
            return;
          } catch {
            localStorage.removeItem(USER_SESSION_KEY);
          }
        }

        // 2. Check local guest session
        const storedGuest = localStorage.getItem(GUEST_STORAGE_KEY);
        if (storedGuest) {
          try {
            setUser(JSON.parse(storedGuest));
            setIsLoading(false);
            return;
          } catch {
            localStorage.removeItem(GUEST_STORAGE_KEY);
          }
        }

        // 3. Check Supabase session if configured
        if (isSupabaseConfigured()) {
          try {
            const { data } = await supabase.auth.getSession();
            if (data?.session?.user) {
              const sbUser = data.session.user;
              const profile: UserProfile = {
                id: sbUser.id,
                email: sbUser.email || '',
                name: sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0] || 'Scholar',
                isGuest: false,
              };
              setUser(profile);
              localStorage.setItem(USER_SESSION_KEY, JSON.stringify(profile));
            }
          } catch (sbErr) {
            console.warn('Supabase session check skipped:', sbErr);
          }
        }
      } catch (err) {
        console.warn('Auth init check error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // Listen to Supabase Auth state changes without wiping local session
    if (isSupabaseConfigured()) {
      try {
        const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
          if (session?.user) {
            const sbUser = session.user;
            const profile: UserProfile = {
              id: sbUser.id,
              email: sbUser.email || '',
              name: sbUser.user_metadata?.full_name || sbUser.email?.split('@')[0] || 'Scholar',
              isGuest: false,
            };
            setUser(profile);
            localStorage.setItem(USER_SESSION_KEY, JSON.stringify(profile));
            localStorage.removeItem(GUEST_STORAGE_KEY);
          } else {
            // Keep local user or guest session if active
            const activeUser = localStorage.getItem(USER_SESSION_KEY);
            const activeGuest = localStorage.getItem(GUEST_STORAGE_KEY);
            if (!activeUser && !activeGuest) {
              setUser(null);
            }
          }
        });

        return () => {
          authListener?.subscription?.unsubscribe();
        };
      } catch (listenerErr) {
        console.warn('Supabase auth listener registration notice:', listenerErr);
      }
    }
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<UserProfile> => {
    setAuthError(null);
    try {
      const profile = await signInWithPassword(email, password);
      localStorage.removeItem(GUEST_STORAGE_KEY);
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(profile));
      setUser(profile);
      return profile;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Incorrect password. Try again.';
      setAuthError(msg);
      throw err;
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string): Promise<UserProfile> => {
    setAuthError(null);
    try {
      const profile = await signUpWithEmail(name, email, password);
      localStorage.removeItem(GUEST_STORAGE_KEY);
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(profile));
      setUser(profile);
      return profile;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not create account.';
      setAuthError(msg);
      throw err;
    }
  }, []);

  const sendOtp = useCallback(async (email: string): Promise<void> => {
    setAuthError(null);
    try {
      await sendOtpEmail(email);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Could not send OTP.';
      setAuthError(msg);
      throw err;
    }
  }, []);

  const verifyOtp = useCallback(async (email: string, token: string): Promise<UserProfile> => {
    setAuthError(null);
    try {
      const profile = await verifyOtpCode(email, token);
      localStorage.removeItem(GUEST_STORAGE_KEY);
      localStorage.setItem(USER_SESSION_KEY, JSON.stringify(profile));
      setUser(profile);
      return profile;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Invalid code.';
      setAuthError(msg);
      throw err;
    }
  }, []);

  const loginAsGuest = useCallback((): UserProfile => {
    const guest = createGuestUser();
    localStorage.removeItem(USER_SESSION_KEY);
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(guest));
    setUser(guest);
    setAuthError(null);
    return guest;
  }, []);

  const logout = useCallback(async () => {
    localStorage.removeItem(USER_SESSION_KEY);
    localStorage.removeItem(GUEST_STORAGE_KEY);
    await signOutUser();
    setUser(null);
    setAuthError(null);
  }, []);

  return {
    user,
    isAuthenticated: Boolean(user),
    isLoading,
    authError,
    setAuthError,
    login,
    signup,
    sendOtp,
    verifyOtp,
    loginAsGuest,
    logout,
  };
};
