import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Brain, Zap } from 'lucide-react';
import { PersonaSwitcher } from './PersonaSwitcher';
import { QuickPromptCards } from './QuickPromptCards';
import type { PersonalityMode } from '../../types';

interface HeroSectionProps {
  persona: PersonalityMode;
  onSelectPersona: (mode: PersonalityMode) => void;
  onSelectPrompt: (promptText: string) => void;
  isStreaming?: boolean;
}

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' as const },
  },
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  persona,
  onSelectPersona,
  onSelectPrompt,
}) => {
  const isFriendly = persona === 'Friendly';

  return (
    <motion.div
      className="relative w-full py-8 sm:py-14 flex flex-col items-center justify-center text-center overflow-hidden"
      variants={stagger}
      initial="hidden"
      animate="show"
    >
      {/* Hero Badge */}
      <motion.div
        variants={fadeUp}
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--color-surface-0)] border border-[var(--color-border)] backdrop-blur-xl text-xs font-semibold text-[var(--color-text-secondary)] mb-6 shadow-sm"
      >
        <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" />
        <span>Next-Gen AI Study Assistant</span>
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
      </motion.div>

      {/* Main Title */}
      <motion.div variants={fadeUp} className="max-w-2xl px-4">
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.035em] font-heading leading-[1.1] text-[var(--color-text-primary)]">
          Your intelligent{' '}
          <span className={isFriendly ? 'gradient-text-friendly' : 'gradient-text-academic'}>
            study companion
          </span>
        </h1>
      </motion.div>

      <motion.p
        variants={fadeUp}
        className="mt-4 text-lg sm:text-xl font-medium text-[var(--color-text-secondary)] font-heading tracking-tight"
      >
        Learn faster. Understand deeper.
      </motion.p>

      <motion.p
        variants={fadeUp}
        className="mt-3 text-xs sm:text-sm text-[var(--color-text-muted)] leading-relaxed max-w-xl mx-auto font-sans px-4"
      >
        Ask complex study questions, get step-by-step breakdowns, code snippets, and personalized explanations tailored to your learning style.
      </motion.p>

      {/* Persona Switcher */}
      <motion.div variants={fadeUp} className="mt-7 w-full px-4">
        <PersonaSwitcher currentPersona={persona} onSelectPersona={onSelectPersona} />
      </motion.div>

      {/* Feature Pills */}
      <motion.div
        variants={fadeUp}
        className="flex flex-wrap items-center justify-center gap-4 mt-5 text-xs text-[var(--color-text-muted)]"
      >
        <div className="flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-[var(--color-accent)]" />
          <span>Real-time Streaming</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Brain className="w-3.5 h-3.5 text-indigo-500" />
          <span>Dual Personality Engines</span>
        </div>
      </motion.div>

      {/* Quick Prompts */}
      <motion.div variants={fadeUp} className="w-full">
        <QuickPromptCards onSelectPrompt={onSelectPrompt} />
      </motion.div>
    </motion.div>
  );
};
