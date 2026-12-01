import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { useChat } from '../hooks/useChat';
import { useStudyWorkspace } from '../hooks/useStudyWorkspace';
import { useRag } from '../hooks/useRag';
import { Header } from '../components/layout/Header';
import { HistoryDrawer } from '../components/layout/HistoryDrawer';
import { SettingsModal } from '../components/layout/SettingsModal';
import { HeroSection } from '../components/hero/HeroSection';
import { ChatMessageItem } from '../components/chat/ChatMessageItem';
import { ChatInput } from '../components/chat/ChatInput';
import { StudyMaterialActionCenter } from '../components/study/StudyMaterialActionCenter';
import { StudyMaterialViewer } from '../components/study/StudyMaterialViewer';
import { RagDocumentPanel } from '../components/study/RagDocumentPanel';
import { SummaryViewer } from '../components/study/SummaryViewer';
import { ShortNotesViewer } from '../components/study/ShortNotesViewer';
import { QuizzesHub } from '../components/study/QuizzesHub';
import { InteractiveQuizRunner } from '../components/study/InteractiveQuizRunner';
import { QuizGeneratorModal } from '../components/study/QuizGeneratorModal';
import { ImageGeneratorModal } from '../components/study/ImageGeneratorModal';
import { ScreenSharePrivacyBanner } from '../components/privacy/ScreenSharePrivacyBanner';
import { MessageSquare, Plus, Lock, LogIn, Sparkles, RotateCcw, Database, Check, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import type { UserProfile } from '../types/auth';
import type { StudyMaterial, Quiz } from '../types';
import { getStoredThemeMode, saveStoredThemeMode } from '../services/storage';

// Lazy-load the 3D environment for performance
const KnowledgeEnvironment = lazy(() =>
  import('../components/three/KnowledgeEnvironment').then((m) => ({ default: m.KnowledgeEnvironment }))
);

const GUEST_LIMIT = 100;

interface HomePageProps {
  user?: UserProfile | null;
  onLogout?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ user, onLogout }) => {
  const {
    messages,
    conversations,
    activeConversationId,
    persona,
    isStreaming,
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
  } = useChat();

  const {
    activeTab,
    setActiveTab,
    activeMaterial,
    setActiveMaterial,
    summaries,
    shortNotes,
    quizzes,
    quizAttempts,
    activeQuiz,
    setActiveQuiz,
    isGenerating,
    generationProgress,
    screenShareMode,
    setScreenShareMode,
    generateSummary,
    generateShortNotes,
    generateQuiz,
    recordQuizAttempt,
    removeSummary,
    removeShortNote,
    removeQuiz,
  } = useStudyWorkspace(user?.id);

  // RAG state
  const {
    indexedDocuments,
    ragEnabled,
    selectedDocumentIds,
    isIngesting,
    ingestError,
    ingestProgress,
    addDocument,
    removeDocument,
    toggleDocumentSelection,
    selectAllDocuments,
    deselectAllDocuments,
    ingestDocument,
    checkDocumentStatus,
    toggleRagEnabled,
    getRagDocumentIds,
    getRagEnabled,
  } = useRag();

  const [themeMode, setThemeMode] = useState<'light' | 'dark'>(() => getStoredThemeMode());
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [storedMaterials, setStoredMaterials] = useState<StudyMaterial[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Automatically register active study material into RAG knowledge base
  useEffect(() => {
    if (activeMaterial && activeMaterial.content) {
      addDocument(activeMaterial);
    }
  }, [activeMaterial, addDocument]);

  // Sync theme mode on root html element
  useEffect(() => {
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode]);

  const handleToggleThemeMode = () => {
    const nextMode = themeMode === 'light' ? 'dark' : 'light';
    setThemeMode(nextMode);
    saveStoredThemeMode(nextMode);
  };

  // Persistent Guest Question Counter
  const [guestQuestionCount, setGuestQuestionCount] = useState<number>(() => {
    const stored = localStorage.getItem('study_ai_guest_questions_count');
    return stored ? parseInt(stored, 10) : 0;
  });

  const isGuest = user?.isGuest ?? false;
  const isGuestLimitReached = isGuest && guestQuestionCount >= GUEST_LIMIT;

  const handleSendMessage = (
    text: string,
    attachment?: import('../services/aiService').AttachmentPayload
  ) => {
    if (isGuest) {
      if (guestQuestionCount >= GUEST_LIMIT) {
        return;
      }
      const newCount = guestQuestionCount + 1;
      setGuestQuestionCount(newCount);
      localStorage.setItem('study_ai_guest_questions_count', newCount.toString());
    }
    sendMessage(text, attachment, getRagDocumentIds(), getRagEnabled());
  };

  const hasMessages = messages.length > 0;

  // Auto-scroll to latest response
  useEffect(() => {
    if (messagesEndRef.current && hasMessages && activeTab === 'chat') {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isStreaming, hasMessages, activeTab]);

  const handleTogglePersona = () => {
    setPersona(persona === 'Friendly' ? 'Academic' : 'Friendly');
  };

  // Actions from Material or Action Center
  const handleTriggerSummarize = async () => {
    if (!activeMaterial) {
      setActiveTab('material');
      return;
    }
    try {
      await generateSummary(activeMaterial, 'Comprehensive');
    } catch (err) {
      console.error('Failed to generate summary:', err);
    }
  };

  const handleTriggerShortNotes = async () => {
    if (!activeMaterial) {
      setActiveTab('material');
      return;
    }
    try {
      await generateShortNotes(activeMaterial, 'RevisionNotes');
    } catch (err) {
      console.error('Failed to generate short notes:', err);
    }
  };

  const handleTriggerGenerateQuizModal = () => {
    if (!activeMaterial) {
      setActiveTab('material');
      return;
    }
    setIsQuizModalOpen(true);
  };

  const handleCreateQuiz = async (
    count: 5 | 10 | 15 | 20,
    difficulty: import('../types').QuizDifficulty,
    questionType: import('../types').QuizQuestionType,
    isExamMode: boolean
  ) => {
    if (!activeMaterial) return;
    try {
      await generateQuiz(activeMaterial, count, difficulty, questionType, isExamMode);
    } catch (err) {
      console.error('Failed to generate quiz:', err);
    }
  };

  const handleAskStudyAIAboutMaterial = () => {
    if (!activeMaterial) return;
    setActiveTab('chat');
    handleSendMessage(
      `Please give me a high-level conceptual explanation of the uploaded document "${activeMaterial.name}" and outline the top 3 critical concepts I must understand.`,
      {
        name: activeMaterial.name,
        type: activeMaterial.type,
        mimeType: activeMaterial.mimeType,
        content: activeMaterial.content,
        imageData: activeMaterial.imageData,
      }
    );
  };

  // Bridge quiz mistakes directly into Chat conversation
  const handleBridgeQuizMistakesToChat = (mistakesPrompt: string) => {
    setActiveTab('chat');
    handleSendMessage(mistakesPrompt);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[var(--color-base)] text-[var(--color-text-primary)] relative selection:bg-[var(--color-accent-soft)] selection:text-[var(--color-accent)] overflow-x-hidden transition-colors duration-300">
      {/* ===== Screen Share Privacy Active Banner ===== */}
      <ScreenSharePrivacyBanner
        enabled={screenShareMode}
        onDisable={() => setScreenShareMode(false)}
      />

      {/* ===== LAYER 0: Cinematic 3D Background ===== */}
      <Suspense fallback={null}>
        <KnowledgeEnvironment
          persona={persona}
          isStreaming={isStreaming || isGenerating}
          isDark={themeMode === 'dark'}
        />
      </Suspense>

      {/* ===== LAYER 10: Header Navigation ===== */}
      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          if (tab === 'quizzes' && activeQuiz) {
            // Keep quiz open if active
          }
          setActiveTab(tab);
        }}
        onNewChat={startNewChat}
        onOpenHistory={() => setIsHistoryOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        historyCount={conversations.length}
        persona={persona}
        onTogglePersona={handleTogglePersona}
        user={user}
        onLogout={onLogout}
        guestQuestionCount={guestQuestionCount}
        screenShareMode={screenShareMode}
        onToggleScreenShareMode={() => setScreenShareMode(!screenShareMode)}
        hasActiveMaterial={Boolean(activeMaterial)}
        themeMode={themeMode}
        onToggleThemeMode={handleToggleThemeMode}
      />

      {/* ===== MAIN WORKSPACE VIEWS ===== */}
      <main className="flex-1 flex flex-col relative z-10">
        {/* TAB 1: CHAT */}
        {activeTab === 'chat' && (
          <>
            {!hasMessages ? (
              /* Hero Landing with optional Active Material HUD */
              <div className="flex-1 flex flex-col justify-center pb-24">
                <div className="w-full max-w-3xl mx-auto px-4 mb-4 space-y-4">
                  {/* RAG Document Panel */}
                  {indexedDocuments.length > 0 && (
                    <RagDocumentPanel
                      indexedDocuments={indexedDocuments}
                      ragEnabled={ragEnabled}
                      selectedDocumentIds={selectedDocumentIds}
                      onToggleRagEnabled={toggleRagEnabled}
                      onToggleSelection={toggleDocumentSelection}
                      onSelectAll={selectAllDocuments}
                      onDeselectAll={deselectAllDocuments}
                      onIngestDocument={ingestDocument}
                      isIngesting={isIngesting}
                      ingestError={ingestError}
                      ingestProgress={ingestProgress}
                      onCheckStatus={checkDocumentStatus}
                    />
                  )}

                  {activeMaterial && (
                    <StudyMaterialActionCenter
                      material={activeMaterial}
                      onSummarize={handleTriggerSummarize}
                      onShortNotes={handleTriggerShortNotes}
                      onGenerateQuiz={handleTriggerGenerateQuizModal}
                      onAskStudyAI={handleAskStudyAIAboutMaterial}
                      onClearMaterial={() => setActiveMaterial(null)}
                      isGenerating={isGenerating}
                      generationProgress={generationProgress}
                    />
                  )}
                </div>

                <HeroSection
                  persona={persona}
                  onSelectPersona={setPersona}
                  onSelectPrompt={handleSendMessage}
                  isStreaming={isStreaming}
                />
              </div>
            ) : (
              /* Active Chat Feed */
              <div className="flex-1 max-w-4xl w-full mx-auto px-4 py-6 flex flex-col justify-between pb-36">
                {/* RAG Document Panel */}
                {indexedDocuments.length > 0 && (
                  <RagDocumentPanel
                    indexedDocuments={indexedDocuments}
                    ragEnabled={ragEnabled}
                    selectedDocumentIds={selectedDocumentIds}
                    onToggleRagEnabled={toggleRagEnabled}
                    onToggleSelection={toggleDocumentSelection}
                    onSelectAll={selectAllDocuments}
                    onDeselectAll={deselectAllDocuments}
                    onIngestDocument={ingestDocument}
                    isIngesting={isIngesting}
                    ingestError={ingestError}
                    ingestProgress={ingestProgress}
                    onCheckStatus={checkDocumentStatus}
                  />
                )}

                {/* Active Study Material Action HUD if present */}
                {activeMaterial && (
                  <div className="mb-4">
                    <StudyMaterialActionCenter
                      material={activeMaterial}
                      onSummarize={handleTriggerSummarize}
                      onShortNotes={handleTriggerShortNotes}
                      onGenerateQuiz={handleTriggerGenerateQuizModal}
                      onAskStudyAI={handleAskStudyAIAboutMaterial}
                      onClearMaterial={() => setActiveMaterial(null)}
                      isGenerating={isGenerating}
                      generationProgress={generationProgress}
                    />
                  </div>
                )}

                <div className="space-y-4">
                  {messages.map((msg) => (
                    <ChatMessageItem
                      key={msg.id}
                      message={msg}
                      onRetry={retryLastMessage}
                      onRegenerate={regenerateResponse}
                      onFeedback={setMessageFeedback}
                    />
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </div>
            )}
          </>
        )}

        {/* TAB 2: STUDY MATERIAL */}
        {activeTab === 'material' && (
          <StudyMaterialViewer
            activeMaterial={activeMaterial}
            storedMaterials={storedMaterials}
            onSelectMaterial={(mat) => setActiveMaterial(mat)}
            onUploadMaterial={(mat) => {
              setActiveMaterial(mat);
              addDocument(mat);
              setStoredMaterials((prev) => [mat, ...prev.filter((m) => m.id !== mat.id)]);
            }}
            onDeleteMaterial={(id) => {
              setStoredMaterials((prev) => prev.filter((m) => m.id !== id));
              removeDocument(id);
              if (activeMaterial?.id === id) setActiveMaterial(null);
            }}
            onSummarize={handleTriggerSummarize}
            onShortNotes={handleTriggerShortNotes}
            onGenerateQuiz={handleTriggerGenerateQuizModal}
            onAskStudyAI={handleAskStudyAIAboutMaterial}
            isGenerating={isGenerating}
            generationProgress={generationProgress}
          />
        )}

        {/* TAB 3: SUMMARIES */}
        {activeTab === 'summaries' && (
          <SummaryViewer
            summaries={summaries}
            onDeleteSummary={removeSummary}
            onGoToMaterial={() => setActiveTab('material')}
          />
        )}

        {/* TAB 4: SHORT NOTES */}
        {activeTab === 'notes' && (
          <ShortNotesViewer
            shortNotes={shortNotes}
            onDeleteShortNote={removeShortNote}
            onGoToMaterial={() => setActiveTab('material')}
          />
        )}

        {/* TAB 5: QUIZZES */}
        {activeTab === 'quizzes' && (
          <>
            {activeQuiz ? (
              <InteractiveQuizRunner
                quiz={activeQuiz}
                onComplete={recordQuizAttempt}
                onAskStudyAIAboutMistakes={handleBridgeQuizMistakesToChat}
                onBackToQuizzes={() => setActiveQuiz(null)}
              />
            ) : (
              <QuizzesHub
                quizzes={quizzes}
                attempts={quizAttempts}
                activeMaterial={activeMaterial}
                onStartQuiz={(quiz) => setActiveQuiz(quiz)}
                onOpenGenerator={handleTriggerGenerateQuizModal}
                onDeleteQuiz={removeQuiz}
                onGoToMaterial={() => setActiveTab('material')}
              />
            )}
          </>
        )}
      </main>

      {/* ===== FIXED BOTTOM CHAT INPUT (In Chat Tab) ===== */}
      {activeTab === 'chat' && (
        <footer className="fixed bottom-0 left-0 right-0 z-30 bg-gradient-to-t from-[var(--color-base)] via-[var(--color-base)]/90 to-transparent pt-6 pointer-events-none">
          <div className="pointer-events-auto">
            {isGuestLimitReached ? (
              <div className="w-full max-w-4xl mx-auto px-4 pb-6 select-none animate-fade-in">
                <div className="p-5 sm:p-6 rounded-3xl premium-surface text-center space-y-3 shadow-lg">
                  <div className="w-12 h-12 rounded-2xl bg-[var(--color-accent-soft)] border border-[var(--color-accent-border)] text-[var(--color-accent)] flex items-center justify-center mx-auto shadow-sm">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-[var(--color-text-primary)] flex items-center justify-center gap-2 font-heading">
                      <span>Guest Question Limit Reached (3/3 Used)</span>
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-300 text-xs font-mono font-semibold border border-amber-500/20">
                        3 / 3
                      </span>
                    </h3>
                    <p className="text-xs text-[var(--color-text-secondary)] mt-1 max-w-md mx-auto leading-relaxed">
                      You've experienced StudyAI! Sign in or create a free account to ask unlimited questions, save session history, and unlock all features.
                    </p>
                  </div>
                  <div className="pt-2 flex items-center justify-center gap-3">
                    <Button
                      variant="secondary"
                      size="md"
                      onClick={() => {
                        setGuestQuestionCount(0);
                        localStorage.removeItem('study_ai_guest_questions_count');
                      }}
                      icon={<RotateCcw className="w-4 h-4" />}
                      className="font-semibold px-4 py-2.5 cursor-pointer shadow-sm"
                    >
                      Continue Guest Session (Reset Limit)
                    </Button>
                    <Button
                      variant="primary"
                      size="md"
                      onClick={onLogout}
                      icon={<LogIn className="w-4 h-4" />}
                      className="font-bold px-6 py-2.5 cursor-pointer shadow-md"
                    >
                      Sign In / Create Free Account
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <ChatInput
                onSend={handleSendMessage}
                isStreaming={isStreaming}
                onStop={stopStreaming}
                persona={persona}
                onMaterialAttached={(mat) => setActiveMaterial(mat)}
                onOpenImageGenerator={() => setIsImageModalOpen(true)}
              />
            )}
          </div>
        </footer>
      )}

      {/* Image / Diagram Generator Modal */}
      <ImageGeneratorModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        initialPrompt={activeMaterial ? `Diagram of ${activeMaterial.name}` : ''}
        onInsertToChat={(imageUrl, caption) => {
          handleSendMessage(`Here is an educational diagram illustrating "${caption}":\n\n![${caption}](${imageUrl})`);
        }}
      />

      {/* Quiz Generator Modal */}
      <QuizGeneratorModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        material={activeMaterial}
        onGenerate={handleCreateQuiz}
        isGenerating={isGenerating}
      />

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={selectConversation}
        onNewChat={startNewChat}
        onDeleteConversation={deleteConversation}
        onRenameConversation={renameConversation}
        onClearAll={clearAllHistory}
      />

      {/* Settings Modal */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        currentPersona={persona}
        onSelectPersona={setPersona}
        onClearHistory={clearAllHistory}
        themeMode={themeMode}
        onToggleThemeMode={handleToggleThemeMode}
      />
    </div>
  );
};
