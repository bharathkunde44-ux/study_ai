import { useState, useEffect, useCallback, useRef } from 'react';
import type { Conversation, ChatMessage, PersonalityMode } from '../types';
import {
  getStoredConversations,
  saveStoredConversation,
  deleteStoredConversation,
  clearAllStoredConversations,
  getActiveStoredConversationId,
  setActiveStoredConversationId,
  getStoredPersona,
  saveStoredPersona,
} from '../services/storage';
import { streamAIResponse } from '../services/aiService';

export const useChat = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [persona, setPersonaState] = useState<PersonalityMode>('Friendly');
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentStreamingText, setCurrentStreamingText] = useState('');
  const [error, setError] = useState<string | null>(null);
  
  const abortControllerRef = useRef<AbortController | null>(null);
  const activeMessageIdRef = useRef<string | null>(null);
  // Streaming batch-render helpers
  const rafRef = useRef<number | null>(null);
  const pendingFlushRef = useRef<boolean>(false);

  // Load initial data from LocalStorage
  useEffect(() => {
    const loadedConversations = getStoredConversations();
    const savedPersona = getStoredPersona();
    const storedActiveId = getActiveStoredConversationId();

    setConversations(loadedConversations);
    setPersonaState(savedPersona);

    if (storedActiveId && loadedConversations.some(c => c.id === storedActiveId)) {
      const activeConv = loadedConversations.find(c => c.id === storedActiveId);
      if (activeConv) {
        setActiveConversationId(activeConv.id);
        setMessages(activeConv.messages);
        if (activeConv.persona) {
          setPersonaState(activeConv.persona);
        }
      }
    }
  }, []);

  // Save current messages to active conversation
  const persistCurrentConversation = useCallback((
    updatedMessages: ChatMessage[],
    currentId: string | null,
    currentPersona: PersonalityMode
  ) => {
    if (!updatedMessages || updatedMessages.length === 0) return null;

    let convId = currentId;
    let title = 'New Study Session';

    // Extract title from first user question if possible
    const firstUserMsg = updatedMessages.find(m => m.role === 'user');
    if (firstUserMsg) {
      title = firstUserMsg.content.slice(0, 32).trim() + (firstUserMsg.content.length > 32 ? '...' : '');
    }

    if (!convId) {
      convId = `conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      setActiveConversationId(convId);
      setActiveStoredConversationId(convId);
    }

    const conversationToSave: Conversation = {
      id: convId,
      title,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      persona: currentPersona,
      messages: updatedMessages,
    };

    saveStoredConversation(conversationToSave);

    setConversations(prev => {
      const exists = prev.some(c => c.id === convId);
      if (exists) {
        return prev.map(c => c.id === convId ? conversationToSave : c);
      }
      return [conversationToSave, ...prev];
    });

    return convId;
  }, []);

  // Persona Setter
  const setPersona = useCallback((newPersona: PersonalityMode) => {
    setPersonaState(newPersona);
    saveStoredPersona(newPersona);
  }, []);

  // Cancel ongoing streaming response
  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
  }, []);

  // Send a question
  const sendMessage = useCallback(async (
    questionText: string,
    attachment?: import('../services/aiService').AttachmentPayload,
    documentIds?: string[],
    ragEnabled?: boolean
  ) => {
    const trimmed = questionText.trim();
    if (!trimmed || isStreaming) return;

    setError(null);
    stopStreaming();

    const timestamp = Date.now();
    const userMessageId = `msg_user_${timestamp}_${Math.random().toString(36).substring(2, 6)}`;
    const aiMessageId = `msg_ai_${timestamp}_${Math.random().toString(36).substring(2, 6)}`;

    activeMessageIdRef.current = aiMessageId;

    const userMessage: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content: trimmed,
      timestamp,
      persona,
    };

    const aiMessage: ChatMessage = {
      id: aiMessageId,
      role: 'assistant',
      content: '',
      timestamp: timestamp + 1,
      persona,
      status: 'thinking',
    };

    const nextMessages = [...messages, userMessage, aiMessage];
    setMessages(nextMessages);
    setIsStreaming(true);
    setCurrentStreamingText('');

    let accumulatedContent = '';

    // Cancel any leftover RAF from a previous stream
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingFlushRef.current = false;

    const history: Array<{ role: 'user' | 'assistant'; content: string }> = messages
      .filter(
        (m) =>
          (m.role === 'user' || m.role === 'assistant') &&
          m.content &&
          m.content.trim().length > 0 &&
          m.status !== 'error'
      )
      .slice(-16)
      .map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.content.trim(),
      }));

    // Flush the latest accumulated content to React state (one RAF = one render)
    const flushStreamState = (snapshot: string) => {
      setCurrentStreamingText(snapshot);
      setMessages(prev =>
        prev.map(msg =>
          msg.id === aiMessageId
            ? { ...msg, content: snapshot, status: 'streaming' }
            : msg
        )
      );
    };

    const controller = streamAIResponse({
      question: trimmed,
      persona,
      attachment,
      history,
      documentIds: documentIds ?? [],
      ragEnabled: ragEnabled ?? false,
      onChunk: (chunkText) => {
        // Always accumulate immediately — never block the incoming chunk
        accumulatedContent += chunkText;

        // Schedule a batched render only if one isn't already queued
        if (!pendingFlushRef.current) {
          pendingFlushRef.current = true;
          rafRef.current = requestAnimationFrame(() => {
            pendingFlushRef.current = false;
            rafRef.current = null;
            flushStreamState(accumulatedContent);
          });
        }
      },
      onError: (err) => {
        // Cancel any pending RAF and flush final state immediately
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        pendingFlushRef.current = false;

        setIsStreaming(false);
        setError(err.message);

        setMessages(prev => {
          const updated = prev.map(msg =>
            msg.id === aiMessageId
              ? {
                  ...msg,
                  status: 'error' as const,
                  error: err.message,
                  content: accumulatedContent,
                }
              : msg
          );
          persistCurrentConversation(updated, activeConversationId, persona);
          return updated;
        });
      },
      onFinish: (fullText) => {
        // Cancel any pending RAF and do a single final flush immediately on [DONE]
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
        pendingFlushRef.current = false;

        setIsStreaming(false);

        setMessages(prev => {
          const finalMessages = prev.map(msg =>
            msg.id === aiMessageId
              ? {
                  ...msg,
                  content: fullText || accumulatedContent || 'No response content received.',
                  status: 'complete' as const,
                }
              : msg
          );
          persistCurrentConversation(finalMessages, activeConversationId, persona);
          return finalMessages;
        });
      },
    });

    abortControllerRef.current = controller;
  }, [isStreaming, messages, persona, stopStreaming, activeConversationId, persistCurrentConversation]);

  // Retry generating response for the last user question
  const retryLastMessage = useCallback(() => {
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    if (!lastUserMessage) return;

    // Remove trailing error AI message if present
    const updatedMessages = messages.filter(m => !(m.role === 'assistant' && (m.status === 'error' || !m.content)));
    setMessages(updatedMessages);

    sendMessage(lastUserMessage.content);
  }, [messages, sendMessage]);

  // Regenerate specific response
  const regenerateResponse = useCallback((messageId: string) => {
    const msgIndex = messages.findIndex(m => m.id === messageId);
    if (msgIndex <= 0) return;

    // Find preceding user question
    const prevUserMessage = messages.slice(0, msgIndex).reverse().find(m => m.role === 'user');
    if (!prevUserMessage) return;

    // Truncate messages up to that user question
    const truncatedMessages = messages.slice(0, msgIndex);
    setMessages(truncatedMessages);

    sendMessage(prevUserMessage.content);
  }, [messages, sendMessage]);

  // Start New Chat
  const startNewChat = useCallback(() => {
    stopStreaming();
    setActiveConversationId(null);
    setActiveStoredConversationId(null);
    setMessages([]);
    setError(null);
  }, [stopStreaming]);

  // Select existing conversation
  const selectConversation = useCallback((id: string) => {
    stopStreaming();
    const conv = conversations.find(c => c.id === id);
    if (conv) {
      setActiveConversationId(conv.id);
      setActiveStoredConversationId(conv.id);
      setMessages(conv.messages || []);
      if (conv.persona) {
        setPersonaState(conv.persona);
      }
      setError(null);
    }
  }, [conversations, stopStreaming]);

  // Delete conversation
  const deleteConversation = useCallback((id: string) => {
    deleteStoredConversation(id);
    setConversations(prev => prev.filter(c => c.id !== id));
    if (activeConversationId === id) {
      startNewChat();
    }
  }, [activeConversationId, startNewChat]);

  // Rename conversation
  const renameConversation = useCallback((id: string, newTitle: string) => {
    const trimmedTitle = newTitle.trim();
    if (!trimmedTitle) return;

    setConversations(prev =>
      prev.map(c => {
        if (c.id === id) {
          const updated = { ...c, title: trimmedTitle, updatedAt: Date.now() };
          saveStoredConversation(updated);
          return updated;
        }
        return c;
      })
    );
  }, []);

  // Clear all conversation history
  const clearAllHistory = useCallback(() => {
    clearAllStoredConversations();
    setConversations([]);
    startNewChat();
  }, [startNewChat]);

  // Message feedback (like/dislike)
  const setMessageFeedback = useCallback((messageId: string, feedback: 'liked' | 'disliked') => {
    setMessages(prev => {
      const updated = prev.map(m => {
        if (m.id === messageId) {
          const newFeedback = m.feedback === feedback ? null : feedback;
          return { ...m, feedback: newFeedback };
        }
        return m;
      });
      persistCurrentConversation(updated, activeConversationId, persona);
      return updated;
    });
  }, [activeConversationId, persona, persistCurrentConversation]);

  return {
    messages,
    conversations,
    activeConversationId,
    persona,
    isStreaming,
    currentStreamingText,
    error,
    setPersona,
    sendMessage,
    retryLastMessage,
    regenerateResponse,
    startNewChat,
    selectConversation,
    deleteConversation,
    renameConversation,
    clearAllHistory,
    stopStreaming,
    setMessageFeedback,
  };
};
