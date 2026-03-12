'use client';

import { Transaction } from '@/types';
import { formatPrice } from '@/lib/services';
import { useCountUp } from '@/hooks/useCountUp';

interface DaySummaryProps {
  transactions: Transaction[];
}

export default function DaySummary({ transactions }: DaySummaryProps) {
  const completed = transactions.filter(t => t.status === 'completed');
  const noShows = transactions.filter(t => t.status === 'no_show');

  const cashTotal = completed
    .filter(t => t.payment_method === 'cash')
    .reduce((sum, t) => sum + t.amount, 0);

  const bcTotal = completed
    .filter(t => t.payment_method === 'bancontact')
    .reduce((sum, t) => sum + t.amount, 0);

  const effectief = cashTotal + bcTotal;

  // Verwacht = effectief + wat no-shows zouden hebben betaald
  const noShowTotal = noShows.reduce((sum, t) => sum + t.amount, 0);
  const verwacht = effectief + noShowTotal;
  const hasNoShows = noShows.length > 0;

  const animatedTotal = useCountUp(effectief, 600);

  if (completed.length === 0 && noShows.length === 0) return null;

  return (
    <div className="sticky bottom-0 bg-white/95 backdrop-blur-sm border-t border-brand-gold/10 px-4 py-3 shadow-[0_-4px_20px_rgba(44,24,16,0.06)]">
      {/* Kas + Bancontact rij */}
      <div className="flex items-center gap-4 text-sm">
        <div className="flex-1 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cash flex-shrink-0" aria-hidden="true" />
          <span className="text-brand-light/60 text-xs">Kas</span>
          <span className="font-bold text-cash ml-auto tabular-nums">{formatPrice(cashTotal)}</span>
        </div>

        <div className="w-px h-6 bg-brand-gold/20" aria-hidden="true" />

        <div className="flex-1 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-bc flex-shrink-0" aria-hidden="true" />
          <span className="text-brand-light/60 text-xs">Bancontact</span>
          <span className="font-bold text-bc ml-auto tabular-nums">{formatPrice(bcTotal)}</span>
        </div>
      </div>

      {/* Totaal effectief */}
      <div className="flex justify-between items-center mt-2 pt-2 border-t border-brand-gold/10">
        <span className="font-bold text-brand-light text-sm">
          {hasNoShows ? 'Effectief' : 'Dag totaal'}
        </span>
        <span className="font-extrabold text-brand-light text-xl tabular-nums">
          {formatPrice(animatedTotal)}
        </span>
      </div>

      {/* Verwacht totaal — alleen als er no-shows zijn */}
      {hasNoShows && (
        <div className="flex justify-between items-center mt-1">
          <span className="text-brand-light/50 text-xs">
            Verwacht <span className="text-brand-light/40">({noShows.length} no-show{noShows.length > 1 ? 's' : ''})</span>
          </span>
          <span className="text-brand-light/50 text-sm font-semibold tabular-nums line-through">
            {formatPrice(verwacht)}
          </span>
        </div>
      )}
    </div>
  );
}
