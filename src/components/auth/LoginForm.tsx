import React, { useState } from 'react';
import { Mail, Lock, LogIn, Sparkles, ArrowRight, ShieldCheck, Eye, EyeOff } from 'lucide-react';
import { Button } from '../ui/Button';

interface LoginFormProps {
  onLogin: (email: string, pass: string) => Promise<void>;
  onGuestLogin: () => void;
  onFocusEmail?: (focused: boolean) => void;
  onFocusPassword: (focused: boolean) => void;
  onSwitchMode: (mode: 'signup' | 'otp') => void;
  isLoading: boolean;
  error: string | null;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onLogin,
  onGuestLogin,
  onFocusEmail,
  onFocusPassword,
  onSwitchMode,
  isLoading,
  error,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) return;
    try {
      await onLogin(email, password);
    } catch (err) {
      setShowPassword(false);
      throw err;
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-fade-in">
          <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Email Input */}
      <div className="space-y-1.5">
        <label className="text-xs font-medium text-slate-300">Email Address</label>
        <div className="relative">
          <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => onFocusEmail && onFocusEmail(true)}
            onBlur={() => onFocusEmail && onFocusEmail(false)}
            placeholder="student@university.edu"
            className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 transition-all font-sans"
          />
        </div>
      </div>

      {/* Password Input */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-slate-300">Password</label>
          <button
            type="button"
            onClick={() => onSwitchMode('otp')}
            className="text-[11px] text-cyan-400 hover:text-cyan-300 hover:underline transition-colors"
          >
            Forgot password?
          </button>
        </div>
        <div className="relative">
          <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={() => onFocusPassword(true)}
            onBlur={() => onFocusPassword(false)}
            placeholder="••••••••••••"
            className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl pl-10 pr-10 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 transition-all font-sans"
          />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setShowPassword(!showPassword);
              onFocusPassword(true);
            }}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors p-1"
            title={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Login Button */}
      <Button
        type="submit"
        variant="primary"
        size="lg"
        disabled={isLoading || !email.trim() || !password}
        className="w-full font-semibold shadow-indigo-500/25 mt-2"
        icon={isLoading ? <Sparkles className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
      >
        {isLoading ? 'Signing In...' : 'Sign In to StudyAI'}
      </Button>

      {/* Divider */}
      <div className="relative my-4">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-800" />
        </div>
        <div className="relative flex justify-center text-[10px] uppercase font-mono tracking-wider">
          <span className="bg-slate-900 px-2 text-slate-500">Or Explore Instantly</span>
        </div>
      </div>

      {/* Guest Login */}
      <Button
        type="button"
        variant="glass"
        size="md"
        onClick={onGuestLogin}
        className="w-full text-xs text-slate-300 hover:text-white"
        icon={<Sparkles className="w-3.5 h-3.5 text-cyan-400" />}
      >
        Continue as Guest Scholar
      </Button>

      {/* Switch to Signup */}
      <div className="pt-2 text-center text-xs text-slate-400">
        <button
          type="button"
          onClick={() => onSwitchMode('signup')}
          className="text-indigo-400 hover:text-indigo-300 font-medium flex items-center justify-center gap-1 transition-colors mx-auto"
        >
          <span>Create Free Account</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      </div>
    </form>
  );
};
