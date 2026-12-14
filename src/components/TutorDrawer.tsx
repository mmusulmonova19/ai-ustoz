import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Loader2,
  MessageSquare,
  Send,
  WifiOff,
  X,
} from 'lucide-react';
import type { ChatMessage, TopicMaterial } from '../types/study';

interface TutorDrawerProps {
  isOpen: boolean;
  topic: TopicMaterial | null;
  messages: ChatMessage[];
  isSending: boolean;
  errorMessage: string | null;
  isOffline: boolean;
  onClose: () => void;
  onSendQuestion: (question: string) => Promise<void>;
}

export function TutorDrawer({
  isOpen,
  topic,
  messages,
  isSending,
  errorMessage,
  isOffline,
  onClose,
  onSendQuestion,
}: TutorDrawerProps) {
  const [input, setInput] = useState('');
  const listEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages.length, isSending]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen || !topic) {
    return null;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending || isOffline) return;
    setInput('');
    await onSendQuestion(trimmed);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tutor-drawer-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1C1F1D]/40 md:items-center md:p-6"
    >
      <div className="flex h-[90dvh] w-full flex-col rounded-t-3xl border border-[#E6E4DD] bg-[#FAF9F6] md:h-[680px] md:max-w-2xl md:rounded-2xl">
        <header className="flex items-center justify-between gap-3 border-b border-[#E6E4DD] bg-white px-4 py-3 sm:px-6 md:rounded-t-2xl">
          <div className="min-w-0">
            <h2
              id="tutor-drawer-title"
              className="text-base font-bold text-[#1C1F1D]"
            >
              Ustozdan so'rash
            </h2>
            <p className="truncate text-xs text-[#585E5A]">
              Mavzu: {topic.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Ustoz oynasini yopish"
            className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-xl text-[#1C1F1D] transition-colors hover:bg-[#F3F2EE] focus-visible:outline-2 focus-visible:outline-[#1B4D3E]"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {messages.length === 0 ? (
            <div className="space-y-5 py-2">
              <div className="space-y-2 rounded-2xl border border-[#E6E4DD] bg-white p-5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1B4D3E]">
                  <MessageSquare className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Mavzu bo'yicha savol bering</span>
                </div>
                <p className="text-sm leading-relaxed text-[#585E5A]">
                  Javoblar faqat siz yuklagan ma'ruza matniga tayanadi. Tushunarsiz atama yoki misol haqida so'rashingiz mumkin.
                </p>
              </div>

              {topic.suggestedQuestions.length > 0 && (
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#585E5A]">
                    Tavsiya etilgan savollar
                  </p>
                  <div className="space-y-2">
                    {topic.suggestedQuestions.map((q, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={isSending || isOffline}
                        onClick={() => onSendQuestion(q)}
                        className="flex min-h-[48px] w-full items-center justify-between rounded-xl border border-[#E6E4DD] bg-white px-4 py-3 text-left text-sm font-medium text-[#1C1F1D] transition-colors hover:border-[#1B4D3E] hover:bg-[#EAF1EE]/50 disabled:opacity-50"
                      >
                        <span>{q}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] space-y-1 rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? 'border-[#1B4D3E] bg-[#1B4D3E] text-white'
                          : 'border-[#E6E4DD] bg-white text-[#1C1F1D]'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    </div>
                  </div>
                );
              })}

              {isSending && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E6E4DD] bg-white px-4 py-3 text-sm text-[#585E5A]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#1B4D3E]" strokeWidth={1.75} aria-hidden="true" />
                    <span>Javob tayyorlanmoqda...</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] p-3.5 text-sm text-[#B42318]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <div ref={listEndRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="border-t border-[#E6E4DD] bg-white p-3 pb-safe sm:p-4 md:rounded-b-2xl"
        >
          {isOffline ? (
            <div className="flex min-h-[48px] items-center gap-2 rounded-xl border border-[#FECDCA] bg-[#FEF3F2] px-4 py-2 text-xs font-medium text-[#B42318]">
              <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Internet yo'q. Savol yuborish uchun tarmoqqa ulaning.</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <label htmlFor="tutor-question-input" className="sr-only">
                Savolingizni yozing
              </label>
              <input
                id="tutor-question-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isSending}
                placeholder="Mavzu bo'yicha savol yozing..."
                className="min-h-[48px] min-w-0 flex-1 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#1C1F1D] placeholder:text-[#787E7A] focus:border-[#1B4D3E] focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isSending || !input.trim()}
                aria-label="Savolni yuborish"
                className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span className="hidden sm:inline">Yuborish</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
