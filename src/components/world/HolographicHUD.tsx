import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, GraduationCap, Cpu } from 'lucide-react';
import { LoginForm } from '../auth/LoginForm';
import { SignupForm } from '../auth/SignupForm';
import { OTPForm } from '../auth/OTPForm';
import type { AuthMode } from '../../types/auth';

interface HolographicHUDProps {
  onLogin: (email: string, pass: string) => Promise<void>;
  onSignup: (name: string, email: string, pass: string) => Promise<void>;
  onSendOtp: (email: string) => Promise<void>;
  onVerifyOtp: (email: string, token: string) => Promise<void>;
  onGuestLogin: () => void;
  onFocusEmail?: (focused: boolean) => void;
  onFocusPassword: (focused: boolean) => void;
  onModeChange: (mode: AuthMode) => void;
  isLoading: boolean;
  error: string | null;
}

export const HolographicHUD: React.FC<HolographicHUDProps> = ({
  onLogin,
  onSignup,
  onSendOtp,
  onVerifyOtp,
  onGuestLogin,
  onFocusEmail,
  onFocusPassword,
  onModeChange,
  isLoading,
  error,
}) => {
  const [mode, setMode] = useState<AuthMode>('login');

  const handleSwitchMode = (newMode: AuthMode) => {
    setMode(newMode);
    onModeChange(newMode);
  };

  return (
    <div className="w-full max-w-md mx-auto relative z-30">
      {/* HOLOGRAPHIC HUD CONSOLE CONTAINER (Seamlessly integrated into 3D world, 100% stable during typing) */}
      <div className="bg-slate-950/50 border border-cyan-500/30 rounded-3xl p-6 sm:p-8 shadow-[0_0_50px_rgba(6,182,212,0.15)] backdrop-blur-2xl relative overflow-hidden">
        {/* Top Glowing Holographic Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 to-purple-500 shadow-[0_0_12px_#38bdf8]" />

        {/* Brand Holographic Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-500/20 via-indigo-500/20 to-purple-500/20 border border-cyan-400/40 text-cyan-300 mb-3 shadow-lg shadow-cyan-500/20">
            <Cpu className="w-6 h-6 animate-pulse" />
          </div>

          <h2 className="text-2xl font-extrabold text-slate-100 font-heading tracking-tight">
            Welcome to <span className="gradient-text-friendly">StudyAI</span>
          </h2>
          <p className="text-xs text-cyan-300/80 mt-1 font-mono tracking-wide">
            INTELLIGENT 3D STUDY ENVIRONMENT
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex items-center justify-between p-1 rounded-xl bg-slate-950/80 border border-cyan-500/20 mb-6 text-xs font-medium">
          <button
            type="button"
            onClick={() => handleSwitchMode('login')}
            className={`flex-1 py-2 rounded-lg text-center transition-all ${
              mode === 'login'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-md font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('signup')}
            className={`flex-1 py-2 rounded-lg text-center transition-all ${
              mode === 'signup'
                ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-400/40 shadow-md font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Account
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('otp')}
            className={`flex-1 py-2 rounded-lg text-center transition-all ${
              mode === 'otp'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-400/40 shadow-md font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            OTP Code
          </button>
        </div>

        {/* Form Tab Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, x: mode === 'signup' ? 15 : -15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: mode === 'signup' ? -15 : 15 }}
            transition={{ duration: 0.18 }}
          >
            {mode === 'login' && (
              <LoginForm
                onLogin={onLogin}
                onGuestLogin={onGuestLogin}
                onFocusEmail={onFocusEmail}
                onFocusPassword={onFocusPassword}
                onSwitchMode={handleSwitchMode}
                isLoading={isLoading}
                error={error}
              />
            )}

            {mode === 'signup' && (
              <SignupForm
                onSignup={onSignup}
                onFocusPassword={onFocusPassword}
                onSwitchMode={handleSwitchMode}
                isLoading={isLoading}
                error={error}
              />
            )}

            {mode === 'otp' && (
              <OTPForm
                onSendOtp={onSendOtp}
                onVerifyOtp={onVerifyOtp}
                onSwitchMode={handleSwitchMode}
                isLoading={isLoading}
                error={error}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer Badge */}
        <div className="mt-6 pt-4 border-t border-cyan-500/10 flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <GraduationCap className="w-3.5 h-3.5 text-cyan-400" />
            AI Education Console
          </span>
          <span className="font-mono text-cyan-400/80">v2.5.0</span>
        </div>
      </div>
    </div>
  );
};
