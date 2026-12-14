import { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  XCircle,
} from 'lucide-react';
import type {
  QuizAnswerRecord,
  TestResult,
  TopicMaterial,
} from '../types/study';
import { evaluateTestSession } from '../utils/studyLogic';

interface TestViewProps {
  topic: TopicMaterial | null;
  onCompleteTest: (result: TestResult) => void;
  onOpenTutor: () => void;
  onGoHome: () => void;
  onLoadSample: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function TestView({
  topic,
  onCompleteTest,
  onOpenTutor,
  onGoHome,
  onLoadSample,
}: TestViewProps) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<QuizAnswerRecord[]>([]);

  if (!topic || topic.questions.length === 0) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-8 text-center">
        <CheckSquare
          className="mx-auto h-8 w-8 text-[#585E5A]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h1 className="text-[26px] font-bold leading-[1.25] tracking-[-0.02em] text-[#1C1F1D]">
          Test uchun mavzu kerak
        </h1>
        <p className="text-[15px] leading-[1.6] text-[#585E5A]">
          10 ta savoldan iborat testni boshlash uchun avval ma'ruza yuklang yoki namuna mavzuni tanlang.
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

  const questions = topic.questions;
  const totalCount = questions.length;
  const safeIndex = Math.min(questionIndex, totalCount - 1);
  const currentQuestion = questions[safeIndex];
  const hasAnswered = selectedOption !== null;
  const isCorrect = selectedOption === currentQuestion.correctIndex;
  const progressPercent = Math.round(
    ((safeIndex + (hasAnswered ? 1 : 0)) / totalCount) * 100
  );

  const handleSelectOption = (optionIndex: number) => {
    if (hasAnswered) return;
    setSelectedOption(optionIndex);
  };

  const handleNext = () => {
    if (selectedOption === null) return;

    const record: QuizAnswerRecord = {
      questionId: currentQuestion.id,
      subtopic: currentQuestion.subtopic,
      selectedIndex: selectedOption,
      correctIndex: currentQuestion.correctIndex,
      isCorrect: selectedOption === currentQuestion.correctIndex,
    };

    const nextAnswers = [...answers, record];

    if (safeIndex + 1 >= totalCount) {
      const result = evaluateTestSession({
        topicId: topic.id,
        topicTitle: topic.title,
        questions,
        answers: nextAnswers,
      });
      setQuestionIndex(0);
      setSelectedOption(null);
      setAnswers([]);
      onCompleteTest(result);
      return;
    }

    setAnswers(nextAnswers);
    setQuestionIndex(safeIndex + 1);
    setSelectedOption(null);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header className="space-y-2.5">
        <div className="flex items-center justify-between gap-4 text-[13px]">
          <span className="truncate font-semibold text-[#585E5A]">
            {currentQuestion.subtopic}
          </span>
          <span className="shrink-0 font-bold text-[#1B4D3E] tabular-nums">
            Savol {safeIndex + 1} / {totalCount}
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={safeIndex + 1}
          aria-valuemin={1}
          aria-valuemax={totalCount}
          aria-label="Test jarayoni"
          className="h-1.5 w-full overflow-hidden rounded-full bg-[#E6E4DD]"
        >
          <div
            className="h-full rounded-full bg-[#1B4D3E] transition-[width] duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <section className="space-y-3.5">
        <h1 className="text-[20px] font-bold leading-[1.3] tracking-[-0.015em] text-[#1C1F1D] sm:text-[26px]">
          {currentQuestion.question}
        </h1>

        <div className="space-y-2.5" role="radiogroup" aria-label="Javob variantlari">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedOption === idx;
            const isOptionCorrect = idx === currentQuestion.correctIndex;

            let optionStyle =
              'border-[#DDDAD0] bg-white text-[#1C1F1D] hover:border-[#1B4D3E] hover:bg-[#EAF1EE]/40';
            if (hasAnswered) {
              if (isOptionCorrect) {
                optionStyle =
                  'border-[#1B4D3E] bg-[#EAF1EE] text-[#1C1F1D] font-semibold';
              } else if (isSelected && !isOptionCorrect) {
                optionStyle =
                  'border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]';
              } else {
                optionStyle =
                  'border-[#E6E4DD] bg-white/70 text-[#787E7A] opacity-75';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                role="radio"
                aria-checked={isSelected}
                disabled={hasAnswered}
                onClick={() => handleSelectOption(idx)}
                className={`flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left text-[15px] leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] ${optionStyle}`}
              >
                <span className="flex items-start gap-2.5">
                  <span className="mt-0.5 shrink-0 font-bold text-[#585E5A] tabular-nums">
                    {OPTION_LETTERS[idx] ?? idx + 1}.
                  </span>
                  <span>{option}</span>
                </span>

                {hasAnswered && isOptionCorrect && (
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-[#1B4D3E]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
                {hasAnswered && isSelected && !isOptionCorrect && (
                  <XCircle
                    className="h-5 w-5 shrink-0 text-[#B42318]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {hasAnswered && (
          <div
            role="status"
            aria-live="polite"
            className={`space-y-1 border-y px-3 py-3 text-[14px] ${
              isCorrect
                ? 'border-[#C5D8D0] bg-[#EAF1EE]/60 text-[#1C1F1D]'
                : 'border-[#FECDCA] bg-[#FEF3F2] text-[#1C1F1D]'
            }`}
          >
            <div className="flex items-center gap-2 text-sm font-bold">
              {isCorrect ? (
                <>
                  <CheckCircle2
                    className="h-5 w-5 shrink-0 text-[#1B4D3E]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="text-[#1B4D3E]">To'g'ri javob</span>
                </>
              ) : (
                <>
                  <XCircle
                    className="h-5 w-5 shrink-0 text-[#B42318]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <span className="text-[#B42318]">Noto'g'ri — Xato izohi</span>
                </>
              )}
            </div>
            <p className="leading-[1.5] text-[#2C312E]">
              {currentQuestion.explanation}
            </p>
          </div>
        )}
      </section>

      <div className="space-y-1.5 pt-1">
        <button
          type="button"
          onClick={handleNext}
          disabled={!hasAnswered}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] disabled:cursor-not-allowed disabled:bg-[#D5D8D6] disabled:text-[#585E5A]"
        >
          <span>
            {safeIndex + 1 >= totalCount ? "Natijani ko'rish" : 'Keyingi savol'}
          </span>
          <ArrowRight className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={onOpenTutor}
            className="inline-flex min-h-[48px] items-center justify-center px-3 text-[15px] font-semibold text-[#1B4D3E] underline underline-offset-4 decoration-[#1B4D3E]/70 transition-colors hover:text-[#143B2F] focus-visible:outline-2 focus-visible:outline-[#1B4D3E]"
          >
            Ustozdan so'rash
          </button>
        </div>
      </div>
    </div>
  );
}
