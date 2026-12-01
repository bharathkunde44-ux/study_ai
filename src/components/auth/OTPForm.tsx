import React, { useState } from 'react';
import { Mail, KeyRound, ArrowRight, ArrowLeft, Sparkles, ShieldCheck, CheckCircle } from 'lucide-react';
import { Button } from '../ui/Button';

interface OTPFormProps {
  onSendOtp: (email: string) => Promise<void>;
  onVerifyOtp: (email: string, token: string) => Promise<void>;
  onSwitchMode: (mode: 'login') => void;
  isLoading: boolean;
  error: string | null;
}

export const OTPForm: React.FC<OTPFormProps> = ({
  onSendOtp,
  onVerifyOtp,
  onSwitchMode,
  isLoading,
  error,
}) => {
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [step, setStep] = useState<'send' | 'verify'>('send');
  const [sentNotice, setSentNotice] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    await onSendOtp(email);
    setSentNotice(true);
    setStep('verify');
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token.trim()) return;
    await onVerifyOtp(email, token);
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 animate-fade-in">
          <ShieldCheck className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {sentNotice && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Verification code sent to {email}! Check your inbox.</span>
        </div>
      )}

      {step === 'send' ? (
        <form onSubmit={handleSend} className="space-y-4">
          <div className="space-y-1.5">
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

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isLoading || !email.trim()}
            className="w-full font-semibold shadow-indigo-500/25"
            icon={isLoading ? <Sparkles className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          >
            {isLoading ? 'Sending Code...' : 'Send Verification Code'}
          </Button>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">6-Digit Verification Code</label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                maxLength={6}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="123456"
                className="w-full bg-slate-900/80 border border-slate-700/60 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 font-mono tracking-widest outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isLoading || token.trim().length < 6}
            className="w-full font-semibold shadow-indigo-500/25"
            icon={isLoading ? <Sparkles className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
          >
            {isLoading ? 'Verifying Code...' : 'Verify Code & Sign In'}
          </Button>

          <button
            type="button"
            onClick={() => setStep('send')}
            className="text-xs text-slate-400 hover:text-slate-200 transition-colors w-full text-center"
          >
            Resend code or change email
          </button>
        </form>
      )}

      {/* Back to Password Login */}
      <div className="pt-2 text-center text-xs">
        <button
          type="button"
          onClick={() => onSwitchMode('login')}
          className="text-slate-400 hover:text-slate-200 transition-colors flex items-center justify-center gap-1 mx-auto"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Password Login</span>
        </button>
      </div>
    </div>
  );
};
