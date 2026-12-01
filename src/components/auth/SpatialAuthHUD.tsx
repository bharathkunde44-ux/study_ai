import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  KeyRound,
  GraduationCap,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import type { AuthMode } from '../../types/auth';

interface SpatialAuthHUDProps {
  onLogin: (email: string, pass: string) => Promise<void>;
  onSignup: (name: string, email: string, pass: string) => Promise<void>;
  onSendOtp: (email: string) => Promise<void>;
  onVerifyOtp: (email: string, token: string) => Promise<void>;
  onGuestLogin: () => void;
  onFocusEmail: (isFocused: boolean) => void;
  onFocusPassword: (isFocused: boolean) => void;
  isLoading: boolean;
  error: string | null;
}

export const SpatialAuthHUD: React.FC<SpatialAuthHUDProps> = ({
  onLogin,
  onSignup,
  onSendOtp,
  onVerifyOtp,
  onGuestLogin,
  onFocusEmail,
  onFocusPassword,
  isLoading,
  error,
}) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const activeLoading = isLoading || localLoading;
  const activeError = error || localError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalLoading(true);

    try {
      if (mode === 'login') {
        if (!email || !password) throw new Error('Please fill in both email and password.');
        await onLogin(email, password);
      } else if (mode === 'signup') {
        if (!name || !email || !password) throw new Error('Please fill in all fields.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        await onSignup(name, email, password);
      } else if (mode === 'otp') {
        if (!otpSent) {
          if (!email) throw new Error('Please enter your email to receive OTP.');
          await onSendOtp(email);
          setOtpSent(true);
        } else {
          if (!otpCode) throw new Error('Please enter the 6-digit OTP code.');
          await onVerifyOtp(email, otpCode);
        }
      } else if (mode === 'forgot') {
        if (!email) throw new Error('Please enter your email address.');
        await onSendOtp(email);
        setForgotSent(true);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Authentication failed.';
      setLocalError(msg);
    } finally {
      setLocalLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto lg:max-w-lg select-none pointer-events-auto">
      {/* SPATIAL HOLOGRAPHIC CONTAINER */}
      <div className="relative group">
        {/* Neon Ambient HUD Backdrop Glow */}
        <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-purple-500/20 rounded-3xl blur-xl opacity-70 transition duration-1000 group-hover:opacity-100" />

        {/* Spatial HUD Glass Shell */}
        <div className="relative bg-slate-950/60 border border-cyan-500/30 backdrop-blur-2xl rounded-3xl p-6 sm:p-8 shadow-2xl shadow-cyan-950/50 text-slate-100">
          
          {/* Header Title & Branding */}
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-cyan-500/15">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500/20 to-purple-500/20 border border-cyan-400/40 text-cyan-400 flex items-center justify-center shadow-lg shadow-cyan-500/10">
                <Sparkles className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-heading tracking-tight bg-gradient-to-r from-cyan-200 via-slate-100 to-purple-200 bg-clip-text text-transparent">
                  StudyAI Spatial Interface
                </h2>
                <p className="text-xs text-cyan-400/75 font-mono">NEURAL AUTHENTICATION v2.5</p>
              </div>
            </div>

            {/* Guest Login Quick Trigger Button */}
            <button
              type="button"
              onClick={onGuestLogin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-medium transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title="Continue as Guest Scholar without logging in"
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Guest Mode</span>
            </button>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1 p-1 mb-6 rounded-2xl bg-slate-900/80 border border-cyan-500/20 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setLocalError(null);
              }}
              className={`py-2 px-3 rounded-xl transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 border border-cyan-400/40 text-cyan-200 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              Sign In
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setLocalError(null);
              }}
              className={`py-2 px-3 rounded-xl transition-all cursor-pointer ${
                mode === 'signup'
                  ? 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 border border-cyan-400/40 text-cyan-200 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              Sign Up
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('otp');
                setLocalError(null);
              }}
              className={`py-2 px-3 rounded-xl transition-all cursor-pointer ${
                mode === 'otp'
                  ? 'bg-gradient-to-r from-cyan-500/30 to-indigo-500/30 border border-cyan-400/40 text-cyan-200 shadow-md'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              OTP Code
            </button>
          </div>

          {/* Error Alert Display */}
          <AnimatePresence>
            {activeError && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.95 }}
                className="mb-5 p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2.5 shadow-lg shadow-rose-950/30"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span className="flex-1">{activeError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name Input (Sign Up Mode) */}
            {mode === 'signup' && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 ml-1">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/70" />
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onFocus={() => onFocusEmail(true)}
                    onBlur={() => onFocusEmail(false)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900/90 border border-cyan-500/25 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 text-slate-100 placeholder-slate-500 text-sm outline-none transition-all"
                  />
                </div>
              </div>
            )}

            {/* Email Address Input */}
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5 ml-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/70" />
                <input
                  type="email"
                  required
                  placeholder="scholar@studyai.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => onFocusEmail(true)}
                  onBlur={() => onFocusEmail(false)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900/90 border border-cyan-500/25 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/20 text-slate-100 placeholder-slate-500 text-sm outline-none transition-all"
                />
              </div>
            </div>

            {/* Password Input (Sign In / Sign Up Modes) */}
            {(mode === 'login' || mode === 'signup') && (
              <div>
                <div className="flex items-center justify-between mb-1.5 ml-1">
                  <label className="text-xs font-medium text-slate-300">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => setMode('forgot')}
                      className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-400/70" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => onFocusPassword(true)}
                    onBlur={() => onFocusPassword(false)}
                    className="w-full pl-10 pr-11 py-2.5 rounded-2xl bg-slate-900/90 border border-cyan-500/25 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20 text-slate-100 placeholder-slate-500 text-sm outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer p-1"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {/* OTP Code Input (OTP Mode after code is sent) */}
            {mode === 'otp' && otpSent && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5 ml-1">6-Digit Verification Code</label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400/70" />
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="123456"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    onFocus={() => onFocusEmail(true)}
                    onBlur={() => onFocusEmail(false)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-900/90 border border-purple-500/30 focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 text-slate-100 tracking-widest placeholder-slate-500 text-sm outline-none transition-all font-mono"
                  />
                </div>
              </div>
            )}

            {/* Forgot Password Success Message */}
            {mode === 'forgot' && forgotSent && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>Password reset link sent! Check your inbox.</span>
              </div>
            )}

            {/* Submit Action Button */}
            <button
              type="submit"
              disabled={activeLoading}
              className="w-full mt-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-500 to-purple-600 hover:from-cyan-400 hover:via-indigo-400 hover:to-purple-500 text-slate-950 font-bold text-sm shadow-xl shadow-cyan-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {activeLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>AUTHENTICATING...</span>
                </>
              ) : (
                <>
                  <span>
                    {mode === 'login'
                      ? 'ENTER STUDY AI'
                      : mode === 'signup'
                      ? 'CREATE ACCOUNT'
                      : mode === 'otp'
                      ? otpSent
                        ? 'VERIFY OTP CODE'
                        : 'SEND OTP CODE'
                      : 'SEND RESET LINK'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Privacy Hint Footer */}
          <div className="mt-5 text-center">
            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Protected by StudyAI Privacy Shield & Supabase Auth</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
