'use client';

import { useState, useEffect, useCallback } from 'react';
import { Transaction } from '@/types';
import { getMockTransactions } from '@/lib/mockData';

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
