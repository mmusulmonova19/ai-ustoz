import { useRef, useState, type PointerEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckSquare,
  RotateCw,
} from 'lucide-react';
import type { TopicMaterial } from '../types/study';
import { resolveFlashcardSwipe } from '../utils/studyLogic';

interface TopicViewProps {
  topic: TopicMaterial | null;
  onStartTest: () => void;
  onOpenTutor: () => void;
  onGoHome: () => void;
  onLoadSample: () => void;
}

export function TopicView({
  topic,
  onStartTest,
  onOpenTutor,
  onGoHome,
  onLoadSample,
}: TopicViewProps) {
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStartRef = useRef<{ x: number; time: number } | null>(null);
  const movedRef = useRef(false);

  if (!topic) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-8 text-center">
        <BookOpen
          className="mx-auto h-8 w-8 text-[#585E5A]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h1 className="text-[26px] font-bold leading-[1.25] tracking-[-0.02em] text-[#1C1F1D]">
          Hali mavzu tanlanmagan
        </h1>
        <p className="text-[15px] leading-[1.6] text-[#585E5A]">
          Konspekt, atamalar va flashcardlarni ko'rish uchun ma'ruza yuklang yoki tayyor namuna mavzuni oching.
        </p>
        <div className="space-y-2 pt-2">
          <button
            type="button"
            onClick={onLoadSample}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#1B4D3E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143B2F]"
          >
            Namuna mavzu
          </button>
          <div>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex min-h-[48px] items-center justify-center px-3 text-[15px] font-semibold text-[#1B4D3E] underline underline-offset-4 decoration-[#1B4D3E]/70 hover:text-[#143B2F]"
            >
              Bosh sahifaga o'tish
            </button>
          </div>
        </div>
      </div>
    );
  }

  const cards = topic.flashcards;
  const safeIndex = Math.min(cardIndex, Math.max(0, cards.length - 1));
  const activeCard = cards[safeIndex];

  const goToCard = (nextIdx: number) => {
    if (nextIdx < 0 || nextIdx >= cards.length) return;
    setCardIndex(nextIdx);
    setIsFlipped(false);
    setDragOffsetX(0);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    dragStartRef.current = { x: event.clientX, time: Date.now() };
    movedRef.current = false;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = event.clientX - dragStartRef.current.x;
    if (Math.abs(dx) > 8) {
      movedRef.current = true;
    }
    setDragOffsetX(Math.max(-140, Math.min(140, dx)));
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = event.clientX - dragStartRef.current.x;
    const elapsed = Math.max(1, Date.now() - dragStartRef.current.time);
    const velocityX = dx / elapsed;

    dragStartRef.current = null;
    setIsDragging(false);
    setDragOffsetX(0);

    if (movedRef.current) {
      const outcome = resolveFlashcardSwipe({
        deltaX: dx,
        velocityX,
        currentIndex: safeIndex,
        totalCards: cards.length,
      });
      if (outcome.moved !== 'stay') {
        goToCard(outcome.nextIndex);
        return;
      }
    }
  };

  const paragraphs = topic.summary
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b border-[#E6E4DD] pb-4">
        <p className="text-[13px] font-medium text-[#585E5A] tabular-nums">
          {topic.sourceLabel} · {topic.terms.length} ta atama · {topic.flashcards.length} ta flashcard
        </p>
        <h1 className="max-w-3xl text-[26px] font-bold leading-[1.25] tracking-[-0.02em] text-[#1C1F1D] [text-wrap:balance]">
          {topic.title}
        </h1>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="space-y-4">
            <h2 className="text-lg font-bold tracking-[-0.01em] text-[#1C1F1D]">
              Qisqa konspekt
            </h2>
            <div className="space-y-4 text-[15px] leading-[1.65] text-[#2C312E]">
              {paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            {topic.keyPoints.length > 0 && (
              <div className="space-y-3 border-t border-[#E6E4DD] pt-4">
                <h3 className="text-sm font-semibold text-[#585E5A]">
                  Asosiy xulosalar
                </h3>
                <ul className="space-y-2.5">
                  {topic.keyPoints.map((point, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 text-[15px] leading-[1.55] text-[#2C312E]"
                    >
                      <span className="mt-0.5 text-[13px] font-bold text-[#1B4D3E] tabular-nums">
                        {String(index + 1).padStart(2, '0')}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="space-y-4 border-t border-[#E6E4DD] pt-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg font-bold tracking-[-0.01em] text-[#1C1F1D]">
                Asosiy atamalar
              </h2>
              <span className="text-[13px] font-medium text-[#585E5A] tabular-nums">
                {topic.terms.length} ta
              </span>
            </div>

            <dl className="divide-y divide-[#E6E4DD] border-t border-[#E6E4DD]">
              {topic.terms.map((item, idx) => (
                <div key={idx} className="space-y-1 py-4">
                  <dt className="text-[15px] font-bold text-[#1C1F1D]">
                    {item.term}
                  </dt>
                  <dd className="text-[15px] leading-[1.55] text-[#585E5A]">
                    {item.definition}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="space-y-6 border-t border-[#E6E4DD] pt-6 lg:sticky lg:top-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
          {cards.length > 0 && activeCard && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-[#E6E4DD] pb-3">
                <div>
                  <h2 className="text-lg font-bold tracking-[-0.01em] text-[#1C1F1D]">
                    Flashcardlar
                  </h2>
                  <p className="text-[13px] text-[#585E5A]">
                    Ochish uchun bosing, o'tkazish uchun suring
                  </p>
                </div>
                <span className="text-sm font-bold text-[#1B4D3E] tabular-nums">
                  {safeIndex + 1} / {cards.length}
                </span>
              </div>

              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                style={{
                  transform: `translateX(${dragOffsetX}px)`,
                  transition: isDragging ? 'none' : 'transform 180ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
                className="touch-pan-y select-none"
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!movedRef.current) {
                      setIsFlipped((prev) => !prev);
                    }
                  }}
                  aria-label={
                    isFlipped
                      ? "Kartaning savol tomonini ko'rish"
                      : "Kartaning javob tomonini ko'rish"
                  }
                  className={`flex min-h-[216px] w-full flex-col justify-between rounded-2xl border p-6 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] ${
                    isFlipped
                      ? 'border-[#C5D8D0] bg-[#EAF1EE]'
                      : 'border-[#E6E4DD] bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#585E5A]">
                    <span>{isFlipped ? 'Javob' : 'Savol'}</span>
                    <span className="inline-flex items-center gap-1.5 text-[#1B4D3E]">
                      <RotateCw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                      Aylantirish
                    </span>
                  </div>

                  <p className="my-4 text-base font-semibold leading-relaxed text-[#1C1F1D] sm:text-lg">
                    {isFlipped ? activeCard.back : activeCard.front}
                  </p>

                  <span className="text-xs text-[#787E7A]">
                    {isFlipped ? 'Oldingi tomonga qaytish' : "Javobni ko'rish uchun bosing"}
                  </span>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => goToCard(safeIndex - 1)}
                  disabled={safeIndex === 0}
                  aria-label="Oldingi flashcard"
                  className="inline-flex min-h-[48px] items-center gap-2 px-2 text-sm font-semibold text-[#1B4D3E] underline underline-offset-4 decoration-[#1B4D3E]/70 transition-colors hover:text-[#143B2F] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] disabled:cursor-not-allowed disabled:text-[#787E7A] disabled:no-underline disabled:opacity-50"
                >
                  <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  <span>Oldingi</span>
                </button>
                <button
                  type="button"
                  onClick={() => goToCard(safeIndex + 1)}
                  disabled={safeIndex >= cards.length - 1}
                  aria-label="Keyingi flashcard"
                  className="inline-flex min-h-[48px] items-center gap-2 px-2 text-sm font-semibold text-[#1B4D3E] underline underline-offset-4 decoration-[#1B4D3E]/70 transition-colors hover:text-[#143B2F] focus-visible:outline-2 focus-visible:outline-[#1B4D3E] disabled:cursor-not-allowed disabled:text-[#787E7A] disabled:no-underline disabled:opacity-50"
                >
                  <span>Keyingi</span>
                  <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          <div className="space-y-2 border-t border-[#E6E4DD] pt-4">
            <button
              type="button"
              onClick={onStartTest}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
            >
              <CheckSquare className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              <span>Testni boshlash</span>
            </button>

            <div className="flex justify-center">
              <button
                type="button"
                onClick={onOpenTutor}
                className="inline-flex min-h-[48px] items-center justify-center px-3 text-[15px] font-semibold text-[#1B4D3E] underline underline-offset-4 decoration-[#1B4D3E]/70 transition-colors hover:text-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
              >
                Ustozdan so'rash
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
