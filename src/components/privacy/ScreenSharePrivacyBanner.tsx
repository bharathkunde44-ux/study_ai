import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScreenSharePrivacyBannerProps {
  enabled: boolean;
  onDisable: () => void;
}

export const ScreenSharePrivacyBanner: React.FC<ScreenSharePrivacyBannerProps> = ({
  enabled,
  onDisable,
}) => {
  if (!enabled) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        className="w-full bg-[var(--color-surface-0)] border-b border-[var(--color-border)] px-4 py-1.5 text-xs text-[var(--color-text-secondary)] flex items-center justify-between z-50 sticky top-0 shadow-sm backdrop-blur-xl"
      >
        <div className="flex items-center gap-2 max-w-4xl mx-auto flex-1 justify-center sm:justify-start">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="font-semibold font-mono uppercase text-[11px] text-emerald-600 dark:text-emerald-400">
            Screen Share Privacy Active
          </span>
          <span className="hidden md:inline text-[var(--color-text-muted)] text-[11px]">
            — Personal email and account credentials are masked for safe sharing.
          </span>
        </div>

        <button
          onClick={onDisable}
          className="p-1 hover:bg-[var(--color-surface-2)] rounded-lg text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer text-[11px] flex items-center gap-1 shrink-0"
          title="Turn off Screen Share Privacy"
        >
          <span>Exit</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
};
