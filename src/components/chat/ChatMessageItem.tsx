import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  AlertTriangle,
  Volume2,
  Square,
} from 'lucide-react';
import type { ChatMessage } from '../../types';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ThinkingIndicator } from './ThinkingIndicator';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { synthesizeSpeechAudio } from '../../services/aiService';

interface ChatMessageItemProps {
  message: ChatMessage;
  onRetry?: () => void;
  onRegenerate?: (messageId: string) => void;
  onFeedback?: (messageId: string, feedback: 'liked' | 'disliked') => void;
}

const messageVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.35, ease: 'easeOut' as const },
  },
};

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({
  message,
  onRetry,
  onRegenerate,
  onFeedback,
}) => {
  const [copied, setCopied] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const isUser = message.role === 'user';
  const isFriendly = message.persona === 'Friendly';

  const handleCopy = async () => {
    if (!message.content) return;
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy message:', err);
    }
  };

  const playBrowserSpeech = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlayingAudio(false);
    }
  };

  const handleToggleReadAloud = async () => {
    if (isPlayingAudio) {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsPlayingAudio(false);
      return;
    }

    if (!message.content) return;

    try {
      setIsPlayingAudio(true);
      const cleanText = message.content.replace(/[*#`_~\[\]]/g, '').slice(0, 450);

      // Attempt multi-provider backend TTS first
      try {
        const audioData = await synthesizeSpeechAudio(cleanText);
        if (audioData?.audioUrl) {
          const audio = new Audio(audioData.audioUrl);
          audio.onended = () => setIsPlayingAudio(false);
          audio.onerror = () => playBrowserSpeech(cleanText);
          await audio.play();
          return;
        }
      } catch {
        // Fallback to browser native speech synthesis
      }

      playBrowserSpeech(cleanText);
    } catch {
      setIsPlayingAudio(false);
    }
  };

  if (isUser) {
    return (
      <motion.div
        className="flex justify-end my-4 group"
        variants={messageVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="flex items-start gap-3 max-w-[85%] sm:max-w-[75%]">
          <div className="bg-[var(--color-accent)] text-white rounded-3xl rounded-tr-md px-5 py-3.5 shadow-sm">
            <p className="text-sm sm:text-base leading-relaxed whitespace-pre-wrap font-sans">
              {message.content}
            </p>
          </div>
          <div className="w-8 h-8 rounded-full bg-[var(--color-surface-2)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-text-secondary)] shrink-0 shadow-sm">
            <User className="w-4 h-4" />
          </div>
        </div>
      </motion.div>
    );
  }

  // Assistant Message
  const isThinking = message.status === 'thinking' && !message.content;
  const isError = message.status === 'error';

  return (
    <motion.div
      className="flex justify-start my-5 group"
      variants={messageVariants}
      initial="hidden"
      animate="visible"
    >
      <div className="flex items-start gap-3 max-w-[95%] sm:max-w-[88%] w-full">
        {/* Avatar */}
        <div className="w-8 h-8 rounded-xl bg-[var(--color-surface-2)] border border-[var(--color-border)] flex items-center justify-center text-[var(--color-accent)] shrink-0 shadow-sm">
          <Sparkles className="w-4 h-4" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="font-bold text-xs text-[var(--color-text-primary)] font-heading">StudyAI</span>
            <span className="px-2 py-0.5 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-[10px] font-mono font-semibold border border-[var(--color-accent-border)]">
              {message.persona}
            </span>
          </div>

          <div
            className={`premium-surface rounded-3xl rounded-tl-md p-5 sm:p-6 relative shadow-sm ${
              isError ? 'border-rose-500/30 bg-rose-500/5' : ''
            }`}
          >
            {isThinking && <ThinkingIndicator persona={message.persona} />}

            {message.content && (
              <MarkdownRenderer content={message.content} />
            )}

            {isError && (
              <div className="mt-3 pt-3 border-t border-rose-500/15 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-rose-600 dark:text-rose-400 text-sm">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>{message.error || "Sorry, I couldn't generate a response right now. Please try again."}</span>
                </div>
                {onRetry && (
                  <Button variant="danger" size="sm" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={onRetry}>
                    Retry
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Action Toolbar */}
          {!isThinking && !isError && message.content && (
            <div className="flex items-center gap-1.5 mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-xs text-[var(--color-text-muted)]">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)] transition-all duration-200 border border-transparent cursor-pointer"
                title="Copy AI response"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="text-emerald-500">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                onClick={handleToggleReadAloud}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all duration-200 border border-transparent cursor-pointer ${
                  isPlayingAudio
                    ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] font-semibold'
                    : 'hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)]'
                }`}
                title={isPlayingAudio ? 'Stop reading' : 'Read aloud with AI Voice'}
              >
                {isPlayingAudio ? (
                  <>
                    <Square className="w-3.5 h-3.5 fill-current animate-pulse text-[var(--color-accent)]" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Read Aloud</span>
                  </>
                )}
              </button>

              {onRegenerate && (
                <button
                  onClick={() => onRegenerate(message.id)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)] transition-all duration-200 border border-transparent cursor-pointer"
                  title="Regenerate response"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Regenerate</span>
                </button>
              )}

              <div className="h-3 w-px bg-[var(--color-border)] my-auto mx-1" />

              <button
                onClick={() => onFeedback && onFeedback(message.id, 'liked')}
                className={`p-1.5 rounded-lg transition-all duration-200 border border-transparent cursor-pointer ${
                  message.feedback === 'liked'
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                    : 'hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)]'
                }`}
                title="Helpful response"
              >
                <ThumbsUp className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onFeedback && onFeedback(message.id, 'disliked')}
                className={`p-1.5 rounded-lg transition-all duration-200 border border-transparent cursor-pointer ${
                  message.feedback === 'disliked'
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    : 'hover:bg-[var(--color-surface-2)] hover:text-[var(--color-text-primary)]'
                }`}
                title="Not helpful"
              >
                <ThumbsDown className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
