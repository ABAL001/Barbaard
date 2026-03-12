'use client';

import { Transaction } from '@/types';
import { formatPrice } from '@/lib/services';
import PaymentButtons from './PaymentButtons';

interface NextClientCardProps {
  transaction: Transaction;
  onPayment: (id: string, method: 'cash' | 'bancontact') => void;
  onNoShow: (id: string) => void;
}

export default function NextClientCard({ transaction, onPayment, onNoShow }: NextClientCardProps) {
  return (
    <div className="mx-4 mt-4 animate-card-in">
      {/* Section label */}
      <div className="flex items-center gap-2 mb-2">
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-gold opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-brand-gold" />
        </span>
        <span className="text-xs font-bold text-brand-light/70 uppercase tracking-widest">
          Volgende klant
        </span>
      </div>

      {/* Card */}
      <div className="rounded-2xl p-5 bg-white border-2 border-brand-gold/20 shadow-xl shadow-brand/5 animate-pulse-glow transition-all duration-300">
        {/* Header: time + price */}
        <div className="flex justify-between items-start mb-1">
          <div className="flex items-center gap-2">
            <svg className="w-4 h-4 text-brand-gold/70" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm font-medium text-brand-light/60">{transaction.time || ''}</span>
          </div>
          <span className="text-2xl font-extrabold text-brand-light">{formatPrice(transaction.amount)}</span>
        </div>

        {/* Client name */}
        {transaction.client_name && (
          <p className="text-xl font-bold text-brand-light mt-1">{transaction.client_name}</p>
        )}
        <p className="text-sm text-brand-light/60 font-medium mb-5">{transaction.description}</p>

        {/* Payment buttons — 1 tik = klaar */}
        <PaymentButtons
          selected={null}
          onSelect={(method) => onPayment(transaction.id, method)}
          size="large"
        />

        {/* No-show link */}
        <button
          onClick={() => onNoShow(transaction.id)}
          className="w-full mt-3 py-2.5 text-sm text-brand-light/50 active:text-brand-light/70 transition-colors"
        >
          Niet komen opdagen
        </button>
      </div>
    </div>
  );
}
