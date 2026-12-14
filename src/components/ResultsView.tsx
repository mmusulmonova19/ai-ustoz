import {
  AlertCircle,
  BarChart2,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import type { TestResult, TopicMaterial } from '../types/study';
import { formatShortUzDate } from '../utils/studyLogic';

interface ResultsViewProps {
  latestResult: TestResult | null;
  allResults: TestResult[];
  activeTopic: TopicMaterial | null;
  onRetryTest: () => void;
  onBackToTopic: () => void;
  onGoHome: () => void;
  onLoadSample: () => void;
}

export function ResultsView({
  latestResult,
  allResults,
  activeTopic,
  onRetryTest,
  onBackToTopic,
  onGoHome,
  onLoadSample,
}: ResultsViewProps) {
  if (!latestResult) {
    return (
      <div className="mx-auto max-w-lg space-y-4 py-8 text-center">
        <BarChart2
          className="mx-auto h-8 w-8 text-[#585E5A]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h1 className="text-[26px] font-bold leading-[1.25] tracking-[-0.02em] text-[#1C1F1D]">
          Hali test natijasi yo'q
        </h1>
        <p className="text-[15px] leading-[1.6] text-[#585E5A]">
          Natija, zaif mavzular va takrorlash rejasini ko'rish uchun avval 10 savolli testni yakunlang.
        </p>
        <div className="space-y-2 pt-2">
          {activeTopic ? (
            <button
              type="button"
              onClick={onRetryTest}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#1B4D3E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143B2F]"
            >
              Testni boshlash
            </button>
          ) : (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#1B4D3E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143B2F]"
            >
              Namuna mavzu
            </button>
          )}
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

  let summaryMessage = "Mavzuni qayta o'qib chiqish foydali bo'ladi.";
  if (latestResult.percentage >= 80) {
    summaryMessage = "Mavzuni yaxshi o'zlashtirdingiz.";
  } else if (latestResult.percentage >= 50) {
    summaryMessage = "Asosiy qismlar tushunarli, xato bo'lgan bo'limlarni takrorlang.";
  }

  const pastAttempts = allResults
    .filter((item) => item.id !== latestResult.id)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <header className="space-y-2 border-b border-[#E6E4DD] pb-4">
        <p className="text-[13px] font-medium text-[#585E5A] tabular-nums">
          Test natijasi · {formatShortUzDate(latestResult.completedAt)}
        </p>
        <h1 className="max-w-3xl text-[26px] font-bold leading-[1.25] tracking-[-0.02em] text-[#1C1F1D] [text-wrap:balance]">
          {latestResult.topicTitle}
        </h1>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <section className="space-y-3 border-b border-[#E6E4DD] pb-6">
            <p className="text-sm font-semibold text-[#585E5A]">Umumiy ball</p>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold tracking-tight text-[#1B4D3E] tabular-nums">
                {latestResult.correctCount} / {latestResult.totalCount}
              </span>
              <span className="text-lg font-semibold text-[#585E5A] tabular-nums">
                ({latestResult.percentage}%)
              </span>
            </div>
            <p className="text-[15px] leading-[1.55] text-[#2C312E]">
              {summaryMessage}
            </p>
          </section>

          <section className="space-y-3 border-b border-[#E6E4DD] pb-6">
            <h2 className="text-lg font-bold tracking-[-0.01em] text-[#1C1F1D]">
              Zaif mavzular
            </h2>
            {latestResult.weakSubtopics.length === 0 ? (
              <div className="flex items-start gap-2.5 text-[15px] text-[#1B4D3E]">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="leading-[1.55]">
                  Barcha kichik bo'limlar bo'yicha javoblaringiz to'g'ri chiqdi.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E6E4DD]">
                {latestResult.weakSubtopics.map((item) => (
                  <li
                    key={item.subtopic}
                    className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <AlertCircle
                        className="h-4 w-4 shrink-0 text-[#B42318]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="truncate text-[15px] font-semibold text-[#1C1F1D]">
                        {item.subtopic}
                      </span>
                    </div>
                    <span className="shrink-0 text-[13px] font-semibold text-[#B42318] tabular-nums">
                      {item.wrongCount} / {item.totalCount} ta xato
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="space-y-2">
            <button
              type="button"
              onClick={onRetryTest}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
            >
              <RotateCcw className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              <span>Yana urinib ko'ring</span>
            </button>
            {activeTopic && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={onBackToTopic}
                  className="inline-flex min-h-[48px] items-center justify-center px-3 text-[15px] font-semibold text-[#1B4D3E] underline underline-offset-4 decoration-[#1B4D3E]/70 transition-colors hover:text-[#143B2F] focus-visible:outline-2 focus-visible:outline-[#1B4D3E]"
                >
                  Mavzuga qaytish
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-7 lg:border-l lg:border-[#E6E4DD] lg:pl-6">
          <section className="space-y-3">
            <h2 className="text-lg font-bold tracking-[-0.01em] text-[#1C1F1D]">
              Takrorlash rejasi
            </h2>
            <ol className="divide-y divide-[#E6E4DD] border-t border-[#E6E4DD]">
              {latestResult.reviewPlan.map((step, index) => (
                <li key={index} className="space-y-1 py-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-[13px] font-bold text-[#1B4D3E] tabular-nums">
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="text-[15px] font-bold text-[#1C1F1D]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="pl-7 text-[14px] leading-[1.55] text-[#585E5A]">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {pastAttempts.length > 0 && (
            <section className="space-y-3 border-t border-[#E6E4DD] pt-6">
              <h2 className="text-base font-bold text-[#1C1F1D]">
                Avvalgi natijalar
              </h2>
              <ul className="divide-y divide-[#E6E4DD] border-t border-[#E6E4DD]">
                {pastAttempts.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-4 py-3 text-[14px]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#1C1F1D]">
                        {item.topicTitle}
                      </p>
                      <p className="text-[12px] text-[#585E5A]">
                        {formatShortUzDate(item.completedAt)}
                      </p>
                    </div>
                    <span className="shrink-0 font-bold text-[#1C1F1D] tabular-nums">
                      {item.correctCount} / {item.totalCount} ({item.percentage}%)
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
