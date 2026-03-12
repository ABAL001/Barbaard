'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface MonthNavigatorProps {
  currentMonth: string; // YYYY-MM
}

const MONTH_NAMES = [
  'januari', 'februari', 'maart', 'april', 'mei', 'juni',
  'juli', 'augustus', 'september', 'oktober', 'november', 'december',
];

function formatMonthNl(monthStr: string): string {
  const [year, month] = monthStr.split('-').map(Number);
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

function addMonths(monthStr: string, delta: number): string {
  const [year, month] = monthStr.split('-').map(Number);
  const d = new Date(year, month - 1 + delta, 1);
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
}

function getCurrentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}`;
}

export default function MonthNavigator({ currentMonth }: MonthNavigatorProps) {
  const router = useRouter();
  const isCurrentMonth = currentMonth === getCurrentMonth();

  const goTo = (month: string) => {
    router.push(`/maand/${month}`);
  };

  return (
    <div className="sticky top-0 z-50">
      {/* Main navigation bar */}
      <div className="flex items-center justify-between px-2 py-3 bg-gradient-to-b from-brand to-brand-light text-white">
        <button
          onClick={() => goTo(addMonths(currentMonth, -1))}
          className="w-12 h-12 flex items-center justify-center rounded-xl active:bg-white/10 transition-colors"
          aria-label="Vorige maand"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <div className="flex flex-col items-center">
          <span className="text-lg font-bold capitalize tracking-tight">
            {formatMonthNl(currentMonth)}
          </span>
          {!isCurrentMonth && (
            <button
              onClick={() => goTo(getCurrentMonth())}
              className="text-xs font-medium text-brand-gold mt-0.5 active:opacity-60 transition-opacity"
            >
              &#8592; Deze maand
            </button>
          )}
          {isCurrentMonth && (
            <span className="text-[10px] font-medium text-brand-gold/70 uppercase tracking-widest">
              maandoverzicht
            </span>
          )}
        </div>

        <button
          onClick={() => goTo(addMonths(currentMonth, 1))}
          className="w-12 h-12 flex items-center justify-center rounded-xl active:bg-white/10 transition-colors"
          aria-label="Volgende maand"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Sub bar */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-brand-cream/80 border-b border-brand-gold/10">
        <Link
          href={`/dag/${new Date().toISOString().split('T')[0]}`}
          className="flex items-center gap-1.5 text-[11px] text-brand-light/50 active:text-brand-light/80 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Dagweergave
        </Link>
      </div>
    </div>
  );
}
