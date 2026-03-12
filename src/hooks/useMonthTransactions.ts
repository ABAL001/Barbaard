'use client';

import { useState, useEffect } from 'react';
import { Transaction, DaySummaryData, MonthSummaryData } from '@/types';
import { getMockMonthTransactions } from '@/lib/mockData';

function getDaysInMonth(monthStr: string): string[] {
  const [year, month] = monthStr.split('-').map(Number);
  const days: string[] = [];
  const count = new Date(year, month, 0).getDate();
  for (let d = 1; d <= count; d++) {
    days.push(`${year}-${month.toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`);
  }
  return days;
}

function aggregateDay(date: string, transactions: Transaction[]): DaySummaryData {
  const completed = transactions.filter(t => t.status === 'completed');
  const noShows = transactions.filter(t => t.status === 'no_show');

  const cashTotal = completed
    .filter(t => t.payment_method === 'cash')
    .reduce((sum, t) => sum + t.amount, 0);

  const bancontactTotal = completed
    .filter(t => t.payment_method === 'bancontact')
    .reduce((sum, t) => sum + t.amount, 0);

  const dayTotal = cashTotal + bancontactTotal;
  const noShowTotal = noShows.reduce((sum, t) => sum + t.amount, 0);

  return {
    date,
    clientCount: transactions.filter(t => t.status !== 'no_show').length,
    noShowCount: noShows.length,
    cashTotal,
    bancontactTotal,
    dayTotal,
    correctedTotal: dayTotal + noShowTotal, // noShowTotal telt mee als "gemist"
    isClosed: transactions.length === 0,
  };
}

function buildMonthSummary(month: string, dayMap: Map<string, Transaction[]>): MonthSummaryData {
  const allDates = getDaysInMonth(month);
  const days: DaySummaryData[] = allDates.map(date => {
    const transactions = dayMap.get(date) || [];
    return aggregateDay(date, transactions);
  });

  const openDays = days.filter(d => !d.isClosed);

  return {
    month,
    days,
    totalCash: openDays.reduce((sum, d) => sum + d.cashTotal, 0),
    totalBancontact: openDays.reduce((sum, d) => sum + d.bancontactTotal, 0),
    grandTotal: openDays.reduce((sum, d) => sum + d.dayTotal, 0),
    totalCorrected: openDays.reduce((sum, d) => sum + d.correctedTotal, 0),
    totalClients: openDays.reduce((sum, d) => sum + d.clientCount, 0),
    totalNoShows: openDays.reduce((sum, d) => sum + d.noShowCount, 0),
    workingDays: openDays.length,
  };
}

export function useMonthTransactions(month: string) {
  const [summary, setSummary] = useState<MonthSummaryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [useMock, setUseMock] = useState(true);

  useEffect(() => {
    async function fetchMonth() {
      setLoading(true);
      try {
        const res = await fetch(`/api/transactions/month?month=${month}`);
        if (res.ok) {
          const data: Transaction[] = await res.json();
          // Groepeer per datum
          const dayMap = new Map<string, Transaction[]>();
          for (const t of data) {
            const existing = dayMap.get(t.date) || [];
            existing.push(t);
            dayMap.set(t.date, existing);
          }
          setSummary(buildMonthSummary(month, dayMap));
          setUseMock(false);
        } else {
          throw new Error('API not available');
        }
      } catch {
        // Mock mode
        const dayMap = getMockMonthTransactions(month);
        setSummary(buildMonthSummary(month, dayMap));
        setUseMock(true);
      }
      setLoading(false);
    }

    fetchMonth();
  }, [month]);

  return { summary, loading, useMock };
}
