import React, { useState, useRef, useEffect } from 'react';
import type { KeyboardEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, Mic, MicOff, Square, Sparkles, FileText, X, CheckCircle2, AlertTriangle, Loader2, Image as ImageIcon, Globe } from 'lucide-react';
import { useVoiceInput } from '../../hooks/useVoiceInput';
import { processUploadedFile, chunkDocumentText } from '../../utils/documentParser';
import type { ParsedAttachment } from '../../utils/documentParser';
import type { PersonalityMode, StudyMaterial } from '../../types';
import type { AttachmentPayload } from '../../services/aiService';

interface ChatInputProps {
  onSend: (message: string, attachment?: AttachmentPayload) => void;
  isStreaming: boolean;
  onStop: () => void;
  persona: PersonalityMode;
  onMaterialAttached?: (material: StudyMaterial) => void;
  onOpenImageGenerator?: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  isStreaming,
  onStop,
  persona,
  onMaterialAttached,
  onOpenImageGenerator,
}) => {
  const [text, setText] = useState('');
  const [isWebSearchActive, setIsWebSearchActive] = useState(false);
  const [attachedFile, setAttachedFile] = useState<ParsedAttachment | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { isListening, isSupported, voiceError, toggleListening } = useVoiceInput(
    (transcriptText) => {
      setText((prev) => (prev ? `${prev} ${transcriptText}` : transcriptText));
    }
  );

  // Auto-expand text area height up to max
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [text]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setAttachedFile({
      name: file.name,
      size: `${Math.round(file.size / 1024)} KB`,
      type: 'text',
      mimeType: file.type,
      status: 'parsing',
    });
    setIsParsing(true);

    try {
      const parsed = await processUploadedFile(file);
      setAttachedFile(parsed);

      if (parsed.status === 'ready' && onMaterialAttached) {
        onMaterialAttached({
          id: `mat_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          name: parsed.name,
          size: parsed.size,
          type: parsed.type,
          mimeType: parsed.mimeType,
          content: parsed.content || '',
          imageData: parsed.imageData,
          previewUrl: parsed.previewUrl,
          isScanned: parsed.isScanned,
          tableCount: parsed.tableCount,
          imageCount: parsed.imageCount,
          extractedLength: parsed.extractedLength || parsed.content?.length || 0,
          createdAt: Date.now(),
        });
      }
    } catch (err: any) {
      setAttachedFile({
        name: file.name,
        size: `${Math.round(file.size / 1024)} KB`,
        type: 'unsupported',
        mimeType: file.type,
        status: 'error',
        errorMsg: err?.message || 'Unable to read this document.',
      });
    } finally {
      setIsParsing(false);
      e.target.value = '';
    }
  };

  const handleSend = () => {
    const userText = text.trim();
    let fullMessage = userText;

    const attachmentPayload: AttachmentPayload | undefined =
      attachedFile && attachedFile.status === 'ready'
        ? {
            name: attachedFile.name,
            type: attachedFile.type,
            mimeType: attachedFile.mimeType,
            content: attachedFile.content,
            imageData: attachedFile.imageData,
          }
        : undefined;

    if (attachedFile && attachedFile.status === 'ready') {
      if (attachedFile.type === 'image') {
        const questionPrompt = userText || 'What is shown in this image?';
        fullMessage = `[Attached Image: ${attachedFile.name}]\n\n${questionPrompt}`;
      } else if (attachedFile.content) {
        const chunks = chunkDocumentText(attachedFile.content);
        const activeContent = chunks[0];
        const questionPrompt = userText || 'Please analyze and explain this attached document.';
        fullMessage = `[Attached Document: ${attachedFile.name}]\n\n--- EXTRACTED DOCUMENT CONTENT ---\n${activeContent}\n--- END DOCUMENT CONTENT ---\n\n${questionPrompt}`;
      }
    } else if (isWebSearchActive && userText && !userText.toLowerCase().startsWith('search the web')) {
      fullMessage = `Search the web for: ${userText}`;
    }

    if (!fullMessage || isStreaming || isParsing || attachedFile?.status === 'error') return;

    onSend(fullMessage, attachmentPayload);
    setText('');
    setAttachedFile(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const canSend = Boolean((text.trim() || (attachedFile && attachedFile.status === 'ready')) && !isParsing);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 pb-4 select-none">
      {voiceError && (
        <div className="mb-2 p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-600 dark:text-rose-400 text-center animate-fade-in font-medium">
          {voiceError}
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileSelect}
        accept="image/*,.pdf,.doc,.docx,.txt,.md,.csv,.json,.py,.js,.ts"
        className="hidden"
      />

      <div className="glass-input rounded-3xl p-3 shadow-lg">
        {/* File Attachment Status */}
        <AnimatePresence>
          {attachedFile && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 8 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div
                className={`flex items-center justify-between px-3 py-2 rounded-2xl text-xs border transition-all ${
                  attachedFile.status === 'parsing'
                    ? 'bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                    : attachedFile.status === 'ready'
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/10 border-rose-500/20 text-rose-700 dark:text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2.5 truncate">
                  {attachedFile.status === 'parsing' ? (
                    <div className="relative w-4 h-4 shrink-0">
                      <Loader2 className="w-4 h-4 text-[var(--color-accent)] animate-spin" />
                    </div>
                  ) : attachedFile.status === 'ready' ? (
                    attachedFile.type === 'image' && attachedFile.previewUrl ? (
                      <img
                        src={attachedFile.previewUrl}
                        alt={attachedFile.name}
                        className="w-7 h-7 rounded-lg object-cover border border-emerald-500/30 shrink-0"
                      />
                    ) : (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    )
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}

                  <div className="flex flex-col truncate">
                    <div className="flex items-center gap-1.5 font-bold truncate">
                      <FileText className="w-3.5 h-3.5 shrink-0 opacity-70" />
                      <span className="truncate">{attachedFile.name}</span>
                    </div>
                    <span className="text-[10px] opacity-75 font-mono">
                      {attachedFile.status === 'parsing'
                        ? 'Extracting content...'
                        : attachedFile.status === 'ready'
                        ? `Ready ${attachedFile.extractedLength ? `(${attachedFile.extractedLength.toLocaleString()} chars)` : ''}`
                        : `${attachedFile.errorMsg || 'Unable to read this document'}`}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setAttachedFile(null)}
                  className="p-1 hover:bg-[var(--color-surface-3)] rounded-lg transition-colors cursor-pointer"
                  title="Remove attachment"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Text Area */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            attachedFile && attachedFile.status === 'ready'
              ? `Ask a question about ${attachedFile.name}...`
              : "Ask anything you want to learn..."
          }
          rows={1}
          className="w-full bg-transparent text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] resize-none outline-none px-2 py-1 text-sm sm:text-base leading-relaxed max-h-[180px] font-sans"
        />

        {/* Bottom Toolbar */}
        <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)] mt-1">
          {/* Left tools */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] rounded-xl hover:bg-[var(--color-surface-2)] transition-all duration-200 cursor-pointer"
              title="Attach photo, PDF, DOCX, or study document"
            >
              <Paperclip className="w-4 h-4 text-[var(--color-accent)]" />
            </button>

            <button
              type="button"
              onClick={toggleListening}
              className={`p-2 rounded-xl transition-all duration-200 cursor-pointer ${
                isListening
                  ? 'bg-rose-500/15 text-rose-500 border border-rose-500/30 animate-pulse'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]'
              }`}
              title={isSupported ? (isListening ? 'Click to stop voice input' : 'Click for voice input') : 'Voice input not supported'}
            >
              {isListening ? <MicOff className="w-4 h-4 text-rose-500" /> : <Mic className="w-4 h-4 text-indigo-500" />}
            </button>

            {onOpenImageGenerator && (
              <button
                type="button"
                onClick={onOpenImageGenerator}
                className="p-2 text-[var(--color-text-secondary)] hover:text-[var(--color-accent)] rounded-xl hover:bg-[var(--color-surface-2)] transition-all duration-200 cursor-pointer"
                title="Generate AI educational diagram or illustration"
              >
                <ImageIcon className="w-4 h-4 text-[var(--color-accent)]" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsWebSearchActive(!isWebSearchActive)}
              className={`p-2 rounded-xl transition-all duration-200 cursor-pointer ${
                isWebSearchActive
                  ? 'bg-sky-500/15 text-sky-500 border border-sky-500/30'
                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-2)]'
              }`}
              title={isWebSearchActive ? 'Web search enabled' : 'Toggle live web search'}
            >
              <Globe className="w-4 h-4" />
            </button>

            <div className="hidden sm:flex items-center gap-1.5 ml-1 px-2.5 py-0.5 rounded-full bg-[var(--color-surface-2)] text-[11px] text-[var(--color-text-muted)] border border-[var(--color-border)] font-medium">
              <Sparkles className="w-3 h-3 text-[var(--color-accent)]" />
              <span>{isWebSearchActive ? 'Search + AI' : `${persona} mode`}</span>
            </div>
          </div>

          {/* Right tools */}
          <div className="flex items-center gap-2">
            <span className="hidden md:inline-block text-[11px] text-[var(--color-text-muted)] font-mono">
              Press <kbd className="px-1.5 py-0.5 rounded bg-[var(--color-surface-2)] text-[var(--color-text-muted)] border border-[var(--color-border)]">Enter ↵</kbd>
            </span>

            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                className="p-2.5 rounded-2xl bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-rose-500 border border-[var(--color-border)] shadow-sm transition-all duration-200 flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
                title="Stop response generation"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Stop</span>
              </button>
            ) : (
              <motion.button
                type="button"
                onClick={handleSend}
                disabled={!canSend}
                whileTap={canSend ? { scale: 0.92 } : {}}
                className={`p-2.5 rounded-2xl text-white font-bold shadow-sm transition-all duration-200 flex items-center justify-center cursor-pointer ${
                  canSend
                    ? 'bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white shadow-md'
                    : 'bg-[var(--color-surface-2)] text-[var(--color-text-muted)] border border-[var(--color-border)] cursor-not-allowed shadow-none'
                }`}
                title="Send question"
              >
                <Send className="w-4 h-4" />
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
