'use client';

import { useState } from 'react';
import { MonthSummaryData } from '@/types';

interface PdfExportButtonProps {
  summary: MonthSummaryData;
}

export default function PdfExportButton({ summary }: PdfExportButtonProps) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const { generateMonthlyPdf } = await import('@/lib/pdfExport');
      await generateMonthlyPdf(summary);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch (err) {
      console.error('PDF export error:', err);
    }
    setLoading(false);
  };

  return (
    <button
      onClick={handleExport}
      disabled={loading}
      className="btn-tap fixed bottom-6 right-6 z-40 flex items-center gap-2 px-5 py-3.5 bg-brand text-white font-bold rounded-2xl shadow-lg shadow-brand/30 disabled:opacity-50 transition-all"
    >
      {loading ? (
        <>
          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
          <span className="text-sm">Downloaden...</span>
        </>
      ) : done ? (
        <>
          <svg className="w-5 h-5 animate-celebrate" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span className="text-sm">Klaar!</span>
        </>
      ) : (
        <>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
          </svg>
          <span className="text-sm">Export PDF</span>
        </>
      )}
    </button>
  );
}
