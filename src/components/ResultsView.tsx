import {
  AlertCircle,
  BarChart2,
  BookOpen,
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
      <div className="mx-auto max-w-lg rounded-2xl border border-[#E6E4DD] bg-white p-8 text-center">
        <BarChart2
          className="mx-auto mb-4 h-8 w-8 text-[#585E5A]"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <h1 className="text-xl font-bold text-[#1C1F1D]">
          Hali test natijasi yo'q
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#585E5A]">
          Natija, zaif mavzular va takrorlash rejasini ko'rish uchun avval 10 savolli testni yakunlang.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          {activeTopic ? (
            <button
              type="button"
              onClick={onRetryTest}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#1B4D3E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#143B2F]"
            >
              Testni boshlash
            </button>
          ) : (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#1B4D3E] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#143B2F]"
            >
              Namuna mavzu
            </button>
          )}
          <button
            type="button"
            onClick={onGoHome}
            className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-5 py-3 text-sm font-semibold text-[#1C1F1D] transition-colors hover:bg-[#F3F2EE]"
          >
            Bosh sahifaga o'tish
          </button>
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
    <div className="space-y-8">
      <header className="space-y-2 border-b border-[#E6E4DD] pb-6">
        <p className="text-xs font-medium text-[#585E5A] tabular-nums">
          Test natijasi · {formatShortUzDate(latestResult.completedAt)}
        </p>
        <h1 className="max-w-3xl text-2xl font-bold tracking-tight text-[#1C1F1D] [text-wrap:balance] sm:text-3xl">
          {latestResult.topicTitle}
        </h1>
      </header>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <section className="space-y-4 rounded-2xl border border-[#E6E4DD] bg-white p-6">
            <p className="text-sm font-semibold text-[#585E5A]">Umumiy ball</p>
            <div className="flex items-baseline gap-3">
              <span className="text-4xl font-bold tracking-tight text-[#1B4D3E] tabular-nums">
                {latestResult.correctCount} / {latestResult.totalCount}
              </span>
              <span className="text-lg font-semibold text-[#585E5A] tabular-nums">
                ({latestResult.percentage}%)
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#1C1F1D]">
              {summaryMessage}
            </p>
          </section>

          <section className="space-y-4 rounded-2xl border border-[#E6E4DD] bg-white p-6">
            <h2 className="text-lg font-bold text-[#1C1F1D]">Zaif mavzular</h2>
            {latestResult.weakSubtopics.length === 0 ? (
              <div className="flex items-start gap-3 text-sm text-[#1B4D3E]">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="leading-relaxed">
                  Barcha kichik bo'limlar bo'yicha javoblaringiz to'g'ri chiqdi.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[#E6E4DD]">
                {latestResult.weakSubtopics.map((item) => (
                  <li
                    key={item.subtopic}
                    className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <AlertCircle
                        className="h-4 w-4 shrink-0 text-[#B42318]"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span className="truncate text-sm font-semibold text-[#1C1F1D]">
                        {item.subtopic}
                      </span>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[#B42318] tabular-nums">
                      {item.wrongCount} / {item.totalCount} ta xato
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={onRetryTest}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1B4D3E] px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
            >
              <RotateCcw className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
              <span>Yana urinib ko'ring</span>
            </button>
            {activeTopic && (
              <button
                type="button"
                onClick={onBackToTopic}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-[#E6E4DD] bg-white px-6 py-3 text-base font-semibold text-[#1C1F1D] transition-colors hover:bg-[#F3F2EE] focus-visible:outline-2 focus-visible:outline-[#1B4D3E]"
              >
                <BookOpen className="h-5 w-5 text-[#1B4D3E]" strokeWidth={1.75} aria-hidden="true" />
                <span>Mavzuga qaytish</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-8 lg:col-span-7">
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#1C1F1D]">
              Takrorlash rejasi
            </h2>
            <ol className="divide-y divide-[#E6E4DD] rounded-2xl border border-[#E6E4DD] bg-white">
              {latestResult.reviewPlan.map((step, index) => (
                <li key={index} className="space-y-1.5 p-5">
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-xs font-bold text-[#1B4D3E] tabular-nums">
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    <h3 className="text-base font-bold text-[#1C1F1D]">
                      {step.title}
                    </h3>
                  </div>
                  <p className="pl-7 text-sm leading-relaxed text-[#585E5A]">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {pastAttempts.length > 0 && (
            <section className="space-y-4 border-t border-[#E6E4DD] pt-6">
              <h2 className="text-base font-bold text-[#1C1F1D]">
                Avvalgi natijalar
              </h2>
              <ul className="divide-y divide-[#E6E4DD] rounded-2xl border border-[#E6E4DD] bg-white">
                {pastAttempts.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-4 px-5 py-3.5 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#1C1F1D]">
                        {item.topicTitle}
                      </p>
                      <p className="text-xs text-[#787E7A]">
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
