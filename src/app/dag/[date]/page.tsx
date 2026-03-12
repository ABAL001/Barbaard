'use client';

import { useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { Transaction } from '@/types';
import { useTransactions } from '@/hooks/useTransactions';
import DateNavigator from '@/components/DateNavigator';
import NextClientCard from '@/components/NextClientCard';
import TransactionRow from '@/components/TransactionRow';
import DaySummary from '@/components/DaySummary';
import AddItemDialog from '@/components/AddItemDialog';

export default function DagPage() {
  const params = useParams();
  const date = params.date as string;
  const { transactions, loading, updateTransaction, addTransaction, deleteTransaction } = useTransactions(date);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const handlePayment = useCallback((id: string, method: 'cash' | 'bancontact') => {
    if (method === 'bancontact') {
      updateTransaction(id, { payment_method: method, status: 'completed', cash_checked: false });
    } else {
      // Cash: betaalwijze instellen, maar pending houden zodat kasboek-checkbox verschijnt
      updateTransaction(id, { payment_method: method, cash_checked: false });
    }
  }, [updateTransaction]);

  const handleCashCheck = useCallback((id: string, checked: boolean) => {
    updateTransaction(id, { cash_checked: checked });
  }, [updateTransaction]);

  const handleConfirmCash = useCallback((id: string) => {
    updateTransaction(id, { status: 'completed' });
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

  if (loading) {
    return (
      <div className="flex flex-col min-h-screen">
        <DateNavigator currentDate={date} />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-3 border-brand-gold border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen pb-32">
      <DateNavigator currentDate={date} />

      {/* Next client card */}
      {nextClient && (
        <NextClientCard
          transaction={nextClient}
          onPayment={handlePayment}
          onCashCheck={handleCashCheck}
          onConfirmCash={handleConfirmCash}
          onNoShow={handleNoShow}
        />
      )}

      {/* Completed transactions */}
      {(completed.length > 0 || noShows.length > 0) && (
        <div className="mt-6">
          <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
            Afgewerkt ({completed.length})
          </p>
          <div className="bg-white mx-4 rounded-xl border border-gray-100">
            {completed.map(t => (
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

      {/* Upcoming transactions */}
      {upcoming.length > 0 && (
        <div className="mt-6">
          <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">
            Later vandaag ({upcoming.length})
          </p>
          <div className="bg-white mx-4 rounded-xl border border-gray-100">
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

      {/* All done message */}
      {!nextClient && upcoming.length === 0 && completed.length > 0 && (
        <div className="flex flex-col items-center text-gray-400 py-10">
          <p className="text-lg font-medium text-brand-gold">Alle klanten afgewerkt!</p>
        </div>
      )}

      {/* No appointments message */}
      {transactions.length === 0 && (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-20">
          <svg className="w-16 h-16 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-lg font-medium">Geen afspraken</p>
          <p className="text-sm">voor deze dag</p>
        </div>
      )}

      {/* Add item button */}
      <div className="px-4 mt-6">
        <button
          onClick={() => setShowAddDialog(true)}
          className="w-full py-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-400 font-medium active:bg-gray-50 transition-colors"
        >
          + Klant / item toevoegen
        </button>
      </div>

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
