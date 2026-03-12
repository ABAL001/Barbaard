'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface DateNavigatorProps {
  currentDate: string; // YYYY-MM-DD
}

function formatDateNl(dateStr: string): string {
  const date = new Date(dateStr + 'T12:00:00');
  const months = [
    'januari', 'februari', 'maart', 'april', 'mei', 'juni',
    'juli', 'augustus', 'september', 'oktober', 'november', 'december'
  ];
  const days = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
}

function addDays(dateStr: string, days: number): string {
  const date = new Date(dateStr + 'T12:00:00');
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

function isToday(dateStr: string): boolean {
  return dateStr === new Date().toISOString().split('T')[0];
}

export default function DateNavigator({ currentDate }: DateNavigatorProps) {
  const router = useRouter();

  const goTo = (date: string) => {
    router.push(`/dag/${date}`);
  };

  return (
    <div className="sticky top-0 z-50">
      {/* Main navigation bar */}
      <div className="flex items-center justify-between px-2 py-3 bg-gradient-to-b from-brand to-brand-light text-white">
        {/* Previous day - Sara: groot touch target (48px) */}
        <button
          onClick={() => goTo(addDays(currentDate, -1))}
          className="w-12 h-12 flex items-center justify-center rounded-xl active:bg-white/10 transition-colors"
          aria-label="Vorige dag"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        {/* Date display - Vincent: betere typografie */}
        <div className="flex flex-col items-center">
          <span className="text-lg font-bold capitalize tracking-tight">
            {formatDateNl(currentDate)}
          </span>
          {!isToday(currentDate) && (
            <button
              onClick={() => goTo(new Date().toISOString().split('T')[0])}
              className="text-xs font-medium text-brand-gold mt-0.5 active:opacity-60 transition-opacity"
            >
              &#8592; Naar vandaag
            </button>
          )}
          {isToday(currentDate) && (
            <span className="text-[10px] font-medium text-brand-gold/70 uppercase tracking-widest">
              vandaag
            </span>
          )}
        </div>

        {/* Right side: next day + settings */}
        <div className="flex items-center">
          <button
            onClick={() => goTo(addDays(currentDate, 1))}
            className="w-12 h-12 flex items-center justify-center rounded-xl active:bg-white/10 transition-colors"
            aria-label="Volgende dag"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Sara: Quick-nav pills — groot genoeg om blind te tikken */}
      <div className="flex items-center gap-2 px-3 py-2 bg-brand-cream/80 border-b border-brand-gold/10">
        <Link
          href={`/maand/${currentDate.substring(0, 7)}`}
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/70 border border-brand-gold/15 text-brand-light/70 text-xs font-semibold active:bg-brand-gold/10 active:border-brand-gold/30 transition-colors"
        >
          <svg className="w-4 h-4 text-brand-gold/70" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
          </svg>
          Maandoverzicht
        </Link>
        <Link
          href="/setup"
          className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/70 border border-brand-gold/15 text-brand-light/70 text-xs font-semibold active:bg-brand-gold/10 active:border-brand-gold/30 transition-colors"
        >
          <svg className="w-4 h-4 text-brand-gold/70" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Google Agenda
        </Link>
      </div>
    </div>
  );
}
