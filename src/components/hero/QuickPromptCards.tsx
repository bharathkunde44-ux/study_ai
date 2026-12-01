import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Code2, Database, Lightbulb, HelpCircle, ArrowRight } from 'lucide-react';
import type { QuickPrompt } from '../../types';

interface QuickPromptCardsProps {
  onSelectPrompt: (promptText: string) => void;
}

const PROMPTS: QuickPrompt[] = [
  {
    id: '1',
    title: 'Explain Neural Networks',
    description: 'Understand deep learning & layers intuitively',
    category: 'AI & ML',
    prompt: 'Explain neural networks, how weights work, and how backpropagation trains them.',
    iconName: 'Cpu',
  },
  {
    id: '2',
    title: 'Teach Me Python',
    description: 'Master core concepts & data structures',
    category: 'Programming',
    prompt: 'Teach me Python programming fundamentals with clear code examples.',
    iconName: 'Code2',
  },
  {
    id: '3',
    title: 'DBMS Normalization',
    description: 'Learn 1NF, 2NF, 3NF & BCNF easily',
    category: 'Databases',
    prompt: 'Help me understand DBMS normalization (1NF, 2NF, 3NF, BCNF) with a real-world example table.',
    iconName: 'Database',
  },
  {
    id: '4',
    title: 'Explain Like I\'m a Beginner',
    description: 'Break complex topics into simple terms',
    category: 'Learning',
    prompt: 'Explain quantum computing like I am a beginner with simple everyday analogies.',
    iconName: 'Lightbulb',
  },
  {
    id: '5',
    title: 'Interview Preparation',
    description: 'Get practice questions & detailed answers',
    category: 'Career',
    prompt: 'Give me top technical interview questions for Software Engineering with model answers.',
    iconName: 'HelpCircle',
  },
];

const cardVariant = {
  hidden: { opacity: 0, y: 14, scale: 0.98 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      delay: i * 0.05,
      duration: 0.35,
      ease: 'easeOut' as const,
    },
  }),
};

export const QuickPromptCards: React.FC<QuickPromptCardsProps> = ({ onSelectPrompt }) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Cpu':
        return <Cpu className="w-4 h-4 text-blue-500" />;
      case 'Code2':
        return <Code2 className="w-4 h-4 text-indigo-500" />;
      case 'Database':
        return <Database className="w-4 h-4 text-purple-500" />;
      case 'Lightbulb':
        return <Lightbulb className="w-4 h-4 text-amber-500" />;
      case 'HelpCircle':
        return <HelpCircle className="w-4 h-4 text-emerald-500" />;
      default:
        return <Lightbulb className="w-4 h-4 text-blue-500" />;
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 px-4">
      <div className="flex items-center justify-between mb-3 px-1">
        <span className="text-xs uppercase tracking-wider font-semibold text-[var(--color-text-muted)] font-mono">
          Suggested Topics
        </span>
        <span className="text-xs text-[var(--color-text-muted)]">Click to ask</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {PROMPTS.map((item, i) => (
          <motion.button
            key={item.id}
            custom={i}
            variants={cardVariant}
            initial="hidden"
            animate="show"
            onClick={() => onSelectPrompt(item.prompt)}
            className="premium-surface text-left p-4 rounded-2xl group flex flex-col justify-between h-full cursor-pointer shadow-sm hover:border-[var(--color-accent-border)] transition-all duration-200"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
          >
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <div className="p-2 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)]">
                  {getIcon(item.iconName)}
                </div>
                <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full bg-[var(--color-surface-2)] text-[var(--color-text-muted)] border border-[var(--color-border)] font-semibold">
                  {item.category}
                </span>
              </div>
              <h4 className="text-sm font-bold text-[var(--color-text-primary)] group-hover:text-[var(--color-accent)] transition-colors duration-200 font-heading">
                {item.title}
              </h4>
              <p className="text-xs text-[var(--color-text-secondary)] mt-1 line-clamp-2 leading-relaxed">
                {item.description}
              </p>
            </div>

            <div className="flex items-center gap-1 text-xs text-[var(--color-accent)] font-semibold mt-3 pt-2 border-t border-[var(--color-border)] opacity-75 group-hover:opacity-100 transition-all duration-200">
              <span>Ask topic</span>
              <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform duration-200" />
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
