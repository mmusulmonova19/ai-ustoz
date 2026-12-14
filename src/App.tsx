import { useEffect, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { HomeView } from './components/HomeView';
import { ResultsView } from './components/ResultsView';
import { TestView } from './components/TestView';
import { TopBar } from './components/TopBar';
import { TopicView } from './components/TopicView';
import { TutorDrawer } from './components/TutorDrawer';
import { SAMPLE_TOPIC } from './data/sampleTopic';
import type {
  AppTab,
  ChatMessage,
  TestResult,
  TopicMaterial,
} from './types/study';
import {
  deleteTopicFromStorage,
  loadResultsFromStorage,
  loadTopicsFromStorage,
  saveResultToStorage,
  saveTopicToStorage,
} from './utils/studyLogic';

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error("Faylni o'qib bo'lmadi."));
      }
    };
    reader.onerror = () => reject(new Error("Faylni o'qishda xatolik yuz berdi."));
    reader.readAsDataURL(file);
  });
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [recentTopics, setRecentTopics] = useState<TopicMaterial[]>(() =>
    loadTopicsFromStorage()
  );
  const [activeTopic, setActiveTopic] = useState<TopicMaterial | null>(() => {
    const params =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : null;
    if (params?.get('autostart') === '1') {
      return SAMPLE_TOPIC;
    }
    return null;
  });

  const [savedResults, setSavedResults] = useState<TestResult[]>(() =>
    loadResultsFromStorage()
  );
  const [latestResult, setLatestResult] = useState<TestResult | null>(() => {
    const existing = loadResultsFromStorage();
    return existing[0] ?? null;
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzeError, setAnalyzeError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const [tutorOpen, setTutorOpen] = useState(false);
  const [chatByTopic, setChatByTopic] = useState<Record<string, ChatMessage[]>>(
    {}
  );
  const [isTutorSending, setIsTutorSending] = useState(false);
  const [tutorError, setTutorError] = useState<string | null>(null);
  const [testRunKey, setTestRunKey] = useState(0);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setActiveTopic(SAMPLE_TOPIC);
      setActiveTab('topic');
    }
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeTab]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLoadSample = () => {
    setAnalyzeError(null);
    const updated = saveTopicToStorage(SAMPLE_TOPIC);
    setRecentTopics(updated);
    setActiveTopic(SAMPLE_TOPIC);
    setActiveTab('topic');
  };

  const handleOpenTopic = (topic: TopicMaterial) => {
    setAnalyzeError(null);
    const updated = saveTopicToStorage(topic);
    setRecentTopics(updated);
    setActiveTopic(topic);
    setActiveTab('topic');
  };

  const handleDeleteTopic = (topicId: string) => {
    const updated = deleteTopicFromStorage(topicId);
    setRecentTopics(updated);
    if (activeTopic?.id === topicId) {
      setActiveTopic(null);
    }
  };

  const handleAnalyze = async (payload: {
    title: string;
    text: string;
    file: File | null;
  }) => {
    setIsAnalyzing(true);
    setAnalyzeError(null);

    try {
      let pdfBase64 = '';
      if (payload.file) {
        pdfBase64 = await readFileAsBase64(payload.file);
      }

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: payload.title,
          text: payload.text,
          pdfBase64,
          fileName: payload.file?.name ?? '',
        }),
      });

      const data = (await response.json()) as {
        topic?: TopicMaterial;
        error?: string;
      };

      if (!response.ok || !data.topic) {
        throw new Error(
          data.error || "Ma'ruzani tahlil qilib bo'lmadi. Qayta urinib ko'ring."
        );
      }

      const updated = saveTopicToStorage(data.topic);
      setRecentTopics(updated);
      setActiveTopic(data.topic);
      setActiveTab('topic');
    } catch (err) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOffline(true);
        setAnalyzeError("Internet aloqasi uzildi. Tarmoqqa ulanib qayta urinib ko'ring.");
      } else {
        setAnalyzeError(
          err instanceof Error
            ? err.message
            : "Tahlil vaqtida kutilmagan xatolik yuz berdi."
        );
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCompleteTest = (result: TestResult) => {
    const updatedResults = saveResultToStorage(result);
    setSavedResults(updatedResults);
    setLatestResult(result);
    setActiveTab('results');
  };

  const handleStartTest = () => {
    setTestRunKey((k) => k + 1);
    setActiveTab('test');
  };

  const handleSendTutorQuestion = async (question: string) => {
    if (!activeTopic) return;
    setTutorError(null);

    const topicId = activeTopic.id;
    const prevMessages = chatByTopic[topicId] ?? [];
    const userMessage: ChatMessage = {
      id: `msg_${Date.now()}_u`,
      role: 'user',
      content: question,
      createdAt: new Date().toISOString(),
    };

    const nextMessages = [...prevMessages, userMessage];
    setChatByTopic((prev) => ({ ...prev, [topicId]: nextMessages }));
    setIsTutorSending(true);

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle: activeTopic.title,
          topicContext: activeTopic.sourceContext,
          history: prevMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          question,
        }),
      });

      const data = (await response.json()) as {
        answer?: string;
        error?: string;
      };

      if (!response.ok || !data.answer) {
        throw new Error(
          data.error || "Javob olishda xatolik yuz berdi. Qayta urinib ko'ring."
        );
      }

      const assistantMessage: ChatMessage = {
        id: `msg_${Date.now()}_a`,
        role: 'assistant',
        content: data.answer,
        createdAt: new Date().toISOString(),
      };

      setChatByTopic((prev) => ({
        ...prev,
        [topicId]: [...nextMessages, assistantMessage],
      }));
    } catch (err) {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setIsOffline(true);
        setTutorError("Internet aloqasi uzildi. Tarmoqqa ulanib qayta urinib ko'ring.");
      } else {
        setTutorError(
          err instanceof Error
            ? err.message
            : "Ustoz bilan bog'lanishda xatolik yuz berdi."
        );
      }
    } finally {
      setIsTutorSending(false);
    }
  };

  const activeTutorMessages = activeTopic ? chatByTopic[activeTopic.id] ?? [] : [];

  return (
    <div className="flex min-h-dvh flex-col bg-[#FAF9F6] text-[#1C1F1D]">
      <TopBar
        activeTab={activeTab}
        hasTopic={Boolean(activeTopic)}
        isOffline={isOffline}
        onSelectTab={setActiveTab}
        onOpenTutor={() => {
          setTutorError(null);
          setTutorOpen(true);
        }}
        onLoadSample={handleLoadSample}
      />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-24 sm:px-6 md:py-10 lg:px-8">
        {activeTab === 'home' && (
          <HomeView
            recentTopics={recentTopics}
            isLoading={isAnalyzing}
            errorMessage={analyzeError}
            isOffline={isOffline}
            onAnalyze={handleAnalyze}
            onLoadSample={handleLoadSample}
            onOpenTopic={handleOpenTopic}
            onDeleteTopic={handleDeleteTopic}
            onClearError={() => setAnalyzeError(null)}
          />
        )}

        {activeTab === 'topic' && (
          <TopicView
            topic={activeTopic}
            onStartTest={handleStartTest}
            onOpenTutor={() => {
              setTutorError(null);
              setTutorOpen(true);
            }}
            onGoHome={() => setActiveTab('home')}
            onLoadSample={handleLoadSample}
          />
        )}

        {activeTab === 'test' && (
          <TestView
            key={`${activeTopic?.id ?? 'none'}_${testRunKey}`}
            topic={activeTopic}
            onCompleteTest={handleCompleteTest}
            onOpenTutor={() => {
              setTutorError(null);
              setTutorOpen(true);
            }}
            onGoHome={() => setActiveTab('home')}
            onLoadSample={handleLoadSample}
          />
        )}

        {activeTab === 'results' && (
          <ResultsView
            latestResult={latestResult}
            allResults={savedResults}
            activeTopic={activeTopic}
            onRetryTest={handleStartTest}
            onBackToTopic={() => setActiveTab('topic')}
            onGoHome={() => setActiveTab('home')}
            onLoadSample={handleLoadSample}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <TutorDrawer
        isOpen={tutorOpen}
        topic={activeTopic}
        messages={activeTutorMessages}
        isSending={isTutorSending}
        errorMessage={tutorError}
        isOffline={isOffline}
        onClose={() => setTutorOpen(false)}
        onSendQuestion={handleSendTutorQuestion}
      />
    </div>
  );
}
