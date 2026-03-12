'use client';

import { MonthSummaryData } from '@/types';
import { formatPrice } from '@/lib/services';
import { useCountUp } from '@/hooks/useCountUp';

interface MonthTotalsProps {
  summary: MonthSummaryData;
}

export default function MonthTotals({ summary }: MonthTotalsProps) {
  const animatedCash = useCountUp(summary.totalCash, 700);
  const animatedBc = useCountUp(summary.totalBancontact, 700);
  const animatedTotal = useCountUp(summary.grandTotal, 800);

  const avgPerDay = summary.workingDays > 0
    ? Math.round(summary.grandTotal / summary.workingDays)
    : 0;

  return (
    <div className="mx-4 mt-6 bg-white rounded-2xl border border-brand-gold/10 shadow-lg shadow-brand/5 overflow-hidden animate-card-in">
      {/* Header — Vincent: warmere gradient + Nadia: beter contrast */}
      <div className="px-4 py-3 bg-gradient-to-r from-brand-cream/60 to-brand-gold/10 border-b border-brand-gold/15">
        <h3 className="text-[11px] font-bold uppercase tracking-widest text-brand-light/55">
          Maandtotalen
        </h3>
      </div>

      <div className="px-4 py-3 space-y-2">
        {/* Kas totaal — Nadia: aria-hidden decoratie */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-cash" aria-hidden="true" />
            <span className="text-sm text-brand-light/70">Kas</span>
          </div>
          <span className="font-bold text-cash tabular-nums">{formatPrice(animatedCash)}</span>
        </div>

        {/* BC totaal */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-bc" aria-hidden="true" />
            <span className="text-sm text-brand-light/70">Bancontact</span>
          </div>
          <span className="font-bold text-bc tabular-nums">{formatPrice(animatedBc)}</span>
        </div>

        {/* Totaal effectief */}
        <div className="border-t border-brand-gold/10 pt-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-brand-light">
              {summary.totalNoShows > 0 ? 'Effectief' : 'Maand totaal'}
            </span>
            <span className="font-extrabold text-brand-light text-2xl tabular-nums">
              {formatPrice(animatedTotal)}
            </span>
          </div>
        </div>

        {/* Verwacht — alleen bij no-shows */}
        {summary.totalNoShows > 0 && (
          <div className="flex justify-between items-center">
            <span className="text-xs text-brand-light/50">
              Verwacht <span className="text-brand-light/40">({summary.totalNoShows} no-show{summary.totalNoShows > 1 ? 's' : ''})</span>
            </span>
            <span className="text-sm font-semibold text-brand-light/50 tabular-nums line-through">
              {formatPrice(summary.totalCorrected)}
            </span>
          </div>
        )}

        {/* Statistieken — Vincent: warmere weergave + Nadia: beter contrast */}
        <div className="border-t border-brand-gold/15 pt-3 flex gap-3">
          <div className="flex-1 text-center bg-brand-cream/40 rounded-lg py-1.5">
            <span className="block text-sm font-bold text-brand-light">{summary.workingDays}</span>
            <span className="text-[10px] text-brand-light/50 font-medium">werkdagen</span>
          </div>
          <div className="flex-1 text-center bg-brand-cream/40 rounded-lg py-1.5">
            <span className="block text-sm font-bold text-brand-light">{summary.totalClients}</span>
            <span className="text-[10px] text-brand-light/50 font-medium">klanten</span>
          </div>
          <div className="flex-1 text-center bg-brand-cream/40 rounded-lg py-1.5">
            <span className="block text-sm font-bold text-brand-gold">{formatPrice(avgPerDay)}</span>
            <span className="text-[10px] text-brand-light/50 font-medium">gem./dag</span>
          </div>
        </div>
      </div>
    </div>
  );
}
