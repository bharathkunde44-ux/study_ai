import React, { useState, useEffect } from 'react';
import { Sliders, Sparkles, Brain, ArrowDownCircle, Trash2, Check, Sun, Moon } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import type { PersonalityMode, UserSettings } from '../../types';
import { getStoredSettings, saveStoredSettings, saveStoredPersona, getStoredThemeMode, saveStoredThemeMode } from '../../services/storage';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPersona?: PersonalityMode;
  onSelectPersona?: (persona: PersonalityMode) => void;
  onClearHistory?: () => void;
  themeMode?: 'light' | 'dark';
  onToggleThemeMode?: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  currentPersona = 'Friendly',
  onSelectPersona,
  onClearHistory,
  themeMode = 'light',
  onToggleThemeMode,
}) => {
  const [settings, setSettings] = useState<UserSettings>({
    defaultPersona: 'Friendly',
    autoScroll: true,
    soundEffects: true,
  });

  const [localTheme, setLocalTheme] = useState<'light' | 'dark'>(themeMode);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const stored = getStoredSettings();
      setSettings({
        ...stored,
        defaultPersona: currentPersona,
      });
      setLocalTheme(getStoredThemeMode());
    }
  }, [isOpen, currentPersona]);

  const handlePersonaChange = (mode: PersonalityMode) => {
    setSettings((prev) => ({ ...prev, defaultPersona: mode }));
    saveStoredPersona(mode);
    if (onSelectPersona) {
      onSelectPersona(mode);
    }
  };

  const handleThemeChange = (mode: 'light' | 'dark') => {
    setLocalTheme(mode);
    saveStoredThemeMode(mode);
    if (onToggleThemeMode && mode !== themeMode) {
      onToggleThemeMode();
    }
  };

  const handleToggleAutoScroll = () => {
    setSettings((prev) => {
      const updated = { ...prev, autoScroll: !prev.autoScroll };
      saveStoredSettings(updated);
      return updated;
    });
  };

  const handleToggleSound = () => {
    setSettings((prev) => {
      const updated = { ...prev, soundEffects: !prev.soundEffects };
      saveStoredSettings(updated);
      return updated;
    });
  };

  const handleSave = () => {
    saveStoredSettings(settings);
    saveStoredThemeMode(localTheme);
    setSavedNotice(true);
    setTimeout(() => {
      setSavedNotice(false);
      onClose();
    }, 800);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Preferences & Appearance">
      <div className="space-y-5 text-sm text-[var(--color-text-primary)]">
        {/* Appearance Theme Selector */}
        <div className="p-3.5 rounded-2xl bg-[var(--color-surface-2)] border border-[var(--color-border)] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-bold text-[var(--color-text-primary)] font-heading">Color Theme</span>
            <span className="text-xs text-[var(--color-text-muted)] font-mono capitalize">{localTheme} Mode</span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => handleThemeChange('light')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm ${
                localTheme === 'light'
                  ? 'bg-[var(--color-surface-0)] text-[var(--color-accent)] border border-[var(--color-border)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Sun className="w-4 h-4 text-amber-500" />
              <span>Clean Light</span>
            </button>

            <button
              type="button"
              onClick={() => handleThemeChange('dark')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm ${
                localTheme === 'dark'
                  ? 'bg-[var(--color-surface-0)] text-[var(--color-accent)] border border-[var(--color-border)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Moon className="w-4 h-4 text-indigo-400" />
              <span>Refined Dark</span>
            </button>
          </div>
        </div>

        {/* Persona Selector */}
        <div className="p-3.5 rounded-2xl bg-[var(--color-surface-2)] border border-[var(--color-border)] space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-[var(--color-accent)]" />
              <span className="font-bold text-[var(--color-text-primary)] font-heading">Default Study Mode</span>
            </div>
            <span className="text-xs text-[var(--color-text-muted)]">{settings.defaultPersona}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={() => handlePersonaChange('Friendly')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm ${
                settings.defaultPersona === 'Friendly'
                  ? 'bg-[var(--color-surface-0)] text-[var(--color-accent)] border border-[var(--color-border)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span>Friendly Engine</span>
            </button>

            <button
              type="button"
              onClick={() => handlePersonaChange('Academic')}
              className={`flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm ${
                settings.defaultPersona === 'Academic'
                  ? 'bg-[var(--color-surface-0)] text-indigo-600 dark:text-indigo-400 border border-[var(--color-border)]'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
              }`}
            >
              <Sliders className="w-3.5 h-3.5 text-indigo-500" />
              <span>Academic Engine</span>
            </button>
          </div>
        </div>

        {/* Toggles */}
        <div className="space-y-2.5">
          <h4 className="font-bold text-xs uppercase font-mono tracking-wider text-[var(--color-text-muted)]">
            Interface & Streaming
          </h4>

          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
              <div className="flex items-center gap-2.5">
                <ArrowDownCircle className="w-4 h-4 text-[var(--color-accent)]" />
                <div>
                  <div className="font-bold text-xs text-[var(--color-text-primary)]">Auto-Scroll Responses</div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">Follow AI stream automatically</div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleAutoScroll}
                className={`w-11 h-6 rounded-full transition-all duration-200 p-0.5 flex items-center cursor-pointer ${
                  settings.autoScroll ? 'bg-[var(--color-accent)] justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-md" />
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <div>
                  <div className="font-bold text-xs text-[var(--color-text-primary)]">3D Knowledge Environment</div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">Enable living background geometry</div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleToggleSound}
                className={`w-11 h-6 rounded-full transition-all duration-200 p-0.5 flex items-center cursor-pointer ${
                  settings.soundEffects ? 'bg-[var(--color-accent)] justify-end' : 'bg-slate-300 dark:bg-slate-700 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-md" />
              </button>
            </div>
          </div>
        </div>

        {/* Clear */}
        {onClearHistory && (
          <div className="pt-2 border-t border-[var(--color-border)]">
            <Button
              variant="danger"
              size="sm"
              className="w-full justify-center text-xs"
              icon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => {
                onClearHistory();
                onClose();
              }}
            >
              Clear All Saved Chat History
            </Button>
          </div>
        )}

        {/* Save */}
        <div className="pt-3 border-t border-[var(--color-border)] flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" size="sm" onClick={handleSave} icon={savedNotice ? <Check className="w-4 h-4" /> : undefined}>
            {savedNotice ? 'Saved!' : 'Save Preferences'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
