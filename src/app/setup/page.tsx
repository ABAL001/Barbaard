'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';

function SetupContent() {
  const searchParams = useSearchParams();
  const success = searchParams.get('success');
  const error = searchParams.get('error');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-brand-cream">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-brand tracking-tight">BarBaard</h1>
          <p className="text-sm text-brand-light/40 font-medium mt-1">barbershop by Lise</p>
        </div>

        {/* Success state */}
        {success && (
          <div className="bg-cash-bg border-2 border-cash-border rounded-2xl p-6 mb-6 text-center animate-card-in">
            <div className="w-16 h-16 bg-cash/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-cash" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-cash-dark font-bold text-lg">Google Calendar verbonden!</p>
            <p className="text-cash-dark/50 text-sm mt-1">Je afspraken worden automatisch geladen</p>
            <Link
              href="/"
              className="btn-tap inline-block mt-5 px-8 py-3.5 bg-brand text-white font-bold rounded-2xl shadow-lg shadow-brand/20"
            >
              Naar BarBaard
            </Link>
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5 mb-6 text-center animate-card-in">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
              </svg>
            </div>
            <p className="text-red-800 font-bold">
              {error === 'denied' && 'Toegang geweigerd'}
              {error === 'no_code' && 'Geen autorisatiecode ontvangen'}
              {error === 'exchange_failed' && 'Fout bij verbinden'}
            </p>
            <p className="text-red-600/60 text-sm mt-1">Probeer het opnieuw</p>
          </div>
        )}

        {/* Main setup card */}
        {!success && (
          <div className="bg-white rounded-3xl shadow-xl shadow-brand/5 p-6 text-center animate-card-in border border-brand-gold/10">
            {/* Calendar icon */}
            <div className="w-20 h-20 bg-brand-cream rounded-2xl flex items-center justify-center mx-auto mb-5">
              <svg className="w-10 h-10 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>

            <h2 className="text-xl font-extrabold text-brand-light mb-2">Google Calendar koppelen</h2>
            <p className="text-sm text-brand-light/40 mb-6 leading-relaxed">
              Verbind je Google Calendar zodat je afspraken automatisch in BarBaard verschijnen.
            </p>

            {/* Connect button */}
            <a
              href="/api/auth/setup"
              className="btn-tap inline-flex items-center justify-center gap-2 w-full py-4 bg-brand text-white font-bold rounded-2xl shadow-lg shadow-brand/20 text-lg transition-all active:scale-95"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12.545 10.239v3.821h5.445c-.712 2.315-2.647 3.972-5.445 3.972a6.033 6.033 0 110-12.064c1.498 0 2.866.549 3.921 1.453l2.814-2.814A9.969 9.969 0 0012.545 2C7.021 2 2.543 6.477 2.543 12s4.478 10 10.002 10c8.396 0 10.249-7.85 9.426-11.748l-9.426-.013z"/>
              </svg>
              Verbind Google Calendar
            </a>

            {/* Skip link */}
            <Link
              href="/"
              className="block mt-5 text-sm text-brand-light/30 active:text-brand-light/60 transition-colors font-medium"
            >
              Overslaan (gebruik zonder kalender)
            </Link>
          </div>
        )}

        {/* Info */}
        <p className="text-center text-[11px] text-brand-light/20 mt-6 px-4 leading-relaxed">
          BarBaard leest alleen je agenda-afspraken.
          Er worden geen wijzigingen aangebracht.
        </p>
      </div>
    </div>
  );
}

export default function SetupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-brand-cream">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-brand-gold border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-brand-light/30 font-medium">Laden...</span>
        </div>
      </div>
    }>
      <SetupContent />
    </Suspense>
  );
}
