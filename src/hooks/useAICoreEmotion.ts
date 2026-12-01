import { useState, useCallback, useRef } from 'react';
import type { AICoreState } from '../types/auth';

export const useAICoreEmotion = () => {
  const [coreState, setCoreState] = useState<AICoreState>('IDLE');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setFocusPassword = useCallback((isFocused: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (isFocused) {
      setCoreState('PASSWORD_FOCUSED');
    } else {
      setCoreState('IDLE');
    }
  }, []);

  const triggerAuthenticating = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setCoreState('AUTHENTICATING');
  }, []);

  const triggerError = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setCoreState('AUTH_ERROR');

    timerRef.current = setTimeout(() => {
      setCoreState('IDLE');
    }, 1800);
  }, []);

  const triggerSuccess = useCallback((onComplete?: () => void) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setCoreState('AUTH_SUCCESS');

    timerRef.current = setTimeout(() => {
      if (onComplete) onComplete();
    }, 1500);
  }, []);

  return {
    coreState,
    setCoreState,
    setFocusPassword,
    triggerAuthenticating,
    triggerError,
    triggerSuccess,
  };
};
