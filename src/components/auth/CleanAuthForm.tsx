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
  GraduationCap,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import type { AuthMode } from '../../types/auth';

interface CleanAuthFormProps {
  onLogin: (email: string, pass: string) => Promise<void>;
  onSignup: (name: string, email: string, pass: string) => Promise<void>;
  onSendOtp?: (email: string) => Promise<void>;
  onVerifyOtp?: (email: string, token: string) => Promise<void>;
  onGuestLogin: () => void;
  onFocusEmail: (isFocused: boolean) => void;
  onFocusPassword: (isFocused: boolean) => void;
  isLoading: boolean;
  error: string | null;
}

const formVariants = {
  enter: { opacity: 0, x: 12 },
  center: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -12 },
};

export const CleanAuthForm: React.FC<CleanAuthFormProps> = ({
  onLogin,
  onSignup,
  onSendOtp,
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
  const [showPassword, setShowPassword] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const activeLoading = isLoading || localLoading;
  const activeError = error || localError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.trim() || !password.trim()) {
      setLocalError('Please fill in all required fields.');
      return;
    }

    if (mode === 'signup' && !name.trim()) {
      setLocalError('Please enter your full name.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    setLocalLoading(true);
    try {
      if (mode === 'login') {
        await onLogin(email.trim(), password);
      } else {
        await onSignup(name.trim(), email.trim(), password);
      }
    } catch (err: any) {
      setLocalError(err?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setLocalError('Please enter your email address to reset password.');
      return;
    }
    setLocalLoading(true);
    setLocalError(null);
    try {
      if (onSendOtp) {
        await onSendOtp(email.trim());
      }
      setForgotSent(true);
    } catch (err: any) {
      setLocalError(err?.message || 'Failed to send reset link.');
    } finally {
      setLocalLoading(false);
    }
  };

  const inputClassName =
    'w-full bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-2xl pl-10 pr-4 py-3 text-sm text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-accent)] transition-all shadow-sm';

  return (
    <div className="w-full max-w-md p-6 sm:p-8 lg:p-10 select-none">
      {/* Brand Header */}
      <div className="mb-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--color-surface-2)] border border-[var(--color-border)] text-xs text-[var(--color-text-secondary)] mb-3 shadow-sm font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" />
          <span>StudyAI Intelligence</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--color-text-primary)] font-heading tracking-tight">
          {mode === 'login' ? 'Welcome back' : 'Create your account'}
        </h2>
        <p className="text-xs sm:text-sm text-[var(--color-text-secondary)] mt-1.5 leading-relaxed">
          {mode === 'login'
            ? 'Sign in to access your notes, quizzes, and chat history.'
            : 'Get started with personalized 3D AI study sessions.'}
        </p>
      </div>

      {/* Mode Switcher Tab */}
      <div className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--color-surface-2)] border border-[var(--color-border)] text-xs font-bold mb-6 shadow-sm">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setLocalError(null);
          }}
          className={`py-2 px-3 rounded-xl transition-all cursor-pointer ${
            mode === 'login'
              ? 'bg-[var(--color-surface-0)] text-[var(--color-text-primary)] shadow-sm border border-[var(--color-border)]'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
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
              ? 'bg-[var(--color-surface-0)] text-[var(--color-text-primary)] shadow-sm border border-[var(--color-border)]'
              : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Error Alert */}
      <AnimatePresence>
        {activeError && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
            <span className="flex-1 font-semibold">{activeError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Form */}
      <AnimatePresence mode="wait">
        <motion.form
          key={mode}
          onSubmit={handleSubmit}
          className="space-y-4"
          variants={formVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.2, ease: 'easeOut' }}
        >
          {/* Name (signup) */}
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-[var(--color-text-secondary)] ml-1 font-heading">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
                <input
                  type="text"
                  required
                  placeholder="Alex Scholar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => onFocusEmail(true)}
                  onBlur={() => onFocusEmail(false)}
                  className={inputClassName}
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[var(--color-text-secondary)] ml-1 font-heading">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
              <input
                type="email"
                required
                placeholder="student@university.edu"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => onFocusEmail(true)}
                onBlur={() => onFocusEmail(false)}
                className={inputClassName}
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between ml-1">
              <label className="block text-xs font-bold text-[var(--color-text-secondary)] font-heading">Password</label>
              {mode === 'login' && (
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-[11px] text-[var(--color-accent)] hover:underline cursor-pointer font-semibold"
                >
                  Forgot password?
                </button>
              )}
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--color-text-muted)]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => onFocusPassword(true)}
                onBlur={() => onFocusPassword(false)}
                className={inputClassName}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors p-1"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {forgotSent && (
            <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Password reset instructions sent to your email!</span>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={activeLoading}
            className="w-full mt-2 py-3 px-4 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]"
          >
            {activeLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>{mode === 'login' ? 'Sign In to StudyAI' : 'Create My Account'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </motion.form>
      </AnimatePresence>

      {/* Guest Mode Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[var(--color-border)]" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="px-3 bg-[var(--color-surface-0)] text-[var(--color-text-muted)] font-mono uppercase tracking-wider text-[10px]">
            Or continue without account
          </span>
        </div>
      </div>

      {/* Guest Login */}
      <button
        type="button"
        onClick={onGuestLogin}
        className="w-full py-2.5 px-4 rounded-2xl bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-[var(--color-text-primary)] border border-[var(--color-border)] font-bold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.98]"
      >
        <GraduationCap className="w-4 h-4 text-[var(--color-accent)]" />
        <span>Continue as Guest Student (Instant Demo)</span>
      </button>

      {/* Footer reassurance */}
      <div className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-[var(--color-text-muted)] font-mono">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>End-to-End Secure • Gemini 1.5 Powered</span>
      </div>
    </div>
  );
};
