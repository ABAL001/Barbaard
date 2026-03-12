'use client';

import { useState, useEffect, useCallback } from 'react';
import { processSyncQueue } from '@/lib/offline/sync';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  const sync = useCallback(async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      await processSyncQueue();
    } catch {
      // Silent fail
    }
    setIsSyncing(false);
  }, [isSyncing]);

  useEffect(() => {
    setIsOnline(navigator.onLine);

    const handleOnline = () => {
      setIsOnline(true);
      sync(); // Auto-sync when back online
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [sync]);

  return { isOnline, isSyncing, sync };
}
