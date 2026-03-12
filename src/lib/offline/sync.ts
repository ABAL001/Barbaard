import { getPendingSyncItems, clearSyncItem } from './db';

/**
 * Process all pending sync items when back online.
 * Returns the number of successfully synced items.
 */
export async function processSyncQueue(): Promise<number> {
  const items = await getPendingSyncItems();
  let synced = 0;

  for (const item of items) {
    try {
      const method = item.type === 'create' ? 'POST'
        : item.type === 'update' ? 'PATCH'
        : 'DELETE';

      const res = await fetch(item.endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: item.type !== 'delete' ? JSON.stringify(item.payload) : undefined,
      });

      if (res.ok) {
        await clearSyncItem(item.id);
        synced++;
      }
    } catch {
      // Still offline or server error - stop trying, will retry later
      break;
    }
  }

  return synced;
}
