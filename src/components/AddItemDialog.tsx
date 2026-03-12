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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40" onClick={resetAndClose}>
      <div
        className="w-full max-w-lg bg-white rounded-t-2xl p-5 pb-8 animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-gray-300 rounded-full mx-auto mb-4" />
        <h2 className="text-lg font-bold mb-4">Item toevoegen</h2>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMode('service')}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
              mode === 'service' ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            Dienst kiezen
          </button>
          <button
            onClick={() => setMode('custom')}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors ${
              mode === 'custom' ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600'
            }`}
          >
            Vrij item
          </button>
        </div>

        {mode === 'service' ? (
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {SERVICES.map((service) => (
              <button
                key={service.id}
                onClick={() => setSelectedService(service.id)}
                className={`w-full flex justify-between items-center p-3 rounded-xl text-left transition-colors ${
                  selectedService === service.id
                    ? 'bg-brand text-white'
                    : 'bg-gray-50 text-gray-700 active:bg-gray-100'
                }`}
              >
                <span className="text-sm">{service.name}</span>
                <span className="font-semibold text-sm">
                  {`€ ${(service.price / 100).toFixed(2).replace('.', ',')}`}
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
              className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand"
            />
            <input
              type="text"
              inputMode="decimal"
              placeholder="Bedrag (bv. 12,50)"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full p-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-brand"
            />
          </div>
        )}

        <div className="flex gap-3 mt-4">
          <button
            onClick={resetAndClose}
            className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-600 font-medium active:bg-gray-200"
          >
            Annuleer
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="flex-1 py-3 rounded-xl bg-brand text-white font-medium active:bg-brand-light disabled:opacity-40 disabled:active:bg-brand"
          >
            Toevoegen
          </button>
        </div>
      </div>
    </div>
  );
}
