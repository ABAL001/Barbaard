'use client';

import { useRouter } from 'next/navigation';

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
    <div className="flex items-center justify-between px-4 py-3 bg-brand text-white sticky top-0 z-50">
      <button
        onClick={() => goTo(addDays(currentDate, -1))}
        className="p-2 -m-2 active:opacity-60"
        aria-label="Vorige dag"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      <div className="flex flex-col items-center">
        <span className="text-lg font-semibold capitalize">
          {formatDateNl(currentDate)}
        </span>
        {!isToday(currentDate) && (
          <button
            onClick={() => goTo(new Date().toISOString().split('T')[0])}
            className="text-xs text-brand-gold mt-0.5 active:opacity-60"
          >
            Naar vandaag
          </button>
        )}
      </div>

      <button
        onClick={() => goTo(addDays(currentDate, 1))}
        className="p-2 -m-2 active:opacity-60"
        aria-label="Volgende dag"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
