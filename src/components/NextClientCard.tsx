'use client';

import { Transaction } from '@/types';
import { formatPrice } from '@/lib/services';
import PaymentButtons from './PaymentButtons';

interface NextClientCardProps {
  transaction: Transaction;
  onPayment: (id: string, method: 'cash' | 'bancontact') => void;
  onCashCheck: (id: string, checked: boolean) => void;
  onConfirmCash: (id: string) => void;
  onNoShow: (id: string) => void;
}

export default function NextClientCard({ transaction, onPayment, onCashCheck, onConfirmCash, onNoShow }: NextClientCardProps) {
  const hasCashSelected = transaction.payment_method === 'cash';

  return (
    <div className="mx-4 mt-4">
      <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-2 flex items-center gap-2">
        <span className="w-2 h-2 bg-brand-gold rounded-full animate-pulse" />
        Volgende klant
      </p>
      <div className={`rounded-2xl shadow-lg p-5 transition-colors ${
        hasCashSelected ? 'bg-green-50 border-2 border-green-200' : 'bg-white border border-brand-gold/20'
      }`}>
        <div className="flex justify-between items-start mb-1">
          <span className="text-sm text-gray-400">{transaction.time || ''}</span>
          <span className="text-xl font-bold text-gray-900">{formatPrice(transaction.amount)}</span>
        </div>

        {transaction.client_name && (
          <p className="text-lg font-semibold text-gray-800">{transaction.client_name}</p>
        )}
        <p className="text-gray-500 mb-4">{transaction.description}</p>

        <PaymentButtons
          selected={transaction.payment_method}
          onSelect={(method) => onPayment(transaction.id, method)}
          size="large"
        />

        {/* Kasboek stap: verschijnt na tik op KAS */}
        {hasCashSelected && (
          <div className="mt-4 space-y-3">
            <label className="flex items-center gap-3 p-3 bg-white rounded-xl cursor-pointer active:bg-green-50 transition-colors border border-green-200">
              <input
                type="checkbox"
                checked={transaction.cash_checked}
                onChange={(e) => onCashCheck(transaction.id, e.target.checked)}
                className="w-6 h-6 rounded accent-green-600"
              />
              <span className="text-green-800 font-medium text-lg">In kasboek opnemen</span>
            </label>

            <button
              onClick={() => onConfirmCash(transaction.id)}
              className="w-full py-3 bg-green-600 text-white font-semibold rounded-xl active:bg-green-700 transition-colors text-lg"
            >
              Klaar
            </button>
          </div>
        )}

        {!hasCashSelected && (
          <button
            onClick={() => onNoShow(transaction.id)}
            className="w-full mt-3 py-2 text-sm text-gray-400 active:text-gray-600 transition-colors"
          >
            Niet komen opdagen
          </button>
        )}
      </div>
    </div>
  );
}
