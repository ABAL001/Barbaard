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
        <h1 className="text-3xl font-bold text-brand text-center mb-2">BarBaard</h1>
        <p className="text-sm text-gray-500 text-center mb-8">barbershop by Lise</p>

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-center">
            <p className="text-green-800 font-medium">Google Calendar verbonden!</p>
            <Link
              href="/"
              className="inline-block mt-3 px-6 py-3 bg-brand text-white font-semibold rounded-xl active:bg-brand-light"
            >
              Naar BarBaard
            </Link>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6 text-center">
            <p className="text-red-800 font-medium">
              {error === 'denied' && 'Toegang geweigerd. Probeer opnieuw.'}
              {error === 'no_code' && 'Geen autorisatiecode ontvangen.'}
              {error === 'exchange_failed' && 'Fout bij verbinden. Probeer opnieuw.'}
            </p>
          </div>
        )}

        {!success && (
          <div className="bg-white rounded-2xl shadow-lg p-6 text-center">
            <div className="w-16 h-16 bg-brand-cream rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-brand" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>

            <h2 className="text-lg font-bold text-gray-900 mb-2">Google Calendar koppelen</h2>
            <p className="text-sm text-gray-500 mb-6">
              Verbind je Google Calendar zodat je afspraken automatisch in BarBaard verschijnen.
            </p>

            <a
              href="/api/auth/setup"
              className="inline-block w-full py-3 bg-brand text-white font-semibold rounded-xl active:bg-brand-light transition-colors"
            >
              Verbind Google Calendar
            </a>

            <Link
              href="/"
              className="block mt-4 text-sm text-gray-400 active:text-gray-600"
            >
              Overslaan (gebruik zonder kalender)
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SetupPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-brand-cream">
        <div className="w-8 h-8 border-3 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <SetupContent />
    </Suspense>
  );
}
