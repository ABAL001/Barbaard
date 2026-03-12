import { openDB, IDBPDatabase } from 'idb';
import { Transaction } from '@/types';

const DB_NAME = 'barbaard';
const DB_VERSION = 1;

interface BarBaardDB {
  transactions: {
    key: string;
    value: Transaction;
    indexes: { 'by-date': string };
  };
  pending_sync: {
    key: number;
    value: {
      id: number;
      type: 'create' | 'update' | 'delete';
      endpoint: string;
      payload: Record<string, unknown>;
      created_at: string;
    };
  };
}

let dbPromise: Promise<IDBPDatabase<BarBaardDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<BarBaardDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Transactions store
        const txStore = db.createObjectStore('transactions', { keyPath: 'id' });
        txStore.createIndex('by-date', 'date');

        // Pending sync queue
        db.createObjectStore('pending_sync', { keyPath: 'id', autoIncrement: true });
      },
    });
  }
  return dbPromise;
}

// === Transactions ===

export async function getTransactionsByDate(date: string): Promise<Transaction[]> {
  const db = await getDB();
  return db.getAllFromIndex('transactions', 'by-date', date);
}

export async function putTransaction(transaction: Transaction): Promise<void> {
  const db = await getDB();
  await db.put('transactions', transaction);
}

export async function putTransactions(transactions: Transaction[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('transactions', 'readwrite');
  await Promise.all(transactions.map(t => tx.store.put(t)));
  await tx.done;
}

export async function deleteTransactionLocal(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('transactions', id);
}

// === Sync Queue ===

export async function addToSyncQueue(item: Omit<BarBaardDB['pending_sync']['value'], 'id' | 'created_at'>): Promise<void> {
  const db = await getDB();
  await db.add('pending_sync', {
    ...item,
    id: Date.now(),
    created_at: new Date().toISOString(),
  } as BarBaardDB['pending_sync']['value']);
}

export async function getPendingSyncItems() {
  const db = await getDB();
  return db.getAll('pending_sync');
}

export async function clearSyncItem(id: number): Promise<void> {
  const db = await getDB();
  await db.delete('pending_sync', id);
}

export async function getPendingSyncCount(): Promise<number> {
  const db = await getDB();
  return db.count('pending_sync');
}
