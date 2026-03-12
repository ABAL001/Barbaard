'use client';

import { useState, useEffect, useCallback } from 'react';
import { Transaction } from '@/types';

// Check if Supabase is configured
const isSupabaseConfigured = () => {
  return typeof window !== 'undefined' && !window.location.hostname.includes('localhost')
    || process.env.NEXT_PUBLIC_SUPABASE_ENABLED === 'true';
};

// Mock data for development without Supabase
function getMockTransactions(date: string): Transaction[] {
  const today = new Date().toISOString().split('T')[0];
  if (date !== today) {
    return [
      {
        id: 'h1', date, time: '09:00', google_event_id: 'g1', client_name: 'Jan Peeters',
        service_id: 'herensnit', description: 'Herensnit', amount: 2800,
        payment_method: 'bancontact', status: 'completed', cash_checked: false,
        is_manual: false, sort_order: 1, created_at: '', updated_at: '',
      },
      {
        id: 'h2', date, time: '09:30', google_event_id: 'g2', client_name: 'Piet Janssen',
        service_id: 'trim-hoofd-trim-baard', description: 'Trim hoofd + Trim Baard', amount: 3500,
        payment_method: 'cash', status: 'completed', cash_checked: true,
        is_manual: false, sort_order: 2, created_at: '', updated_at: '',
      },
    ];
  }

  return [
    {
      id: '1', date, time: '09:00', google_event_id: 'g1', client_name: 'Jan Peeters',
      service_id: 'herensnit', description: 'Herensnit', amount: 2800,
      payment_method: 'bancontact', status: 'completed', cash_checked: false,
      is_manual: false, sort_order: 1, created_at: '', updated_at: '',
    },
    {
      id: '2', date, time: '09:30', google_event_id: 'g2', client_name: 'Els De Smet',
      service_id: 'trim-hoofd', description: 'Heren Trim Hoofd', amount: 1700,
      payment_method: 'cash', status: 'completed', cash_checked: true,
      is_manual: false, sort_order: 2, created_at: '', updated_at: '',
    },
    {
      id: '3', date, time: '10:00', google_event_id: 'g3', client_name: 'Tom Willems',
      service_id: 'herensnit-trim-baard', description: 'Herensnit + Trim Baard', amount: 4500,
      payment_method: null, status: 'no_show', cash_checked: false,
      is_manual: false, sort_order: 3, created_at: '', updated_at: '',
    },
    {
      id: '4', date, time: '10:30', google_event_id: 'g4', client_name: 'Kris Maes',
      service_id: 'herensnit', description: 'Herensnit', amount: 2800,
      payment_method: null, status: 'pending', cash_checked: false,
      is_manual: false, sort_order: 4, created_at: '', updated_at: '',
    },
    {
      id: '5', date, time: '11:00', google_event_id: 'g5', client_name: 'Marc Vermeersch',
      service_id: 'scheren-baard-full', description: 'Scheren Baard Full', amount: 3800,
      payment_method: null, status: 'pending', cash_checked: false,
      is_manual: false, sort_order: 5, created_at: '', updated_at: '',
    },
    {
      id: '6', date, time: '11:45', google_event_id: 'g6', client_name: 'Lucas Van Damme',
      service_id: 'trim-hoofd-scheren-contour', description: 'Trim Hoofd + Scheren Baard Contour', amount: 4900,
      payment_method: null, status: 'pending', cash_checked: false,
      is_manual: false, sort_order: 6, created_at: '', updated_at: '',
    },
  ];
}

export function useTransactions(date: string) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [useMock, setUseMock] = useState(true);

  // Fetch transactions from API or use mock data
  useEffect(() => {
    async function fetchTransactions() {
      setLoading(true);
      try {
        const res = await fetch(`/api/transactions?date=${date}`);
        if (res.ok) {
          const data = await res.json();
          setTransactions(data);
          setUseMock(false);
        } else {
          // API not available, use mock data
          setTransactions(getMockTransactions(date));
          setUseMock(true);
        }
      } catch {
        // No API, use mock data
        setTransactions(getMockTransactions(date));
        setUseMock(true);
      }
      setLoading(false);
    }

    fetchTransactions();
  }, [date]);

  const updateTransaction = useCallback(async (id: string, updates: Partial<Transaction>) => {
    // Optimistic update
    setTransactions(prev => prev.map(t =>
      t.id === id ? { ...t, ...updates, updated_at: new Date().toISOString() } : t
    ));

    // Persist to API if available
    if (!useMock) {
      try {
        await fetch(`/api/transactions/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        });
      } catch {
        // Silent fail - data is still in local state
      }
    }
  }, [useMock]);

  const addTransaction = useCallback(async (transaction: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>) => {
    if (!useMock) {
      try {
        const res = await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(transaction),
        });
        if (res.ok) {
          const newTransaction = await res.json();
          setTransactions(prev => [...prev, newTransaction]);
          return;
        }
      } catch {
        // Fall through to local-only add
      }
    }

    // Local-only add
    const newTransaction: Transaction = {
      ...transaction,
      id: `manual-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setTransactions(prev => [...prev, newTransaction]);
  }, [useMock]);

  const deleteTransaction = useCallback(async (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));

    if (!useMock) {
      try {
        await fetch(`/api/transactions/${id}`, { method: 'DELETE' });
      } catch {
        // Silent fail
      }
    }
  }, [useMock]);

  return {
    transactions,
    loading,
    useMock,
    updateTransaction,
    addTransaction,
    deleteTransaction,
  };
}
