import React from 'react';
import { useCursorTracking } from '../../hooks/useCursorTracking';
import { useCompanionEmotion } from '../../hooks/useCompanionEmotion';
import { StudyAIRobot } from '../robot/StudyAIRobot';
import { CleanAuthForm } from './CleanAuthForm';
import type { UserProfile } from '../../types/auth';

interface AuthPageProps {
  onLogin: (email: string, pass: string) => Promise<UserProfile>;
  onSignup: (name: string, email: string, pass: string) => Promise<UserProfile>;
  onSendOtp: (email: string) => Promise<void>;
  onVerifyOtp: (email: string, token: string) => Promise<UserProfile>;
  onGuestLogin: () => UserProfile;
  isLoading: boolean;
  error: string | null;
}

export const AuthPage: React.FC<AuthPageProps> = ({
  onLogin,
  onSignup,
  onSendOtp,
  onVerifyOtp,
  onGuestLogin,
  isLoading,
  error,
}) => {
  const cursor = useCursorTracking();
  const {
    robotState,
    setFocusEmail,
    setFocusPassword,
    triggerAuthenticating,
    triggerError,
    triggerSuccess,
  } = useCompanionEmotion();

  const handleLoginSubmit = async (email: string, pass: string) => {
    triggerAuthenticating();
    try {
      await onLogin(email, pass);
      triggerSuccess();
    } catch (err) {
      triggerError();
      throw err;
    }
  };

  const handleSignupSubmit = async (name: string, email: string, pass: string) => {
    triggerAuthenticating();
    try {
      await onSignup(name, email, pass);
      triggerSuccess();
    } catch (err) {
      triggerError();
      throw err;
    }
  };

  const handleSendOtp = async (email: string) => {
    triggerAuthenticating();
    try {
      await onSendOtp(email);
      setFocusEmail(false);
    } catch (err) {
      triggerError();
      throw err;
    }
  };

  const handleVerifyOtpSubmit = async (email: string, token: string) => {
    triggerAuthenticating();
    try {
      await onVerifyOtp(email, token);
      triggerSuccess();
    } catch (err) {
      triggerError();
      throw err;
    }
  };

  const handleGuestSubmit = () => {
    triggerSuccess();
    onGuestLogin();
  };

  return (
    <div className="relative min-h-screen w-full bg-[var(--color-base)] text-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-10 select-none overflow-hidden">
      {/* Deep ambient background layers with parallax feel */}
      <div
        className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] rounded-full pointer-events-none animate-breathe"
        style={{
          background: 'radial-gradient(ellipse, rgba(99, 102, 241, 0.08) 0%, rgba(139, 92, 246, 0.04) 40%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
      <div
        className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full pointer-events-none animate-breathe"
        style={{
          background: 'radial-gradient(ellipse, rgba(56, 189, 248, 0.06) 0%, transparent 60%)',
          filter: 'blur(100px)',
          animationDelay: '2s',
        }}
      />

      {/* Subtle grid overlay for spatial depth */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.015]"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Unified centered composition */}
      <div className="relative z-10 w-full max-w-5xl lg:max-w-6xl rounded-[32px] premium-surface overflow-hidden grid grid-cols-1 lg:grid-cols-12 my-auto animate-scale-in">

        {/* LEFT: Robot character area */}
        <div className="lg:col-span-6 relative p-6 sm:p-8 lg:p-10 flex flex-col items-center justify-center min-h-[400px] lg:min-h-[580px] border-b lg:border-b-0 lg:border-r border-white/[0.04]">
          {/* Subtle ambient glow behind the robot */}
          <div
            className="absolute w-72 h-72 rounded-full pointer-events-none animate-breathe"
            style={{
              background: 'radial-gradient(ellipse, rgba(139, 92, 246, 0.1) 0%, transparent 70%)',
              filter: 'blur(60px)',
            }}
          />

          {/* Decorative geometry — subtle, dark-themed */}
          <div className="absolute top-8 left-8 w-20 h-20 rounded-full border border-indigo-500/10 pointer-events-none" />
          <div className="absolute bottom-10 right-10 w-32 h-32 rounded-full border border-purple-500/10 pointer-events-none" />
          <div className="absolute top-1/3 right-12 w-2 h-2 rounded-full bg-indigo-400/20 pointer-events-none" />
          <div className="absolute bottom-1/3 left-12 w-3 h-3 rounded-full bg-purple-400/20 pointer-events-none" />

          {/* Robot */}
          <StudyAIRobot cursor={cursor} robotState={robotState} />
        </div>

        {/* RIGHT: Auth form */}
        <div className="lg:col-span-6 flex items-center justify-center">
          <CleanAuthForm
            onLogin={handleLoginSubmit}
            onSignup={handleSignupSubmit}
            onSendOtp={handleSendOtp}
            onVerifyOtp={handleVerifyOtpSubmit}
            onGuestLogin={handleGuestSubmit}
            onFocusEmail={setFocusEmail}
            onFocusPassword={setFocusPassword}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </div>
    </div>
  );
};
