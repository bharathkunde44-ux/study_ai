import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Check, AlertCircle, Loader2, Sparkles, ChevronDown, ChevronUp, Plus, X, CheckCircle2 } from 'lucide-react';
import type { StudyMaterial, RagDocument } from '../../types';

interface RagDocumentPanelProps {
  indexedDocuments: RagDocument[];
  ragEnabled: boolean;
  selectedDocumentIds: string[];
  onToggleRagEnabled: (enabled?: boolean) => void;
  onToggleSelection: (docId: string) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onIngestDocument: (doc: StudyMaterial) => Promise<any>;
  isIngesting: boolean;
  ingestError: string | null;
  ingestProgress: string;
  onCheckStatus: (docId: string) => Promise<any>;
}

export const RagDocumentPanel: React.FC<RagDocumentPanelProps> = ({
  indexedDocuments,
  ragEnabled,
  selectedDocumentIds,
  onToggleRagEnabled,
  onToggleSelection,
  onSelectAll,
  onDeselectAll,
  onIngestDocument,
  isIngesting,
  ingestError,
  ingestProgress,
  onCheckStatus,
}) => {
  const [isExpanded, setIsExpanded] = React.useState(true);

  // Filter for documents that are not yet indexed (need ingestion)
  const unindexedDocuments = indexedDocuments.filter(doc => !doc.ragIndexed);
  const indexableDocuments = indexedDocuments.filter(doc => doc.ragIndexed);

  // Filter for selected documents
  const selectedDocuments = indexedDocuments.filter(doc => selectedDocumentIds.includes(doc.id));

  if (indexedDocuments.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, height: 0, marginBottom: 0 }}
      animate={{ opacity: 1, height: 'auto', marginBottom: 8 }}
      exit={{ opacity: 0, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="mb-4"
    >
      <div className="glass-input rounded-3xl p-4 shadow-sm">
        {/* Header */}
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-between w-full cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] text-[var(--color-accent)] flex items-center justify-center shadow-sm">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-[var(--color-text-primary)]">
                Knowledge Base
              </h3>
              <p className="text-[11px] text-[var(--color-text-muted)] font-mono">
                {indexedDocuments.length} document{indexedDocuments.length !== 1 ? 's' : ''} •{' '}
                {selectedDocumentIds.length} selected
              </p>
            </div>
          </div>

          {/* RAG Toggle */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleRagEnabled();
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              ragEnabled
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                : 'bg-[var(--color-surface-2)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-3)] border-[var(--color-border)]'
            }`}
            title={ragEnabled ? 'Disable RAG' : 'Enable RAG'}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{ragEnabled ? 'RAG On' : 'RAG Off'}</span>
          </button>

          {/* Expand/Collapse */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            className="p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] rounded-lg transition-colors"
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
          </button>
        </button>

        {/* Expanded Content */}
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginTop: 0 }}
              animate={{ opacity: 1, height: 'auto', marginTop: 12 }}
              exit={{ opacity: 0, height: 0, marginTop: 0 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div className="space-y-3">
                {/* Selected Documents Section */}
                {selectedDocumentIds.length > 0 && (
                  <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Selected for RAG Context
                      </span>
                      <button
                        type="button"
                        onClick={onDeselectAll}
                        className="text-xs text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        Deselect All
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedDocuments.map(doc => (
                        <span
                          key={doc.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-700 dark:text-emerald-300"
                        >
                          <Check className="w-3 h-3" />
                          <span className="truncate max-w-[150px]">{doc.name}</span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleSelection(doc.id);
                            }}
                            className="p-0.5 rounded hover:bg-emerald-500/20 text-emerald-500"
                            aria-label="Deselect"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Indexed Documents Section */}
                {indexableDocuments.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-[var(--color-text-secondary)] mb-2 flex items-center gap-1.5">
                      <Database className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                      Indexed & Ready
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {indexableDocuments.map(doc => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={() => onToggleSelection(doc.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all ${
                            selectedDocumentIds.includes(doc.id)
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                              : 'bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-3)]'
                          }`}
                        >
                          <Check className={`w-3.5 h-3.5 ${selectedDocumentIds.includes(doc.id) ? 'text-emerald-500' : 'text-[var(--color-text-muted)]'}`} />
                          <span className="truncate max-w-[150px]">{doc.name}</span>
                          {doc.ragChunkCount > 0 && (
                            <span className="text-[10px] text-[var(--color-text-muted)] font-mono">
                              {doc.ragChunkCount} chunks
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Unindexed Documents Section */}
                {unindexedDocuments.length > 0 && (
                  <div className="pt-2 border-t border-[var(--color-border)]">
                    <h4 className="text-xs font-semibold text-[var(--color-text-secondary)] mb-2 flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                      Not Yet Indexed
                    </h4>
                    <p className="text-[11px] text-[var(--color-text-muted)] mb-3">
                      Click to index these documents for RAG retrieval
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {unindexedDocuments.map(doc => (
                        <button
                          key={doc.id}
                          type="button"
                          onClick={async () => {
                            try {
                              await onIngestDocument(doc as any);
                            } catch (err) {
                              console.error('Ingestion failed:', err);
                            }
                          }}
                          disabled={isIngesting}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all ${
                            isIngesting
                              ? 'bg-amber-500/10 border-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-500/30 cursor-not-allowed'
                              : 'bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-3)]'
                          }`}
                        >
                          {isIngesting ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                              <span>Indexing...</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span className="truncate max-w-[150px]">{doc.name}</span>
                              <span className="text-[10px] text-[var(--color-text-muted)] font-mono">
                                {doc.extractedLength ? `${doc.extractedLength.toLocaleString()} chars` : ''}
                              </span>
                            </>
                          )}
                        </button>
                      ))}
                    </div>

                    {ingestError && (
                      <div className="mt-3 p-2 bg-rose-500/10 border border-rose-500/20 rounded-lg text-xs text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>{ingestError}</span>
                      </div>
                    )}

                    {isIngesting && ingestProgress && (
                      <div className="mt-3 p-2 bg-sky-500/10 border border-sky-500/20 rounded-lg text-xs text-sky-700 dark:text-sky-300 flex items-center gap-1.5">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{ingestProgress}</span>
                      </div>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="pt-2 border-t border-[var(--color-border)] flex items-center justify-between">
                  <span className="text-[11px] text-[var(--color-text-muted)] font-mono">
                    {selectedDocumentIds.length} / {indexableDocuments.length} documents selected
                  </span>
                  <div className="flex items-center gap-2">
                    {indexableDocuments.length > 0 && selectedDocumentIds.length < indexableDocuments.length && (
                      <button
                        type="button"
                        onClick={onSelectAll}
                        className="px-2 py-1 text-xs rounded-lg bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-[var(--color-text-secondary)] border border-[var(--color-border)] transition-colors"
                      >
                        Select All
                      </button>
                    )}
                    {selectedDocumentIds.length > 0 && (
                      <button
                        type="button"
                        onClick={onDeselectAll}
                        className="px-2 py-1 text-xs rounded-lg bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-[var(--color-text-secondary)] border border-[var(--color-border)] transition-colors"
                      >
                        Clear Selection
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};