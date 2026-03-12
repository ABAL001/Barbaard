'use client';

import { use } from 'react';
import { useRouter } from 'next/navigation';
import MonthNavigator from '@/components/MonthNavigator';
import DagontvangstenboekTable from '@/components/DagontvangstenboekTable';
import MonthTotals from '@/components/MonthTotals';
import KasboekSection from '@/components/KasboekSection';
import PdfExportButton from '@/components/PdfExportButton';
import { useMonthTransactions } from '@/hooks/useMonthTransactions';
import { useSwipeNavigation } from '@/hooks/useSwipeNavigation';

function addMonths(monthStr: string, delta: number): string {
  const [year, month] = monthStr.split('-').map(Number);
  const d = new Date(year, month - 1 + delta, 1);
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}`;
}

export default function MaandPage({ params }: { params: Promise<{ month: string }> }) {
  const { month } = use(params);
  const router = useRouter();
  const { summary, loading } = useMonthTransactions(month);

  const swipeRef = useSwipeNavigation({
    onSwipeLeft: () => router.push(`/maand/${addMonths(month, 1)}`),
    onSwipeRight: () => router.push(`/maand/${addMonths(month, -1)}`),
  });

  const handleDayClick = (date: string) => {
    router.push(`/dag/${date}`);
  };

  return (
    <div ref={swipeRef} className="min-h-screen bg-brand-cream pb-8 animate-page-enter">
      <MonthNavigator currentMonth={month} />

      {/* Ruben: skeleton loading i.p.v. spinner */}
      {loading && (
        <div className="px-4 pt-6 space-y-3">
          {/* Section header skeleton */}
          <div className="skeleton h-3 w-32 mb-3" />
          {/* Table header skeleton */}
          <div className="flex gap-2 px-3 mb-2">
            <div className="skeleton h-2.5 w-12" />
            <div className="skeleton h-2.5 flex-1" />
            <div className="skeleton h-2.5 w-12" />
            <div className="skeleton h-2.5 w-12" />
            <div className="skeleton h-2.5 w-14" />
          </div>
          {/* Row skeletons */}
          {[1, 2, 3, 4, 5, 6, 7].map(i => (
            <div key={i} className="flex items-center gap-2 px-3 py-2.5 bg-white rounded-xl">
              <div className="skeleton h-3.5 w-14" />
              <div className="skeleton h-3.5 flex-1" />
              <div className="skeleton h-3.5 w-12" />
              <div className="skeleton h-3.5 w-12" />
              <div className="skeleton h-4 w-16" />
            </div>
          ))}
          {/* Kasboek skeleton */}
          <div className="skeleton h-12 w-full rounded-2xl mt-4" />
          {/* Totals skeleton */}
          <div className="skeleton h-44 w-full rounded-2xl mt-4" />
        </div>
      )}

      {!loading && summary && (
        <>
          {/* Dagontvangstenboek — Vincent: warmere section header */}
          <div className="mt-2">
            <div className="px-4 pt-4 pb-1">
              <h2 className="text-[11px] font-bold uppercase tracking-widest text-brand-light/50">
                Dagontvangstenboek
              </h2>
            </div>
            <DagontvangstenboekTable
              days={summary.days}
              onDayClick={handleDayClick}
            />
          </div>

          {/* Kasboek */}
          <KasboekSection days={summary.days} />

          {/* Maandtotalen */}
          <MonthTotals summary={summary} />

          {/* PDF Export */}
          <PdfExportButton summary={summary} />

          {/* Lege ruimte onderaan (voor floating button) */}
          <div className="h-20" />
        </>
      )}

      {/* Empty state — Nadia: beter contrast */}
      {!loading && !summary && (
        <div className="flex flex-col items-center justify-center py-20">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-3 shadow-sm">
            <svg className="w-8 h-8 text-brand-gold/50" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-brand-light/50">Geen data voor deze maand</p>
        </div>
      )}
    </div>
  );
}
