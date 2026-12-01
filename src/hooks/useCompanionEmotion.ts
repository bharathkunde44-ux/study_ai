import { useState, useCallback, useRef } from 'react';
import type { RobotState } from '../types/auth';

export const useCompanionEmotion = () => {
  const [robotState, setRobotState] = useState<RobotState>('IDLE');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setFocusEmail = useCallback((isFocused: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (isFocused) {
      setRobotState('EMAIL_FOCUSED');
    } else {
      setRobotState('IDLE');
    }
  }, []);

  const setFocusPassword = useCallback((isFocused: boolean) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (isFocused) {
      setRobotState('PASSWORD_FOCUSED');
    } else {
      setRobotState('IDLE');
    }
  }, []);

  const triggerAuthenticating = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRobotState('AUTHENTICATING');
  }, []);

  const triggerError = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRobotState('AUTH_ERROR');

    timerRef.current = setTimeout(() => {
      setRobotState('IDLE');
    }, 1000);
  }, []);

  const triggerSuccess = useCallback((onComplete?: () => void) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setRobotState('AUTH_SUCCESS');

    timerRef.current = setTimeout(() => {
      if (onComplete) onComplete();
    }, 1500);
  }, []);

  return {
    robotState,
    companionState: robotState, // alias
    characterState: robotState, // alias
    setRobotState,
    setFocusEmail,
    setFocusPassword,
    triggerAuthenticating,
    triggerError,
    triggerSuccess,
  };
};

export const useRobotEmotion = useCompanionEmotion;
export const useAICoreEmotion = useCompanionEmotion;
