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

  return (
    <div
      className={`border-b border-gray-100 last:border-0 ${isNoShow ? 'opacity-50' : ''}`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center gap-3 px-4 py-3 active:bg-gray-50 transition-colors text-left"
      >
        {/* Status icon */}
        <div className="flex-shrink-0">
          {isNoShow ? (
            <span className="text-gray-400 text-lg">✗</span>
          ) : isCompleted ? (
            <span className={`text-lg ${transaction.payment_method === 'cash' ? 'text-green-600' : 'text-blue-600'}`}>
              ✓
            </span>
          ) : (
            <span className="w-4 h-4 border-2 border-gray-300 rounded-full inline-block" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-xs text-gray-400">{transaction.time}</span>
            <span className={`font-medium truncate ${isNoShow ? 'line-through text-gray-400' : 'text-gray-800'}`}>
              {transaction.client_name || transaction.description}
            </span>
          </div>
          {transaction.client_name && (
            <span className="text-xs text-gray-400">{transaction.description}</span>
          )}
        </div>

        {/* Price + payment badge */}
        <div className="flex-shrink-0 text-right">
          {!isNoShow && (
            <>
              <span className="font-semibold text-gray-900">{formatPrice(transaction.amount)}</span>
              <div className="flex items-center justify-end gap-1 mt-0.5">
                {transaction.payment_method === 'cash' && (
                  <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full">Kas</span>
                )}
                {transaction.payment_method === 'bancontact' && (
                  <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">BC</span>
                )}
                {transaction.cash_checked && (
                  <span className="text-xs text-green-600">☑</span>
                )}
              </div>
            </>
          )}
          {isNoShow && (
            <span className="text-xs text-gray-400">niet gekomen</span>
          )}
        </div>

        {/* Expand indicator */}
        <svg
          className={`w-4 h-4 text-gray-300 transition-transform ${expanded ? 'rotate-180' : ''}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Expanded edit panel */}
      {expanded && (
        <div className="px-4 pb-4 space-y-3">
          {isNoShow ? (
            <button
              onClick={() => onRestore(transaction.id)}
              className="w-full py-2 text-sm bg-gray-100 text-gray-600 rounded-xl active:bg-gray-200"
            >
              Terugzetten
            </button>
          ) : (
            <>
              <PaymentButtons
                selected={transaction.payment_method}
                onSelect={(method) => onPayment(transaction.id, method)}
                size="small"
              />

              {transaction.payment_method === 'cash' && (
                <label className="flex items-center gap-3 p-2 bg-green-50 rounded-xl cursor-pointer">
                  <input
                    type="checkbox"
                    checked={transaction.cash_checked}
                    onChange={(e) => onCashCheck(transaction.id, e.target.checked)}
                    className="w-5 h-5 rounded accent-green-600"
                  />
                  <span className="text-sm text-green-800">In kasboek</span>
                </label>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => onNoShow(transaction.id)}
                  className="flex-1 py-2 text-sm bg-gray-100 text-gray-500 rounded-xl active:bg-gray-200"
                >
                  Niet gekomen
                </button>
                {transaction.is_manual && (
                  <button
                    onClick={() => onDelete(transaction.id)}
                    className="py-2 px-4 text-sm bg-red-50 text-red-500 rounded-xl active:bg-red-100"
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
