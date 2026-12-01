import { apiUrl } from './apiConfig';
import type { StudyMaterial } from '../types';

export interface RagIngestResult {
  documentId: string;
  chunkCount: number;
}

export interface RagStatusResult {
  indexed: boolean;
  documentId: string;
  chunkCount: number;
}

/**
 * Ingest a study material into the RAG knowledge base.
 */
export const ingestStudyMaterial = async (
  material: StudyMaterial,
  userId?: string
): Promise<RagIngestResult> => {
  const res = await fetch(apiUrl('/api/ai/rag/ingest'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ material, userId }),
  });

  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || 'Failed to ingest study material for RAG.');
  }

  const data = await res.json();
  return data.data;
};

/**
 * Check indexing status of a study material in the RAG knowledge base.
 */
export const fetchRagStatus = async (documentId: string): Promise<RagStatusResult> => {
  const res = await fetch(apiUrl(`/api/ai/rag/status?documentId=${encodeURIComponent(documentId)}`));
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData.error?.message || 'Failed to check RAG index status.');
  }

  const data = await res.json();
  return data.data;
};
