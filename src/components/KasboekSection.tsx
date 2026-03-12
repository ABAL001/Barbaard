'use client';

import { useState } from 'react';
import { DaySummaryData } from '@/types';
import { formatPrice } from '@/lib/services';

interface KasboekSectionProps {
  days: DaySummaryData[];
  beginSaldo?: number; // eurocenten, default 0
}

const DAY_ABBR = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];

export default function KasboekSection({ days, beginSaldo = 0 }: KasboekSectionProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Alleen dagen met kas-ontvangsten
  const cashDays = days.filter(d => d.cashTotal > 0);
  if (cashDays.length === 0) return null;

  // Lopend saldo berekenen
  let balance = beginSaldo;
  const entries = cashDays.map(day => {
    balance += day.cashTotal;
    const d = new Date(day.date + 'T12:00:00');
    return {
      date: day.date,
      dd: `${d.getDate().toString().padStart(2, '0')}/${(d.getMonth() + 1).toString().padStart(2, '0')}`,
      dayName: DAY_ABBR[d.getDay()],
      cashIn: day.cashTotal,
      balance,
    };
  });

  const eindSaldo = balance;

  return (
    <div className="mx-4 mt-4">
      {/* Toggle button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-white rounded-2xl border border-brand-gold/10 shadow-sm active:scale-[0.99] transition-all"
      >
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4 text-cash" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
          </svg>
          <span className="text-sm font-bold text-brand-light">Kasboek</span>
          <span className="text-xs text-brand-light/50">({cashDays.length} dagen)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-cash tabular-nums">{formatPrice(eindSaldo)}</span>
          <svg
            className={`w-4 h-4 text-brand-light/40 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {/* Uitklapbaar kasboek */}
      {isOpen && (
        <div className="mt-2 bg-white rounded-2xl border border-brand-gold/10 overflow-hidden animate-expand">
          {/* Header — Nadia: verhoogd contrast */}
          <div className="flex items-center text-[10px] font-bold uppercase tracking-widest text-brand-light/45 px-4 py-2 bg-brand-cream/30 border-b border-brand-gold/5">
            <span className="w-16">Datum</span>
            <span className="flex-1">Omschrijving</span>
            <span className="w-20 text-right">Ontvangst</span>
            <span className="w-20 text-right">Saldo</span>
          </div>

          {/* Beginsaldo */}
          <div className="flex items-center px-4 py-2 text-xs text-brand-light/55 border-b border-brand-gold/5">
            <span className="w-16" />
            <span className="flex-1 italic">Beginsaldo</span>
            <span className="w-20 text-right" />
            <span className="w-20 text-right font-semibold tabular-nums">{formatPrice(beginSaldo)}</span>
          </div>

          {/* Entries */}
          {entries.map((entry, index) => (
            <div
              key={entry.date}
              className="flex items-center px-4 py-2 text-xs border-b border-brand-gold/5 last:border-b-0 animate-row-enter"
              style={{ animationDelay: `${index * 20}ms` }}
            >
              <span className="w-16 tabular-nums text-brand-light/60">
                <span className="font-semibold text-brand-light/80">{entry.dayName}</span> {entry.dd}
              </span>
              <span className="flex-1 text-brand-light/60">Dagontvangsten kas</span>
              <span className="w-20 text-right font-medium text-cash tabular-nums">
                {formatPrice(entry.cashIn)}
              </span>
              <span className="w-20 text-right font-bold text-brand-light tabular-nums">
                {formatPrice(entry.balance)}
              </span>
            </div>
          ))}

          {/* Eindsaldo */}
          <div className="flex items-center px-4 py-3 bg-cash-bg/50 border-t border-cash-border/30">
            <span className="w-16" />
            <span className="flex-1 text-xs font-bold text-cash-dark">Eindsaldo</span>
            <span className="w-20 text-right" />
            <span className="w-20 text-right font-extrabold text-cash-dark tabular-nums">
              {formatPrice(eindSaldo)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
