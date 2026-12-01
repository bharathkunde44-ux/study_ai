import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, Sparkles, ChevronDown, EyeOff, ShieldCheck } from 'lucide-react';
import type { UserProfile } from '../../types/auth';

interface UserMenuProps {
  user: UserProfile;
  onLogout: () => void;
  screenShareMode?: boolean;
}

const maskEmail = (email: string): string => {
  if (!email || !email.includes('@')) return 'scholar@study.ai';
  const [local, domain] = email.split('@');
  const maskedLocal = local.length > 2 ? `${local.slice(0, 2)}***` : '***';
  return `${maskedLocal}@${domain}`;
};

const maskName = (name?: string): string => {
  if (!name) return 'Scholar';
  return name.length > 2 ? `${name.slice(0, 2)}***` : 'Scholar';
};

export const UserMenu: React.FC<UserMenuProps> = ({
  user,
  onLogout,
  screenShareMode = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const displayName = screenShareMode
    ? maskName(user.name)
    : user.name || user.email;

  const displayEmail = screenShareMode
    ? maskEmail(user.email)
    : user.email;

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-[var(--color-surface-0)] hover:bg-[var(--color-surface-2)] border border-[var(--color-border)] text-[var(--color-text-primary)] transition-colors text-xs font-medium cursor-pointer shadow-sm"
      >
        <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-xs shrink-0 shadow-sm">
          {user.isGuest ? <Sparkles className="w-3.5 h-3.5" /> : <User className="w-3.5 h-3.5" />}
        </div>
        <span className="max-w-[100px] truncate hidden sm:inline">{displayName}</span>
        {screenShareMode && (
          <span title="Privacy Mask Active">
            <ShieldCheck className="w-3 h-3 text-emerald-500 shrink-0" />
          </span>
        )}
        <ChevronDown className="w-3.5 h-3.5 text-[var(--color-text-muted)]" />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 premium-surface rounded-2xl p-2 z-50 animate-scale-in">
          <div className="px-3 py-2 border-b border-[var(--color-border)] mb-1">
            <div className="font-semibold text-xs text-[var(--color-text-primary)] truncate flex items-center justify-between">
              <span>{displayName}</span>
              {screenShareMode && (
                <span className="px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[9px] font-mono border border-emerald-500/20">
                  MASKED
                </span>
              )}
            </div>
            <div className="text-[11px] text-[var(--color-text-muted)] truncate mt-0.5">{displayEmail}</div>
            {user.isGuest && (
              <span className="inline-block mt-1 px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] border border-amber-500/20 font-mono">
                Guest Mode
              </span>
            )}
          </div>

          <button
            onClick={() => {
              setIsOpen(false);
              onLogout();
            }}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-rose-500 hover:bg-rose-500/10 transition-colors font-medium cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
};
