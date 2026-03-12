'use client';

import { Transaction } from '@/types';
import { formatPrice } from '@/lib/services';

interface DayProgressProps {
  transactions: Transaction[];
}

export default function DayProgress({ transactions }: DayProgressProps) {
  const total = transactions.filter(t => t.status !== 'no_show').length;
  const done = transactions.filter(t => t.status === 'completed').length;
  const allDone = total > 0 && done === total;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;

  const dayTotal = transactions
    .filter(t => t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  if (transactions.length === 0) return null;

  // Liam: milestone markers op de progress bar
  const milestones = total >= 4
    ? [Math.round(total * 0.5)]
    : [];

  return (
    <div className="mx-4 mt-3 animate-fade-in-up">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-brand-light/70 uppercase tracking-wide">
            Voortgang
          </span>
          {allDone && (
            <span className="animate-celebrate inline-block text-sm" role="img" aria-label="Feest">{'\u{1F389}'}</span>
          )}
          {/* Liam: streak indicator bij halverwege of meer */}
          {!allDone && done > 0 && done >= Math.ceil(total / 2) && (
            <span className="animate-wiggle inline-flex items-center gap-0.5 text-xs font-bold text-streak bg-streak/10 px-1.5 py-0.5 rounded-full">
              {'\u{1F525}'} {done} op rij
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-brand-gold">
            {done}/{total} klanten
          </span>
          {dayTotal > 0 && (
            <span className="text-xs font-semibold text-brand-light/60 tabular-nums">
              {formatPrice(dayTotal)}
            </span>
          )}
        </div>
      </div>

      {/* Progress bar — Ruben: soepelere animatie + Liam: milestone dots */}
      <div className="relative h-2.5 bg-brand-cream rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out animate-progress ${
            allDone
              ? 'bg-gradient-to-r from-brand-gold via-amber-400 to-brand-gold'
              : 'bg-gradient-to-r from-brand-gold/60 to-brand-gold'
          }`}
          style={{ width: `${percent}%` }}
          role="progressbar"
          aria-valuenow={done}
          aria-valuemin={0}
          aria-valuemax={total}
        />
        {/* Liam: halverwege milestone markering */}
        {milestones.map(m => (
          <div
            key={m}
            className="absolute top-0 bottom-0 w-0.5 bg-brand-light/15"
            style={{ left: `${Math.round((m / total) * 100)}%` }}
            aria-hidden="true"
          />
        ))}
      </div>

      {allDone && (
        <p className="text-center text-sm font-semibold text-brand-gold mt-2 animate-fade-in-up">
          Top gedaan! Alle klanten afgewerkt {'\u2728'}
        </p>
      )}
    </div>
  );
}
