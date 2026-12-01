import { useState, useEffect, useCallback } from 'react';
import type { StudyMaterial } from '../types';
import { ingestStudyMaterial, fetchRagStatus } from '../services/ragService';

/**
 * RAG Document with indexing metadata
 */
export interface RagDocument extends StudyMaterial {
  ragIndexed: boolean;
  ragChunkCount: number;
}

/**
 * Hook for managing RAG state:
 * - Track which documents are indexed
 * - RAG enable/disable toggle
 * - Document selection for RAG context
 * - Ingestion and status checking
 */
export const useRag = () => {
  const [indexedDocuments, setIndexedDocuments] = useState<RagDocument[]>([]);
  const [ragEnabled, setRagEnabled] = useState(false);
  const [selectedDocumentIds, setSelectedDocumentIds] = useState<string[]>([]);
  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestError, setIngestError] = useState<string | null>(null);
  const [ingestProgress, setIngestProgress] = useState<string>('');

  // Load indexed documents from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem('study_ai_rag_documents_v1');
      if (raw) {
        const docs = JSON.parse(raw);
        // Ensure backward compatibility with existing StudyMaterial objects
        setIndexedDocuments(docs.map((doc: any) => ({
          ...doc,
          ragIndexed: doc.ragIndexed ?? false,
          ragChunkCount: doc.ragChunkCount ?? 0,
        })));
      }
    } catch (err) {
      console.error('Failed to load indexed RAG documents', err);
    }
  }, []);

  // Save indexed documents to localStorage
  const saveIndexedDocuments = useCallback((docs: RagDocument[]) => {
    try {
      localStorage.setItem('study_ai_rag_documents_v1', JSON.stringify(docs));
    } catch (err) {
      console.error('Failed to save indexed RAG documents', err);
    }
  }, []);

  // Check and update indexing status for a document
  const checkDocumentStatus = useCallback(async (docId: string) => {
    try {
      const status = await fetchRagStatus(docId);
      setIndexedDocuments(prev =>
        prev.map(doc =>
          doc.id === docId
            ? { ...doc, ragIndexed: status.indexed, ragChunkCount: status.chunkCount }
            : doc
        )
      );
      return status;
    } catch (err) {
      console.error(`Failed to check RAG status for ${docId}:`, err);
      return null;
    }
  }, []);

  // Add a document to the tracked list (when uploaded)
  const addDocument = useCallback((doc: StudyMaterial) => {
    setIndexedDocuments(prev => {
      // Check if already exists
      if (prev.some(d => d.id === doc.id)) {
        return prev;
      }
      const newDoc: RagDocument = {
        ...doc,
        ragIndexed: false,
        ragChunkCount: 0,
      };
      const updated = [newDoc, ...prev];
      saveIndexedDocuments(updated);
      return updated;
    });
  }, []);

  // Remove a document from tracking
  const removeDocument = useCallback((docId: string) => {
    setIndexedDocuments(prev => {
      const updated = prev.filter(d => d.id !== docId);
      saveIndexedDocuments(updated);
      return updated;
    });
    // Also remove from selection if it was selected
    setSelectedDocumentIds(prev => prev.filter(id => id !== docId));
  }, []);

  // Toggle document selection for RAG context
  const toggleDocumentSelection = useCallback((docId: string) => {
    setSelectedDocumentIds(prev =>
      prev.includes(docId)
        ? prev.filter(id => id !== docId)
        : [...prev, docId]
    );
  }, []);

  // Select/deselect all documents
  const selectAllDocuments = useCallback(() => {
    setSelectedDocumentIds(indexedDocuments.filter(d => d.ragIndexed).map(d => d.id));
  }, [indexedDocuments]);

  const deselectAllDocuments = useCallback(() => {
    setSelectedDocumentIds([]);
  }, []);

  // Ingest a document into the RAG knowledge base
  const ingestDocument = useCallback(async (doc: StudyMaterial) => {
    setIsIngesting(true);
    setIngestError(null);
    setIngestProgress('Indexing document...');

    try {
      const result = await ingestStudyMaterial(doc);
      setIngestProgress('Checking status...');
      const status = await fetchRagStatus(doc.id);

      setIndexedDocuments(prev =>
        prev.map(d =>
          d.id === doc.id
            ? { ...d, ragIndexed: status.indexed, ragChunkCount: status.chunkCount }
            : d
        )
      );

      // Auto-select the newly indexed document
      if (status.indexed) {
        setSelectedDocumentIds(prev =>
          prev.includes(doc.id) ? prev : [...prev, doc.id]
        );
      }

      return result;
    } catch (err: any) {
      setIngestError(err.message || 'Failed to ingest document');
      throw err;
    } finally {
      setIsIngesting(false);
      setIngestProgress('');
    }
  }, []);

  // Toggle RAG enabled/disabled
  const toggleRagEnabled = useCallback((enabled?: boolean) => {
    setRagEnabled(prev => enabled ?? !prev);
  }, []);

  // Get document IDs for the current selection (used in streamAIResponse)
  const getRagDocumentIds = useCallback(() => {
    return ragEnabled ? selectedDocumentIds : [];
  }, [ragEnabled, selectedDocumentIds]);

  // Get ragEnabled state for streamAIResponse
  const getRagEnabled = useCallback(() => {
    return ragEnabled && selectedDocumentIds.length > 0;
  }, [ragEnabled, selectedDocumentIds]);

  return {
    // State
    indexedDocuments,
    ragEnabled,
    selectedDocumentIds,
    isIngesting,
    ingestError,
    ingestProgress,

    // Actions
    addDocument,
    removeDocument,
    toggleDocumentSelection,
    selectAllDocuments,
    deselectAllDocuments,
    ingestDocument,
    checkDocumentStatus,
    toggleRagEnabled,

    // Getters for chat integration
    getRagDocumentIds,
    getRagEnabled,
  };
};

// RagDocument type is already exported from '../types'