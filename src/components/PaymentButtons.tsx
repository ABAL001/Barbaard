'use client';

interface PaymentButtonsProps {
  selected: 'cash' | 'bancontact' | null;
  onSelect: (method: 'cash' | 'bancontact') => void;
  size?: 'large' | 'small';
}

export default function PaymentButtons({ selected, onSelect, size = 'large' }: PaymentButtonsProps) {
  const isLarge = size === 'large';

  return (
    <div className={`flex gap-2 ${isLarge ? 'gap-3' : 'gap-2'}`}>
      <button
        onClick={() => onSelect('cash')}
        className={`
          flex-1 font-semibold rounded-xl transition-all active:scale-95
          ${isLarge ? 'py-4 text-lg' : 'py-2 text-sm'}
          ${selected === 'cash'
            ? 'bg-green-600 text-white shadow-md'
            : 'bg-gray-100 text-gray-600 border-2 border-gray-200'
          }
        `}
      >
        Kas
      </button>
      <button
        onClick={() => onSelect('bancontact')}
        className={`
          flex-1 font-semibold rounded-xl transition-all active:scale-95
          ${isLarge ? 'py-4 text-lg' : 'py-2 text-sm'}
          ${selected === 'bancontact'
            ? 'bg-blue-600 text-white shadow-md'
            : 'bg-gray-100 text-gray-600 border-2 border-gray-200'
          }
        `}
      >
        Bancontact
      </button>
    </div>
  );
}
