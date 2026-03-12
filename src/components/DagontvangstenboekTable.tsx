'use client';

import { DaySummaryData } from '@/types';
import { formatPrice } from '@/lib/services';

interface DagontvangstenboekTableProps {
  days: DaySummaryData[];
  onDayClick: (date: string) => void;
}

const DAY_ABBR = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];

function formatDate(dateStr: string): { dd: string; day: string } {
  const d = new Date(dateStr + 'T12:00:00');
  return {
    dd: `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`,
    day: DAY_ABBR[d.getDay()],
  };
}

export default function DagontvangstenboekTable({ days, onDayClick }: DagontvangstenboekTableProps) {
  return (
    <div className="px-4 mt-4">
      {/* Tabel header — Nadia: verhoogd contrast van /30 naar /45 */}
      <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-brand-light/45 px-3 pb-2">
        <span className="w-16">Datum</span>
        <span className="flex-1">Omschrijving</span>
        <span className="w-18 text-right">Kas</span>
        <span className="w-18 text-right">BC</span>
        <span className="w-20 text-right">Totaal</span>
      </div>

      {/* Rijen */}
      <div className="space-y-0.5">
        {days.map((day, index) => {
          const { dd, day: dayName } = formatDate(day.date);

          if (day.isClosed) {
            return (
              <div
                key={day.date}
                className="flex items-center px-3 py-2 rounded-lg text-brand-light/25 animate-row-enter"
                style={{ animationDelay: `${index * 20}ms` }}
              >
                <span className="w-16 text-xs tabular-nums">
                  <span className="text-brand-light/30">{dayName}</span> {dd}
                </span>
                <span className="flex-1 text-xs italic">Gesloten</span>
                <span className="w-18 text-right text-xs">—</span>
                <span className="w-18 text-right text-xs">—</span>
                <span className="w-20 text-right text-xs">—</span>
              </div>
            );
          }

          return (
            <button
              key={day.date}
              onClick={() => onDayClick(day.date)}
              className="w-full flex items-center px-3 py-2.5 rounded-xl bg-white hover:bg-brand-cream/50 active:bg-brand-cream active:scale-[0.99] transition-all border border-transparent hover:border-brand-gold/10 animate-row-enter"
              style={{ animationDelay: `${index * 20}ms` }}
            >
              {/* Datum */}
              <span className="w-16 text-xs tabular-nums text-brand-light/60">
                <span className="font-semibold text-brand-light/80">{dayName}</span> {dd}
              </span>

              {/* Omschrijving */}
              <span className="flex-1 text-xs text-brand-light/70">
                {day.clientCount} klant{day.clientCount !== 1 ? 'en' : ''}
                {day.noShowCount > 0 && (
                  <span className="text-red-400 ml-1">
                    ({day.noShowCount} no-show)
                  </span>
                )}
              </span>

              {/* Kas */}
              <span className="w-18 text-right text-xs tabular-nums font-medium text-cash">
                {day.cashTotal > 0 ? formatPrice(day.cashTotal) : '—'}
              </span>

              {/* BC */}
              <span className="w-18 text-right text-xs tabular-nums font-medium text-bc">
                {day.bancontactTotal > 0 ? formatPrice(day.bancontactTotal) : '—'}
              </span>

              {/* Totaal */}
              <span className="w-20 text-right text-sm tabular-nums font-bold text-brand-light">
                {formatPrice(day.dayTotal)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
