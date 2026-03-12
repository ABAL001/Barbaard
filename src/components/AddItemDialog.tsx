'use client';

import { useState } from 'react';
import { SERVICES } from '@/lib/services';

interface AddItemDialogProps {
  open: boolean;
  onClose: () => void;
  onAdd: (item: { description: string; amount: number; service_id: string | null; payment_method: 'cash' | 'bancontact' | null }) => void;
}

export default function AddItemDialog({ open, onClose, onAdd }: AddItemDialogProps) {
  const [mode, setMode] = useState<'service' | 'custom'>('service');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bancontact' | null>(null);

  if (!open) return null;

  const handleSubmit = () => {
    if (mode === 'service' && selectedService) {
      const service = SERVICES.find(s => s.id === selectedService);
      if (service) {
        onAdd({
          description: service.name,
          amount: service.price,
          service_id: service.id,
          payment_method: paymentMethod,
        });
      }
    } else if (mode === 'custom' && description && amount) {
      onAdd({
        description,
        amount: Math.round(parseFloat(amount.replace(',', '.')) * 100),
        service_id: null,
        payment_method: paymentMethod,
      });
    }
    resetAndClose();
  };

  const resetAndClose = () => {
    setDescription('');
    setAmount('');
    setSelectedService('');
    setPaymentMethod(null);
    setMode('service');
    onClose();
  };

  const canSubmit = mode === 'service'
    ? !!selectedService
    : !!description && !!amount && !isNaN(parseFloat(amount.replace(',', '.')));

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-sm" onClick={resetAndClose}>
      <div
        className="w-full max-w-lg bg-white rounded-t-3xl p-5 pb-8 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle bar - Sara: duidelijke swipe hint */}
        <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-5" />

        <h2 className="text-xl font-extrabold text-brand-light mb-4">Item toevoegen</h2>

        {/* Mode toggle - Vincent: BarBaard styling */}
        <div className="flex gap-2 mb-5 bg-brand-cream rounded-xl p-1">
          <button
            onClick={() => setMode('service')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
              mode === 'service'
                ? 'bg-white text-brand-light shadow-sm'
                : 'text-brand-light/40'
            }`}
          >
            Dienst kiezen
          </button>
          <button
            onClick={() => setMode('custom')}
            className={`flex-1 py-2.5 rounded-lg text-sm font-bold transition-all ${
              mode === 'custom'
                ? 'bg-white text-brand-light shadow-sm'
                : 'text-brand-light/40'
            }`}
          >
            Vrij item
          </button>
        </div>

        {mode === 'service' ? (
          <div className="space-y-1.5 max-h-[45vh] overflow-y-auto -mx-1 px-1">
            {SERVICES.map((service) => (
              <button
                key={service.id}
                onClick={() => setSelectedService(service.id)}
                className={`btn-tap w-full flex justify-between items-center p-3.5 rounded-xl text-left transition-all ${
                  selectedService === service.id
                    ? 'bg-brand text-white shadow-md'
                    : 'bg-gray-50 text-brand-light active:bg-brand-cream border border-transparent'
                }`}
              >
                <span className="text-sm font-medium">{service.name}</span>
                <span className="font-bold text-sm tabular-nums">
                  {`\u20AC ${(service.price / 100).toFixed(2).replace('.', ',')}`}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <input
              type="text"
              placeholder="Beschrijving (bv. Product)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3.5 rounded-xl border-2 border-gray-100 text-sm font-medium focus:outline-none focus:border-brand-gold transition-colors bg-gray-50"
            />
            <input
              type="text"
              inputMode="decimal"
              placeholder="Bedrag (bv. 12,50)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full p-3.5 rounded-xl border-2 border-gray-100 text-sm font-medium focus:outline-none focus:border-brand-gold transition-colors bg-gray-50"
            />
          </div>
        )}

        {/* Action buttons - Sara: grote touch targets */}
        <div className="flex gap-3 mt-5">
          <button
            onClick={resetAndClose}
            className="btn-tap flex-1 py-3.5 rounded-xl bg-gray-100 text-brand-light/50 font-bold active:bg-gray-200 transition-colors"
          >
            Annuleer
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="btn-tap flex-1 py-3.5 rounded-xl bg-brand text-white font-bold active:bg-brand-light disabled:opacity-30 transition-all shadow-md shadow-brand/20 disabled:shadow-none"
          >
            Toevoegen
          </button>
        </div>
      </div>
    </div>
  );
}
