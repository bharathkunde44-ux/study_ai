import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Image as ImageIcon, Download, Copy, Check, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import { generateStudyImage, type StudyImageResult } from '../../services/aiService';

interface ImageGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  onInsertToChat?: (imageUrl: string, caption: string) => void;
}

export const ImageGeneratorModal: React.FC<ImageGeneratorModalProps> = ({
  isOpen,
  onClose,
  initialPrompt = '',
  onInsertToChat,
}) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [style, setStyle] = useState<'diagram' | 'educational' | 'realistic' | 'digital-art'>('diagram');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImageLoading, setIsImageLoading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [result, setResult] = useState<StudyImageResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Synchronous lock to prevent rapid double-clicks and concurrent dispatches
  const isLockedRef = useRef(false);

  // Suggested educational prompts
  const suggestions = [
    'Structure of an Animal Cell with labels',
    'Photosynthesis Light and Dark Reactions',
    'Neuron Synapse and Neurotransmitter Flow',
    'Binary Search Tree insertion steps',
    'Plate Tectonics and Subduction Zone',
  ];

  const handleGenerate = async (targetPrompt?: string) => {
    // Synchronous lock check: abort immediately if already locked or generating
    if (isLockedRef.current || isGenerating || isImageLoading) return;
    const textToUse = targetPrompt || prompt;
    if (!textToUse.trim()) return;

    // Acquire synchronous lock immediately before any async gap
    isLockedRef.current = true;
    setIsGenerating(true);
    setIsImageLoading(false);
    setImageError(false);
    setError(null);

    try {
      const data = await generateStudyImage(textToUse.trim(), style);
      setResult(data);
      setIsImageLoading(true);
    } catch (err: any) {
      console.error('Failed to generate image:', err);
      setError(err.message || 'Could not generate image. Please try again.');
      setResult(null);
    } finally {
      setIsGenerating(false);
      isLockedRef.current = false;
    }
  };

  const handleRetry = () => {
    if (isLockedRef.current || isGenerating || isImageLoading) return;
    handleGenerate();
  };

  const handleCopyUrl = async () => {
    if (!result?.imageUrl) return;
    try {
      await navigator.clipboard.writeText(result.imageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy image URL:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="w-full max-w-2xl bg-[var(--color-surface-1)] border border-[var(--color-border)] rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-[var(--color-border)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] flex items-center justify-center text-[var(--color-accent)]">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[var(--color-text-primary)] font-heading flex items-center gap-2">
                  <span>AI Diagram & Visual Generator</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono border border-emerald-500/20">
                    Free / Multi-Provider
                  </span>
                </h2>
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Generate educational diagrams, textbook illustrations, and scientific visuals
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)] rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto py-4 space-y-4 pr-1">
            {/* Input prompt */}
            <div>
              <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5 uppercase tracking-wider font-mono">
                Diagram or Topic Prompt
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !isLockedRef.current && !isGenerating && !isImageLoading && handleGenerate()}
                  placeholder="e.g. Structure of a plant cell with labeled chloroplasts..."
                  className="w-full bg-[var(--color-surface-2)] border border-[var(--color-border)] rounded-2xl px-4 py-3 text-sm text-[var(--color-text-primary)] focus:outline-none focus:border-[var(--color-accent)] transition-colors pr-10"
                />
                <button
                  onClick={() => handleGenerate()}
                  disabled={isLockedRef.current || isGenerating || isImageLoading || !prompt.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[var(--color-accent)] hover:bg-[var(--color-accent-soft)] rounded-xl transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {isGenerating || isImageLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Style Selector */}
            <div>
              <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5 uppercase tracking-wider font-mono">
                Visual Style
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'diagram', label: 'Scientific Diagram' },
                  { id: 'educational', label: 'Textbook Art' },
                  { id: 'digital-art', label: 'Conceptual 3D' },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStyle(s.id as any)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                      style === s.id
                        ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[var(--color-accent-border)] font-semibold'
                        : 'bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:text-[var(--color-text-primary)]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Suggestions Chips */}
            <div>
              <label className="block text-xs font-semibold text-[var(--color-text-secondary)] mb-1.5 uppercase tracking-wider font-mono">
                Quick Inspirations
              </label>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s, idx) => (
                  <button
                    key={idx}
                    type="button"
                    disabled={isGenerating || isImageLoading}
                    onClick={() => {
                      if (isLockedRef.current || isGenerating || isImageLoading) return;
                      setPrompt(s);
                      handleGenerate(s);
                    }}
                    className={`text-[11px] px-2.5 py-1 rounded-lg bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] border border-[var(--color-border)] transition-colors ${
                      isGenerating || isImageLoading
                        ? 'opacity-40 cursor-not-allowed'
                        : 'hover:bg-[var(--color-accent-soft)] hover:text-[var(--color-accent)] cursor-pointer'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Error state */}
            {error && !imageError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleRetry}
                  disabled={isGenerating || isImageLoading}
                  icon={<RefreshCw className="w-3 h-3" />}
                >
                  Retry
                </Button>
              </div>
            )}

            {/* Image Preview Canvas */}
            <div className="relative rounded-2xl overflow-hidden border border-[var(--color-border)] bg-[var(--color-surface-2)] aspect-video flex items-center justify-center">
              {isGenerating ? (
                <div className="flex flex-col items-center justify-center space-y-3 p-6 text-center">
                  <div className="relative w-12 h-12 flex items-center justify-center">
                    <span className="absolute inset-0 rounded-full animate-ping bg-[var(--color-accent)] opacity-20" />
                    <RefreshCw className="w-6 h-6 animate-spin text-[var(--color-accent)]" />
                  </div>
                  <p className="text-xs text-[var(--color-text-secondary)] font-mono animate-pulse">
                    Synthesizing educational visual via AI... (may take up to 60s)
                  </p>
                </div>
              ) : imageError ? (
                <div className="flex flex-col items-center justify-center space-y-3 p-6 text-center max-w-sm">
                  <div className="w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--color-text-primary)]">Image failed to load</h4>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1">
                      {error || 'The generated visual could not be displayed.'}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleRetry}
                    disabled={isGenerating || isImageLoading}
                    icon={<RefreshCw className="w-3.5 h-3.5" />}
                  >
                    Retry
                  </Button>
                </div>
              ) : result ? (
                <div className="relative w-full h-full flex items-center justify-center group">
                  {isImageLoading && (
                    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center space-y-3 p-6 text-center bg-[var(--color-surface-2)]">
                      <RefreshCw className="w-6 h-6 animate-spin text-[var(--color-accent)]" />
                      <p className="text-xs text-[var(--color-text-secondary)] font-mono animate-pulse">
                        Loading and rendering visual...
                      </p>
                    </div>
                  )}
                  <img
                    key={result.imageUrl}
                    src={result.imageUrl}
                    alt={result.prompt}
                    onLoad={() => {
                      setIsImageLoading(false);
                      setImageError(false);
                    }}
                    onError={() => {
                      setIsImageLoading(false);
                      setImageError(true);
                      setError('Browser could not render image from provider. Click Retry to generate again.');
                    }}
                    className={`w-full h-full object-contain bg-black/40 transition-opacity duration-300 ${
                      isImageLoading ? 'opacity-0' : 'opacity-100'
                    }`}
                  />
                  {!isImageLoading && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-4">
                      <span className="text-xs text-white/90 font-mono">
                        Provider: {result.provider}
                      </span>
                      <div className="flex items-center gap-2">
                        <a
                          href={result.imageUrl}
                          target="_blank"
                          rel="noreferrer"
                          download="study-diagram.jpg"
                          className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-xl backdrop-blur-md transition-colors"
                          title="Open full size"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                        <button
                          onClick={handleCopyUrl}
                          className="p-2 bg-white/20 hover:bg-white/30 text-white rounded-xl backdrop-blur-md transition-colors cursor-pointer"
                          title="Copy image link"
                        >
                          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-6 text-center text-[var(--color-text-secondary)] space-y-2">
                  <ImageIcon className="w-8 h-8 opacity-40" />
                  <p className="text-xs">Enter a topic and click generate to visualize your study material.</p>
                </div>
              )}
            </div>
          </div>

          {/* Footer Controls */}
          <div className="pt-4 border-t border-[var(--color-border)] flex items-center justify-between">
            <div className="text-[11px] text-[var(--color-text-secondary)] font-mono">
              {isGenerating
                ? 'Synthesizing visual (up to 60s)...'
                : isImageLoading
                ? 'Loading visual...'
                : imageError
                ? 'Visual failed to load'
                : result
                ? `Generated via ${result.provider}`
                : 'Ready to synthesize'}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              {imageError && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleRetry}
                  disabled={isGenerating || isImageLoading}
                  icon={<RefreshCw className="w-3.5 h-3.5" />}
                >
                  Retry
                </Button>
              )}
              {result && !isImageLoading && !imageError && onInsertToChat && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    onInsertToChat(result.imageUrl, result.prompt);
                    onClose();
                  }}
                  icon={<Sparkles className="w-3.5 h-3.5" />}
                >
                  Insert to Chat
                </Button>
              )}
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleGenerate()}
                disabled={isGenerating || isImageLoading || !prompt.trim()}
                icon={isGenerating || isImageLoading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              >
                {isGenerating ? 'Synthesizing...' : isImageLoading ? 'Loading...' : 'Generate Visual'}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
