import React, { useState } from 'react';
import { User, Mail, Lock, UserPlus, Sparkles, ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';

interface SignupFormProps {
  onSignup: (name: string, email: string, pass: string) => Promise<void>;
  onFocusPassword: (focused: boolean) => void;
  onSwitchMode: (mode: 'login') => void;
  isLoading: boolean;
  error: string | null;
}

export const SignupForm: React.FC<SignupFormProps> = ({
  onSignup,
  onFocusPassword,
  onSwitchMode,
  isLoading,
  error,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    await onSignup(name, email, password);
  };

  const displayError = localError || error;

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      {displayError && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-fade-in">
          <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{displayError}</span>
        </div>
      )}

      {/* Name Input */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-slate-300">Full Name</label>
        <div className="relative">
          <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Alex Scholar"
            className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 transition-all font-sans"
          />
        </div>
      </div>

      {/* Email Input */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-slate-300">Email Address</label>
        <div className="relative">
          <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@university.edu"
            className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 transition-all font-sans"
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-slate-300">Password</label>
        <div className="relative">
          <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => onFocusPassword(true)}
            onBlur={() => onFocusPassword(false)}
            placeholder="Min 6 characters"
            className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 transition-all font-sans"
          />
        </div>
      </div>

      {/* Confirm Password Input */}
      <div className="space-y-1">
        <label className="text-xs font-medium text-slate-300">Confirm Password</label>
        <div className="relative">
          <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            onFocus={() => onFocusPassword(true)}
            onBlur={() => onFocusPassword(false)}
            placeholder="Re-enter password"
            className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 transition-all font-sans"
          />
        </div>
      </div>

      {/* Submit Button */}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={isLoading || !email.trim() || !password || !name.trim()}
        className="w-full font-semibold shadow-indigo-500/25 mt-2"
        icon={isLoading ? <Sparkles className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
      >
        {isLoading ? 'Creating Account...' : 'Create Free Account'}
      </Button>

      {/* Back to Login */}
      <div className="pt-2 text-center text-xs">
        <button
          type="button"
          onClick={() => onSwitchMode('login')}
          className="text-slate-400 hover:text-slate-200 transition-colors flex items-center justify-center gap-1 mx-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Already have an account? Sign In</span>
        </button>
      </div>
    </form>
  );
};
