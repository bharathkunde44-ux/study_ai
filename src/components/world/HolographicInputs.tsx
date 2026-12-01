import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GraduationCap, Cpu } from 'lucide-react';
import { LoginForm } from '../auth/LoginForm';
import { SignupForm } from '../auth/SignupForm';
import { OTPForm } from '../auth/OTPForm';
import type { AuthMode } from '../../types/auth';

interface HolographicInputsProps {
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

export const HolographicInputs: React.FC<HolographicInputsProps> = ({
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
    <div className="w-full max-w-md mx-auto relative z-30 pointer-events-auto">
      {/* FLOATING SPATIAL CONTROLS (Zero Card Box, Zero Rectangular Panel Container, Borderless Spatial Inputs) */}
      <div className="relative p-4 sm:p-6 backdrop-blur-md">
        {/* Brand Holographic Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 mb-3 shadow-[0_0_20px_rgba(56,189,248,0.2)]">
            <Cpu className="w-6 h-6 animate-pulse text-cyan-400" />
          </div>

          <h2 className="text-2xl font-extrabold text-slate-100 font-heading tracking-tight drop-shadow-[0_0_12px_rgba(255,255,255,0.2)]">
            Welcome to <span className="gradient-text-friendly">StudyAI</span>
          </h2>
          <p className="text-xs text-cyan-300/80 mt-1 font-mono tracking-widest uppercase">
            Intelligent 3D Study Environment
          </p>
        </div>

        {/* Spatial Mode Selector Tabs (Floating Underline Style) */}
        <div className="flex items-center justify-between border-b border-cyan-500/20 mb-6 text-xs font-medium pb-2">
          <button
            type="button"
            onClick={() => handleSwitchMode('login')}
            className={`flex-1 py-1.5 text-center transition-all relative ${
              mode === 'login'
                ? 'text-cyan-300 font-bold drop-shadow-[0_0_8px_#38bdf8]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Sign In
            {mode === 'login' && (
              <span className="absolute bottom-[-9px] left-0 right-0 h-[2px] bg-cyan-400 shadow-[0_0_8px_#38bdf8]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('signup')}
            className={`flex-1 py-1.5 text-center transition-all relative ${
              mode === 'signup'
                ? 'text-indigo-300 font-bold drop-shadow-[0_0_8px_#818cf8]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Create Account
            {mode === 'signup' && (
              <span className="absolute bottom-[-9px] left-0 right-0 h-[2px] bg-indigo-400 shadow-[0_0_8px_#818cf8]" />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchMode('otp')}
            className={`flex-1 py-1.5 text-center transition-all relative ${
              mode === 'otp'
                ? 'text-purple-300 font-bold drop-shadow-[0_0_8px_#c084fc]'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            OTP Code
            {mode === 'otp' && (
              <span className="absolute bottom-[-9px] left-0 right-0 h-[2px] bg-purple-400 shadow-[0_0_8px_#c084fc]" />
            )}
          </button>
        </div>

        {/* Spatial Form Content (Borderless Luminous Inputs) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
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

        {/* Spatial Footer Badge */}
        <div className="mt-6 pt-4 border-t border-cyan-500/15 flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span className="flex items-center gap-1.5 text-cyan-300/80">
            <GraduationCap className="w-4 h-4 text-cyan-400" />
            AI EDUCATION CONSOLE
          </span>
          <span className="text-purple-300/80">v2.5.0</span>
        </div>
      </div>
    </div>
  );
};
