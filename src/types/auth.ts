export type RobotState =
  | 'IDLE'
  | 'EMAIL_FOCUSED'
  | 'PASSWORD_FOCUSED'
  | 'AUTHENTICATING'
  | 'AUTH_ERROR'
  | 'AUTH_SUCCESS';

// Compatibility aliases
export type CompanionState = RobotState;
export type CharacterState = RobotState;
export type AICoreState = RobotState;

export type AuthMode = 'login' | 'signup' | 'otp' | 'forgot';

export interface UserProfile {
  id: string;
  email: string;
  name?: string;
  isGuest?: boolean;
}

export interface RobotPersonality {
  id: string;
  name: string;
  role: string;
  primaryColor: string;
  eyeColor: string;
  glowColor: string;
  scale: number;
  position: [number, number, number];
  headShape: 'rounded' | 'box' | 'oval';
  hasAntenna?: boolean;
  hasEars?: boolean;
}
