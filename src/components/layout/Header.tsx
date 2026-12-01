import React from 'react';
import {
  Sparkles,
  Plus,
  History,
  Settings,
  Brain,
  MessageSquare,
  BookOpen,
  FileText,
  Zap,
  HelpCircle,
  ShieldCheck,
  Sun,
  Moon,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { UserMenu } from '../auth/UserMenu';
import type { PersonalityMode, WorkspaceTab } from '../../types';
import type { UserProfile } from '../../types/auth';

interface HeaderProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onNewChat: () => void;
  onOpenHistory: () => void;
  onOpenSettings: () => void;
  historyCount: number;
  persona: PersonalityMode;
  onTogglePersona: () => void;
  user?: UserProfile | null;
  onLogout?: () => void;
  guestQuestionCount?: number;
  screenShareMode?: boolean;
  onToggleScreenShareMode?: () => void;
  hasActiveMaterial?: boolean;
  themeMode?: 'light' | 'dark';
  onToggleThemeMode?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onTabChange,
  onNewChat,
  onOpenHistory,
  onOpenSettings,
  historyCount,
  persona,
  onTogglePersona,
  user,
  onLogout,
  guestQuestionCount = 0,
  screenShareMode = false,
  onToggleScreenShareMode,
  hasActiveMaterial = false,
  themeMode = 'light',
  onToggleThemeMode,
}) => {
  const isFriendly = persona === 'Friendly';
  const isDark = themeMode === 'dark';

  const NAV_TABS = [
    { id: 'chat' as const, label: 'Chat', icon: <MessageSquare className="w-3.5 h-3.5" /> },
    {
      id: 'material' as const,
      label: 'Study Material',
      icon: <BookOpen className="w-3.5 h-3.5" />,
      badge: hasActiveMaterial ? '●' : undefined,
    },
    { id: 'summaries' as const, label: 'Summaries', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'notes' as const, label: 'Short Notes', icon: <Zap className="w-3.5 h-3.5" /> },
    { id: 'quizzes' as const, label: 'Quizzes', icon: <HelpCircle className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-[var(--glass-bg)] backdrop-blur-2xl border-b border-[var(--color-border)] px-3 sm:px-6 lg:px-8 py-2.5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        {/* Top Row: Brand & Main Actions */}
        <div className="flex items-center justify-between w-full md:w-auto">
          {/* Brand Logo */}
          <div
            className="flex items-center gap-2.5 cursor-pointer select-none group"
            onClick={() => onTabChange('chat')}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-accent)] shadow-sm transition-all duration-300">
              <Sparkles className="w-4 h-4" />
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base sm:text-lg tracking-[-0.025em] font-heading text-[var(--color-text-primary)]">
                  Study<span className={isFriendly ? 'gradient-text-friendly' : 'gradient-text-academic'}>AI</span>
                </span>
                <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.2 rounded bg-[var(--color-accent-soft)] text-[var(--color-accent)] border border-[var(--color-accent-border)] font-semibold">
                  PRO
                </span>
              </div>
            </div>
          </div>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-1.5 md:hidden">
            {onToggleThemeMode && (
              <button
                onClick={onToggleThemeMode}
                className="p-1.5 rounded-xl border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
                title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
              </button>
            )}

            {onToggleScreenShareMode && (
              <button
                onClick={onToggleScreenShareMode}
                className={`p-1.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                  screenShareMode
                    ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/30'
                    : 'bg-transparent text-[var(--color-text-muted)] border-[var(--color-border)]'
                }`}
                title={screenShareMode ? 'Screen Share Privacy Active' : 'Enable Screen Share Privacy'}
              >
                <ShieldCheck className="w-4 h-4" />
              </button>
            )}
            {user && onLogout && <UserMenu user={user} onLogout={onLogout} screenShareMode={screenShareMode} />}
          </div>
        </div>

        {/* Center: Smart Workspace Tabs */}
        <nav className="flex items-center gap-1 p-1 rounded-2xl bg-[var(--color-surface-2)] border border-[var(--color-border)] backdrop-blur-xl overflow-x-auto no-scrollbar mx-auto md:mx-0 shadow-sm">
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer select-none ${
                  isActive
                    ? 'bg-[var(--color-surface-0)] text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm'
                    : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-0)]/50 border border-transparent'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[var(--color-accent)] text-[9px] animate-pulse">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls (Desktop) */}
        <div className="hidden md:flex items-center gap-2 sm:gap-2.5">
          {/* Light / Dark Mode Toggle */}
          {onToggleThemeMode && (
            <button
              onClick={onToggleThemeMode}
              className="p-2 rounded-xl bg-[var(--color-surface-0)] hover:bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border)] shadow-sm transition-all duration-200 cursor-pointer"
              title={isDark ? 'Switch to Clean Light Mode' : 'Switch to Dark Mode'}
            >
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
              )}
            </button>
          )}

          {/* Screen Share Privacy Mode Toggle */}
          {onToggleScreenShareMode && (
            <button
              onClick={onToggleScreenShareMode}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-medium backdrop-blur-md transition-all duration-300 cursor-pointer shadow-sm ${
                screenShareMode
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                  : 'bg-[var(--color-surface-0)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]'
              }`}
              title={screenShareMode ? 'Screen Share Privacy Active — Click to Disable' : 'Enable Screen Share Privacy Mode'}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  screenShareMode ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                }`}
              />
              <span className="font-mono text-[11px]">
                {screenShareMode ? 'Privacy On' : 'Screen Share'}
              </span>
            </button>
          )}

          {/* Guest Counter */}
          {user?.isGuest && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-300 text-[11px] font-mono font-medium shadow-sm">
              <Sparkles className="w-3 h-3 text-amber-500" />
              <span>Guest ({guestQuestionCount}/3)</span>
            </div>
          )}

          {/* Persona Toggle */}
          <button
            onClick={onTogglePersona}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-0)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)] text-xs font-medium transition-all duration-200 cursor-pointer shadow-sm"
            title="Toggle personality engine"
          >
            <Brain className="w-3.5 h-3.5 text-[var(--color-accent)]" />
            <span className="hidden lg:inline">{persona}</span>
          </button>

          {/* New Chat */}
          <Button
            variant="glass"
            size="sm"
            icon={<Plus className="w-3.5 h-3.5" />}
            onClick={onNewChat}
            className="text-xs py-1.5 px-3 shadow-sm"
          >
            New
          </Button>

          {/* History */}
          <button
            onClick={onOpenHistory}
            className="relative p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-[var(--color-surface-0)] hover:bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border)] transition-all duration-200 flex items-center gap-1.5 text-xs font-medium cursor-pointer shadow-sm"
            title="View study history"
          >
            <History className="w-3.5 h-3.5 text-[var(--color-accent)]" />
            <span className="hidden lg:inline">History</span>
            {historyCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-[var(--color-accent)] text-white text-[10px] flex items-center justify-center font-mono font-bold">
                {historyCount}
              </span>
            )}
          </button>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            className="p-1.5 rounded-xl bg-[var(--color-surface-0)] hover:bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] border border-[var(--color-border)] transition-all duration-200 cursor-pointer shadow-sm"
            title="Settings"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          {/* User Menu */}
          {user && onLogout && (
            <UserMenu user={user} onLogout={onLogout} screenShareMode={screenShareMode} />
          )}
        </div>
      </div>
    </header>
  );
};
