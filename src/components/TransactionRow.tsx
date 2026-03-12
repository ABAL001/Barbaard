'use client';

import { useState } from 'react';
import { Transaction } from '@/types';
import { formatPrice } from '@/lib/services';
import PaymentButtons from './PaymentButtons';

interface TransactionRowProps {
  transaction: Transaction;
  onPayment: (id: string, method: 'cash' | 'bancontact') => void;
  onCashCheck: (id: string, checked: boolean) => void;
  onNoShow: (id: string) => void;
  onDelete: (id: string) => void;
  onRestore: (id: string) => void;
}

export default function TransactionRow({
  transaction,
  onPayment,
  onCashCheck,
  onNoShow,
  onDelete,
  onRestore,
}: TransactionRowProps) {
  const [expanded, setExpanded] = useState(false);
  const isNoShow = transaction.status === 'no_show';
  const isCompleted = transaction.status === 'completed';
  const isCash = transaction.payment_method === 'cash';
  const isBC = transaction.payment_method === 'bancontact';

  return (
    <div className={`border-b border-gray-100/80 last:border-0 transition-colors ${isNoShow ? 'opacity-40' : ''}`}>
      {/* Row header - Sara: minimum 48px touch target */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3.5 active:bg-brand-cream/50 transition-colors text-left min-h-[52px]"
      >
        {/* Status icon — Vincent: mooiere iconen + Nadia: aria-labels */}
        <div className="flex-shrink-0 w-7 h-7 flex items-center justify-center" aria-hidden="true">
          {isNoShow ? (
            <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center">
              <svg className="w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
          ) : isCompleted ? (
            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
              isCash ? 'bg-cash/15' : 'bg-bc/15'
            }`}>
              <svg className={`w-4 h-4 ${isCash ? 'text-cash' : 'text-bc'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          ) : (
            <div className="w-6 h-6 border-2 border-brand-gold/40 rounded-full" />
          )}
        </div>

        {/* Info — Nadia: betere leesbaarheid, verhoogd contrast */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-xs font-medium text-brand-light/55">{transaction.time}</span>
            <span className={`font-semibold truncate ${isNoShow ? 'line-through text-gray-400' : 'text-brand-light'}`}>
              {transaction.client_name || transaction.description}
            </span>
          </div>
          {transaction.client_name && (
            <span className="text-xs text-brand-light/55 font-medium">{transaction.description}</span>
          )}
        </div>

        {/* Price + payment badge — Nadia: badges naar 12px, beter contrast */}
        <div className="flex-shrink-0 flex items-center gap-2">
          {!isNoShow ? (
            <>
              {isCash && (
                <span className="text-xs font-bold bg-cash/15 text-cash-dark px-2 py-0.5 rounded-full">
                  KAS {transaction.cash_checked ? '\u2611' : ''}
                </span>
              )}
              {isBC && (
                <span className="text-xs font-bold bg-bc/15 text-bc-dark px-2 py-0.5 rounded-full">
                  BC
                </span>
              )}
              <span className="font-bold text-brand-light tabular-nums">{formatPrice(transaction.amount)}</span>
            </>
          ) : (
            <span className="text-xs text-gray-500 italic">niet gekomen</span>
          )}
        </div>

        {/* Expand indicator — Ruben: smooth rotation + Nadia: beter zichtbaar */}
        <svg
          className={`w-4 h-4 text-brand-light/35 transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Expanded edit panel - Ruben: animate expand */}
      {expanded && (
        <div className="px-4 pb-4 space-y-3 animate-expand">
          {isNoShow ? (
            <button
              onClick={() => onRestore(transaction.id)}
              className="btn-tap w-full py-3 text-sm bg-brand-cream text-brand-light font-semibold rounded-xl active:bg-brand-gold/20 transition-colors"
            >
              &#8634; Terugzetten
            </button>
          ) : (
            <>
              <PaymentButtons
                selected={transaction.payment_method}
                onSelect={(method) => onPayment(transaction.id, method)}
                size="small"
              />

              {isCash && (
                <label className="flex items-center gap-3 p-2.5 bg-cash-bg rounded-xl cursor-pointer border border-cash-border">
                  <input
                    type="checkbox"
                    checked={transaction.cash_checked}
                    onChange={(e) => onCashCheck(transaction.id, e.target.checked)}
                    className="w-5 h-5 rounded accent-cash cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-cash-dark">In kasboek</span>
                </label>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => onNoShow(transaction.id)}
                  className="btn-tap flex-1 py-2.5 text-sm bg-gray-100 text-gray-500 font-semibold rounded-xl active:bg-gray-200 transition-colors"
                >
                  Niet gekomen
                </button>
                {transaction.is_manual && (
                  <button
                    onClick={() => onDelete(transaction.id)}
                    className="btn-tap py-2.5 px-4 text-sm bg-red-50 text-red-500 font-semibold rounded-xl active:bg-red-100 transition-colors"
                  >
                    Verwijderen
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
