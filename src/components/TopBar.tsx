import { MessageSquare, WifiOff } from 'lucide-react';
import type { AppTab } from '../types/study';

interface TopBarProps {
  activeTab: AppTab;
  hasTopic: boolean;
  isOffline: boolean;
  onSelectTab: (tab: AppTab) => void;
  onOpenTutor: () => void;
  onLoadSample: () => void;
}

const NAV_ITEMS: Array<{ id: AppTab; label: string }> = [
  { id: 'home', label: 'Bosh sahifa' },
  { id: 'topic', label: 'Mavzu' },
  { id: 'test', label: 'Test' },
  { id: 'results', label: 'Natija' },
];

export function TopBar({
  activeTab,
  hasTopic,
  isOffline,
  onSelectTab,
  onOpenTutor,
  onLoadSample,
}: TopBarProps) {
  return (
    <header className="border-b border-[#E6E4DD] bg-[#FAF9F6]">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="inline-flex min-h-[48px] shrink-0 items-center text-left text-lg font-bold tracking-tight text-[#1C1F1D] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
        >
          AI Ustoz
        </button>

        <nav
          aria-label="Asosiy menyu"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex min-h-[48px] shrink-0 items-center border-b-2 px-1 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E] ${
                  isActive
                    ? 'border-[#1B4D3E] font-semibold text-[#1B4D3E]'
                    : 'border-transparent text-[#585E5A] hover:text-[#1C1F1D]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {hasTopic ? (
            <button
              type="button"
              onClick={onOpenTutor}
              className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl bg-[#1B4D3E] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap transition-colors hover:bg-[#143B2F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
            >
              <MessageSquare className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Ustozdan so'rash</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex min-h-[48px] shrink-0 items-center rounded-xl border border-[#C5D8D0] bg-[#EAF1EE] px-4 py-2 text-sm font-semibold text-[#1B4D3E] whitespace-nowrap transition-colors hover:bg-[#DDE9E4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B4D3E]"
            >
              Namuna mavzu
            </button>
          )}
        </div>
      </div>

      {isOffline && (
        <div
          role="status"
          aria-live="polite"
          className="border-t border-[#FECDCA] bg-[#FEF3F2] px-4 py-3 text-sm text-[#B42318]"
        >
          <div className="mx-auto flex max-w-5xl items-center gap-2.5 sm:px-2 lg:px-4">
            <WifiOff className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
            <span>
              Internet aloqasi yo'q. Saqlangan mavzular va testlarni ko'rishingiz mumkin, lekin yangi tahlil uchun tarmoq kerak.
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
