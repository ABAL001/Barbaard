'use client';

import { Transaction } from '@/types';
import { formatPrice } from '@/lib/services';

interface DaySummaryProps {
  transactions: Transaction[];
}

export default function DaySummary({ transactions }: DaySummaryProps) {
  const active = transactions.filter(t => t.status === 'completed');

  const cashTotal = active
    .filter(t => t.payment_method === 'cash')
    .reduce((sum, t) => sum + t.amount, 0);

  const bcTotal = active
    .filter(t => t.payment_method === 'bancontact')
    .reduce((sum, t) => sum + t.amount, 0);

  const cashbookTotal = active
    .filter(t => t.payment_method === 'cash' && t.cash_checked)
    .reduce((sum, t) => sum + t.amount, 0);

  const dayTotal = cashTotal + bcTotal;

  if (active.length === 0) return null;

  return (
    <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 py-3 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <div className="flex justify-between">
          <span className="text-green-700">Kas:</span>
          <span className="font-semibold text-green-700">{formatPrice(cashTotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-green-600 text-xs">kasboek:</span>
          <span className="font-medium text-green-600 text-xs">{formatPrice(cashbookTotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-blue-700">Bancontact:</span>
          <span className="font-semibold text-blue-700">{formatPrice(bcTotal)}</span>
        </div>
        <div />
      </div>
      <div className="flex justify-between mt-2 pt-2 border-t border-gray-100">
        <span className="font-bold text-gray-900">Dag totaal:</span>
        <span className="font-bold text-gray-900 text-lg">{formatPrice(dayTotal)}</span>
      </div>
    </div>
  );
}
