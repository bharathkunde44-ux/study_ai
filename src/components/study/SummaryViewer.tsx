import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Copy,
  Check,
  Trash2,
  Search,
  FileDown,
} from 'lucide-react';
import type { StudySummary } from '../../types';
import { MarkdownRenderer } from '../chat/MarkdownRenderer';

interface SummaryViewerProps {
  summaries: StudySummary[];
  onDeleteSummary: (id: string) => void;
  onGoToMaterial: () => void;
}

export const SummaryViewer: React.FC<SummaryViewerProps> = ({
  summaries,
  onDeleteSummary,
  onGoToMaterial,
}) => {
  const [selectedSummaryId, setSelectedSummaryId] = useState<string | null>(
    summaries[0]?.id || null
  );
  const [copied, setCopied] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const selectedSummary =
    summaries.find((s) => s.id === selectedSummaryId) || summaries[0] || null;

  const filteredSummaries = summaries.filter(
    (s) =>
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.materialName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCopy = async () => {
    if (!selectedSummary) return;
    try {
      await navigator.clipboard.writeText(selectedSummary.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy summary:', err);
    }
  };

  const handleExportMarkdown = () => {
    if (!selectedSummary) return;
    const blob = new Blob([selectedSummary.content], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedSummary.title.replace(/\s+/g, '_')}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (summaries.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto px-4 py-12 text-center pb-28">
        <div className="p-8 sm:p-12 rounded-3xl premium-surface flex flex-col items-center justify-center max-w-lg mx-auto shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] text-[var(--color-accent)] flex items-center justify-center mb-4 shadow-sm">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[var(--color-text-primary)] font-heading">
            No Summaries Generated Yet
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)] mt-2 leading-relaxed">
            Upload study material (PDF, DOCX, notes) in the Study Material tab and click <strong>Summarize</strong> to generate structured 9-section breakdowns.
          </p>
          <button
            onClick={onGoToMaterial}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-[var(--color-accent)] hover:bg-[var(--color-accent-hover)] text-white font-semibold text-xs shadow-sm transition-all cursor-pointer active:scale-95"
          >
            <BookOpen className="w-4 h-4" />
            <span>Go to Study Material</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 pb-28">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Sidebar: Summaries List */}
        <div className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs uppercase font-mono tracking-wider font-semibold text-[var(--color-text-secondary)]">
              Saved Summaries ({summaries.length})
            </h3>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              type="text"
              placeholder="Search summaries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[var(--color-surface-0)] border border-[var(--color-border)] rounded-2xl pl-9 pr-3 py-2 text-xs text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] outline-none focus:border-[var(--color-accent)] transition-colors shadow-sm"
            />
          </div>

          {/* List */}
          <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
            {filteredSummaries.map((summary) => {
              const isSelected = selectedSummary?.id === summary.id;
              return (
                <div
                  key={summary.id}
                  onClick={() => setSelectedSummaryId(summary.id)}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between group shadow-sm ${
                    isSelected
                      ? 'bg-[var(--color-accent-soft)] border-[var(--color-accent)] text-[var(--color-text-primary)]'
                      : 'bg-[var(--color-surface-0)] hover:bg-[var(--color-surface-2)] border-[var(--color-border)] text-[var(--color-text-secondary)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="px-2 py-0.5 rounded bg-[var(--color-surface-2)] text-[10px] font-mono text-[var(--color-accent)] border border-[var(--color-border)] font-semibold">
                        {summary.mode}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteSummary(summary.id);
                        }}
                        className="p-1 text-[var(--color-text-muted)] hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity rounded"
                        title="Delete summary"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <h4 className="font-bold text-xs text-[var(--color-text-primary)] truncate font-heading group-hover:text-[var(--color-accent)] transition-colors">
                      {summary.title}
                    </h4>
                    <p className="text-[11px] text-[var(--color-text-muted)] truncate mt-0.5 font-mono">
                      {summary.materialName}
                    </p>
                  </div>
                  <span className="text-[10px] text-[var(--color-text-muted)] mt-2 font-mono">
                    {new Date(summary.createdAt).toLocaleDateString()}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Area: Selected Summary Reader */}
        <div className="lg:col-span-8">
          {selectedSummary ? (
            <motion.div
              key={selectedSummary.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="premium-surface rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm"
            >
              {/* Header Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--color-border)] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--color-accent-soft)] text-[var(--color-accent)] text-xs font-mono font-semibold border border-[var(--color-accent-border)]">
                      {selectedSummary.mode} Summary
                    </span>
                    <span className="text-xs text-[var(--color-text-muted)] font-mono">
                      {new Date(selectedSummary.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-[var(--color-text-primary)] font-heading mt-1">
                    {selectedSummary.title}
                  </h2>
                  <p className="text-xs text-[var(--color-text-muted)] font-mono">
                    Source: {selectedSummary.materialName}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-xs font-semibold border border-[var(--color-border)] transition-all cursor-pointer shadow-sm"
                    title="Copy Markdown"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleExportMarkdown}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--color-surface-2)] hover:bg-[var(--color-surface-3)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] text-xs font-semibold border border-[var(--color-border)] transition-all cursor-pointer shadow-sm"
                    title="Export Markdown file"
                  >
                    <FileDown className="w-3.5 h-3.5 text-[var(--color-accent)]" />
                    <span>Export</span>
                  </button>

                  <button
                    onClick={() => onDeleteSummary(selectedSummary.id)}
                    className="p-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 border border-rose-500/20 transition-all cursor-pointer"
                    title="Delete summary"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Render Markdown Content */}
              <div className="prose-custom">
                <MarkdownRenderer content={selectedSummary.content} />
              </div>
            </motion.div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
