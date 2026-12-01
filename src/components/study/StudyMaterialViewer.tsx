import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Upload,
  Sparkles,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import type { StudyMaterial } from '../../types';
import { StudyMaterialActionCenter } from './StudyMaterialActionCenter';
import { processUploadedFile } from '../../utils/documentParser';

interface StudyMaterialViewerProps {
  activeMaterial: StudyMaterial | null;
  storedMaterials: StudyMaterial[];
  onSelectMaterial: (material: StudyMaterial) => void;
  onUploadMaterial: (material: StudyMaterial) => void;
  onDeleteMaterial: (id: string) => void;
  onSummarize: () => void;
  onShortNotes: () => void;
  onGenerateQuiz: () => void;
  onAskStudyAI: () => void;
  isGenerating?: boolean;
  generationProgress?: string;
}

export const StudyMaterialViewer: React.FC<StudyMaterialViewerProps> = ({
  activeMaterial,
  storedMaterials,
  onSelectMaterial,
  onUploadMaterial,
  onDeleteMaterial,
  onSummarize,
  onShortNotes,
  onGenerateQuiz,
  onAskStudyAI,
  isGenerating = false,
  generationProgress = '',
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const parsed = await processUploadedFile(file);
      if (parsed.status === 'ready') {
        const material: StudyMaterial = {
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
        };
        onUploadMaterial(material);
      }
    } catch (err) {
      console.error('File parsing error in StudyMaterialViewer:', err);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-6 space-y-6 pb-28">
      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        accept="image/*,.pdf,.doc,.docx,.txt,.md,.csv,.json,.py,.js,.ts"
        className="hidden"
      />

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl premium-surface shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-[var(--color-accent)]" />
            <h2 className="text-xl font-bold text-[var(--color-text-primary)] font-heading">
              Study Material Hub
            </h2>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1 max-w-xl leading-relaxed">
            Upload PDFs, DOCX files, notes, or images. StudyAI keeps the active context ready so you can summarize, create revision notes, and take grounded quizzes with zero repeated uploads.
          </p>
        </div>

        <button
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-semibold text-xs shadow-sm transition-all duration-200 cursor-pointer active:scale-95 shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Study Material</span>
        </button>
      </div>

      {/* Active Study Material Section */}
      {activeMaterial ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs uppercase font-mono tracking-wider font-semibold text-[var(--color-text-secondary)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--color-accent)]" />
              <span>Current Active Study Object</span>
            </span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Ready for AI Processing</span>
            </span>
          </div>

          <StudyMaterialActionCenter
            material={activeMaterial}
            onSummarize={onSummarize}
            onShortNotes={onShortNotes}
            onGenerateQuiz={onGenerateQuiz}
            onAskStudyAI={onAskStudyAI}
            isGenerating={isGenerating}
            generationProgress={generationProgress}
          />

          {/* Document Content Preview */}
          {activeMaterial.content && (
            <div className="p-5 rounded-3xl premium-surface space-y-3 shadow-sm">
              <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2">
                <span className="text-xs font-bold text-[var(--color-text-primary)] font-heading">
                  Extracted Document Text Preview
                </span>
                <span className="text-[11px] font-mono text-[var(--color-text-muted)]">
                  {activeMaterial.extractedLength.toLocaleString()} characters
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto pr-2 text-xs text-[var(--color-text-secondary)] leading-relaxed font-mono whitespace-pre-wrap bg-[var(--color-surface-2)] p-3.5 rounded-2xl border border-[var(--color-border)]">
                {activeMaterial.content.slice(0, 3000)}
                {activeMaterial.content.length > 3000 && (
                  <span className="text-[var(--color-accent)] block mt-2 font-sans font-semibold">
                    ... [Showing first 3,000 chars of full document]
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Empty Upload Placeholder */
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-10 rounded-3xl border-2 border-dashed border-[var(--color-border)] hover:border-[var(--color-accent-border)] flex flex-col items-center justify-center text-center transition-colors group cursor-pointer bg-[var(--color-surface-0)]/50"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] text-[var(--color-accent)] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform shadow-sm">
            <Upload className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-[var(--color-text-primary)] font-heading">
            No Study Material Loaded Yet
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1 max-w-sm">
            Drag & drop or click to upload PDF documents, lecture slides, DOCX files, notes, or diagrams.
          </p>
          <span className="mt-4 px-4 py-1.5 rounded-full bg-[var(--color-surface-2)] text-xs text-[var(--color-accent)] border border-[var(--color-border)] font-semibold">
            Supports PDF, DOCX, TXT, MD, & Images
          </span>
        </motion.div>
      )}

      {/* Previously Loaded Materials Library */}
      {storedMaterials.length > 0 && (
        <div className="space-y-3 pt-4">
          <h3 className="text-xs uppercase font-mono tracking-wider font-semibold text-[var(--color-text-secondary)] px-1">
            Study Material Library ({storedMaterials.length})
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {storedMaterials.map((mat) => {
              const isActive = activeMaterial?.id === mat.id;
              return (
                <div
                  key={mat.id}
                  onClick={() => onSelectMaterial(mat)}
                  className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between group shadow-sm ${
                    isActive
                      ? 'bg-[var(--color-accent-soft)] border-[var(--color-accent)] text-[var(--color-text-primary)]'
                      : 'bg-[var(--color-surface-0)] hover:bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-md bg-[var(--color-surface-2)] text-[10px] font-mono uppercase text-[var(--color-text-muted)] border border-[var(--color-border)]">
                        {mat.type}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteMaterial(mat.id);
                        }}
                        className="p-1 text-[var(--color-text-muted)] hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity rounded"
                        title="Delete material"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h4 className="font-bold text-sm text-[var(--color-text-primary)] truncate font-heading group-hover:text-[var(--color-accent)] transition-colors">
                      {mat.name}
                    </h4>
                    <p className="text-[11px] text-[var(--color-text-muted)] mt-1 font-mono">
                      {mat.size} • {mat.extractedLength.toLocaleString()} chars
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-3 pt-2 border-t border-[var(--color-border)] text-xs">
                    <span className="text-[10px] text-[var(--color-text-muted)]">
                      {new Date(mat.createdAt).toLocaleDateString()}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        isActive ? 'text-[var(--color-accent)]' : 'text-[var(--color-text-secondary)] group-hover:text-[var(--color-text-primary)]'
                      }`}
                    >
                      {isActive ? 'Active Study Object' : 'Select'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
