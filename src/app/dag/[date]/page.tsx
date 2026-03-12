'use client';

import { useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { Transaction } from '@/types';
import { useTransactions } from '@/hooks/useTransactions';
import { formatPrice } from '@/lib/services';
import DateNavigator from '@/components/DateNavigator';
import DayProgress from '@/components/DayProgress';
import NextClientCard from '@/components/NextClientCard';
import TransactionRow from '@/components/TransactionRow';
import DaySummary from '@/components/DaySummary';
import AddItemDialog from '@/components/AddItemDialog';

// Liam: confetti kleuren — BarBaard palette
const CONFETTI_COLORS = ['#d4a574', '#b8860b', '#2c1810', '#16a34a', '#2563eb', '#f59e0b'];

export default function DagPage() {
  const params = useParams();
  const date = params.date as string;
  const { transactions, loading, updateTransaction, addTransaction, deleteTransaction } = useTransactions(date);
  const [showAddDialog, setShowAddDialog] = useState(false);

  // 1 tik = klaar: zowel Kas als Bancontact zijn direct completed
  const handlePayment = useCallback((id: string, method: 'cash' | 'bancontact') => {
    updateTransaction(id, {
      payment_method: method,
      status: 'completed',
      cash_checked: method === 'cash', // Kas: standaard in kasboek
    });
  }, [updateTransaction]);

  const handleCashCheck = useCallback((id: string, checked: boolean) => {
    updateTransaction(id, { cash_checked: checked });
  }, [updateTransaction]);

  const handleNoShow = useCallback((id: string) => {
    updateTransaction(id, { status: 'no_show', payment_method: null, cash_checked: false });
  }, [updateTransaction]);

  const handleRestore = useCallback((id: string) => {
    updateTransaction(id, { status: 'pending', payment_method: null, cash_checked: false });
  }, [updateTransaction]);

  const handleDelete = useCallback((id: string) => {
    deleteTransaction(id);
  }, [deleteTransaction]);

  const handleAddItem = useCallback((item: { description: string; amount: number; service_id: string | null; payment_method: 'cash' | 'bancontact' | null }) => {
    addTransaction({
      date,
      time: new Date().toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' }),
      google_event_id: null,
      client_name: null,
      service_id: item.service_id,
      description: item.description,
      amount: item.amount,
      payment_method: item.payment_method,
      status: item.payment_method ? 'completed' : 'pending',
      cash_checked: false,
      is_manual: true,
      sort_order: transactions.length + 1,
    });
  }, [date, transactions.length, addTransaction]);

  // Split transactions into groups
  const nextClient = transactions.find(t => t.status === 'pending');
  const completed = transactions.filter(t => t.status === 'completed').reverse();
  const noShows = transactions.filter(t => t.status === 'no_show');
  const upcoming = transactions.filter(t => t.status === 'pending' && t.id !== nextClient?.id);
  const allDone = !nextClient && upcoming.length === 0 && completed.length > 0;

  // Liam: dagrecord berekening
  const dayTotal = useMemo(() =>
    completed.reduce((sum, t) => sum + t.amount, 0),
    [completed]
  );

  // Ruben: skeleton loading state — voelt sneller en professioneler dan spinner
  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <DateNavigator currentDate={date} />
        {/* Skeleton progress bar */}
        <div className="mx-4 mt-3">
          <div className="flex justify-between mb-1.5">
            <div className="skeleton h-3 w-20" />
            <div className="skeleton h-3 w-16" />
          </div>
          <div className="skeleton h-2 w-full rounded-full" />
        </div>
        {/* Skeleton next client card */}
        <div className="mx-4 mt-4">
          <div className="skeleton h-3 w-24 mb-2" />
          <div className="rounded-2xl border-2 border-brand-gold/10 p-5 space-y-3">
            <div className="flex justify-between">
              <div className="skeleton h-4 w-16" />
              <div className="skeleton h-6 w-20" />
            </div>
            <div className="skeleton h-5 w-36" />
            <div className="skeleton h-3 w-48" />
            <div className="flex gap-3 mt-4">
              <div className="skeleton h-14 flex-1 rounded-2xl" />
              <div className="skeleton h-14 flex-1 rounded-2xl" />
            </div>
          </div>
        </div>
        {/* Skeleton completed list */}
        <div className="mx-4 mt-6">
          <div className="skeleton h-3 w-20 mb-2" />
          <div className="rounded-2xl border border-brand-gold/10 overflow-hidden">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100/80 last:border-0">
                <div className="skeleton w-6 h-6 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <div className="skeleton h-3.5 w-28" />
                  <div className="skeleton h-2.5 w-40" />
                </div>
                <div className="skeleton h-4 w-14" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen pb-36 animate-page-enter">
      <DateNavigator currentDate={date} />

      {/* Liam: Voortgangsbalk */}
      <DayProgress transactions={transactions} />

      {/* Next client card */}
      {nextClient && (
        <NextClientCard
          transaction={nextClient}
          onPayment={handlePayment}
          onNoShow={handleNoShow}
        />
      )}

      {/* Completed transactions — Nadia: verhoogd contrast section label */}
      {(completed.length > 0 || noShows.length > 0) && (
        <div className="mt-6 animate-fade-in-up">
          <p className="px-4 text-[11px] font-bold text-brand-light/45 uppercase tracking-widest mb-1.5">
            Afgewerkt ({completed.length})
          </p>
          <div className="bg-white mx-4 rounded-2xl border border-brand-gold/10 shadow-sm overflow-hidden">
            {completed.map((t, i) => (
              <div key={t.id} className="animate-fade-in-up" style={{ animationDelay: `${i * 50}ms` }}>
                <TransactionRow
                  transaction={t}
                  onPayment={handlePayment}
                  onCashCheck={handleCashCheck}
                  onNoShow={handleNoShow}
                  onDelete={handleDelete}
                  onRestore={handleRestore}
                />
              </div>
            ))}
            {noShows.map(t => (
              <TransactionRow
                key={t.id}
                transaction={t}
                onPayment={handlePayment}
                onCashCheck={handleCashCheck}
                onNoShow={handleNoShow}
                onDelete={handleDelete}
                onRestore={handleRestore}
              />
            ))}
          </div>
        </div>
      )}

      {/* Upcoming transactions — Nadia: verhoogd contrast */}
      {upcoming.length > 0 && (
        <div className="mt-6 animate-fade-in-up">
          <p className="px-4 text-[11px] font-bold text-brand-light/45 uppercase tracking-widest mb-1.5">
            Later vandaag ({upcoming.length})
          </p>
          <div className="bg-white mx-4 rounded-2xl border border-brand-gold/10 shadow-sm overflow-hidden">
            {upcoming.map(t => (
              <TransactionRow
                key={t.id}
                transaction={t}
                onPayment={handlePayment}
                onCashCheck={handleCashCheck}
                onNoShow={handleNoShow}
                onDelete={handleDelete}
                onRestore={handleRestore}
              />
            ))}
          </div>
        </div>
      )}

      {/* ===== All done celebration — Vincent + Ruben + Liam ===== */}
      {allDone && (
        <div className="flex flex-col items-center py-8 animate-card-in relative">
          {/* Ruben: confetti particles */}
          <div className="absolute inset-0 flex items-start justify-center pointer-events-none overflow-hidden" aria-hidden="true">
            <div className="relative mt-4">
              {CONFETTI_COLORS.map((color, i) => (
                <div
                  key={i}
                  className="confetti-piece absolute"
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: i % 2 === 0 ? '50%' : '2px',
                    backgroundColor: color,
                    left: `${(i - 3) * 12}px`,
                    top: 0,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Vincent: rijkere visuele celebration */}
          <div className="relative">
            <div className="w-20 h-20 bg-gradient-to-br from-brand-gold/20 to-brand-amber/10 rounded-full flex items-center justify-center mb-3 animate-celebrate">
              <span className="text-4xl" role="img" aria-label="Klaar">&#9989;</span>
            </div>
            {/* Ruben: success ring animatie */}
            <div className="absolute inset-0 w-20 h-20 rounded-full border-2 border-brand-gold/30 animate-pulse-glow" />
          </div>

          <p className="text-xl font-extrabold text-brand-light mt-1">Dag compleet!</p>
          <p className="text-sm text-brand-light/50 mt-1">Goed gewerkt vandaag</p>

          {/* Liam: dagresultaat badge */}
          <div className="mt-4 px-5 py-2.5 bg-gradient-to-r from-brand-gold/10 to-brand-amber/10 rounded-2xl border border-brand-gold/20">
            <div className="flex items-center gap-3">
              <div className="text-center">
                <span className="block text-2xl font-extrabold text-brand-light tabular-nums">{completed.length}</span>
                <span className="text-[10px] font-semibold text-brand-light/50 uppercase tracking-wide">klanten</span>
              </div>
              <div className="w-px h-8 bg-brand-gold/20" />
              <div className="text-center">
                <span className="block text-2xl font-extrabold text-brand-gold tabular-nums">{formatPrice(dayTotal)}</span>
                <span className="text-[10px] font-semibold text-brand-light/50 uppercase tracking-wide">omzet</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* No appointments message — Nadia: verhoogd contrast */}
      {transactions.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center py-20 animate-fade-in-up">
          <div className="w-20 h-20 bg-brand-cream rounded-full flex items-center justify-center mb-4">
            <svg className="w-10 h-10 text-brand-gold/50" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-lg font-bold text-brand-light/50">Geen afspraken</p>
          <p className="text-sm text-brand-light/40">voor deze dag</p>
        </div>
      )}

      {/* Sara: Floating Action Button — altijd zichtbaar, niet verborgen in de lijst */}
      <button
        onClick={() => setShowAddDialog(true)}
        className="animate-fab-in btn-tap fixed right-5 bottom-24 z-40 w-14 h-14 rounded-full bg-brand text-white shadow-xl shadow-brand/30 flex items-center justify-center active:bg-brand-light transition-colors"
        aria-label="Item toevoegen"
      >
        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
      </button>

      {/* Add item dialog */}
      <AddItemDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onAdd={handleAddItem}
      />

      {/* Day summary (sticky bottom) */}
      <DaySummary transactions={transactions} />
    </div>
  );
}
