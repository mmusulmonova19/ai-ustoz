import { useEffect, useState } from 'react';
import { BarChart2, BookOpen, CheckSquare, Home } from 'lucide-react';
import type { AppTab } from '../types/study';

interface BottomNavProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
}

const ITEMS: Array<{
  id: AppTab;
  label: string;
  Icon: typeof Home;
}> = [
  { id: 'home', label: 'Bosh sahifa', Icon: Home },
  { id: 'topic', label: 'Mavzu', Icon: BookOpen },
  { id: 'test', label: 'Test', Icon: CheckSquare },
  { id: 'results', label: 'Natija', Icon: BarChart2 },
];

export function BottomNav({ activeTab, onSelectTab }: BottomNavProps) {
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateKeyboardState = () => {
      const vv = window.visualViewport;
      const viewportShrunk = vv ? window.innerHeight - vv.height > 140 : false;
      const activeEl = document.activeElement;
      const isTextFocused =
        activeEl instanceof HTMLInputElement ||
        activeEl instanceof HTMLTextAreaElement;
      setKeyboardOpen(viewportShrunk && isTextFocused);
    };

    const handleFocusChange = () => {
      window.setTimeout(updateKeyboardState, 80);
    };

    window.visualViewport?.addEventListener('resize', updateKeyboardState);
    window.addEventListener('focusin', handleFocusChange);
    window.addEventListener('focusout', handleFocusChange);

    return () => {
      window.visualViewport?.removeEventListener('resize', updateKeyboardState);
      window.removeEventListener('focusin', handleFocusChange);
      window.removeEventListener('focusout', handleFocusChange);
    };
  }, []);

  if (keyboardOpen) {
    return null;
  }

  return (
    <nav
      aria-label="Pastki menyu"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E6E4DD] bg-[#FAF9F6] pb-safe md:hidden"
    >
      <div className="grid grid-cols-4">
        {ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1B4D3E] ${
                isActive
                  ? 'font-semibold text-[#1B4D3E]'
                  : 'font-medium text-[#585E5A] hover:text-[#1C1F1D]'
              }`}
            >
              <Icon
                className="h-5 w-5 shrink-0"
                strokeWidth={isActive ? 2.25 : 1.75}
                aria-hidden="true"
              />
              <span className="max-w-full truncate whitespace-nowrap">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
