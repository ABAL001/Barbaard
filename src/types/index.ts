export interface Service {
  id: string;
  name: string;
  price: number; // in eurocenten (2800 = €28,00)
  duration: number; // in minuten
}

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  time: string | null; // HH:MM
  google_event_id: string | null;
  client_name: string | null;
  service_id: string | null;
  description: string;
  amount: number; // in eurocenten
  payment_method: 'cash' | 'bancontact' | null;
  status: 'pending' | 'completed' | 'no_show';
  cash_checked: boolean;
  is_manual: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type TransactionCreate = Omit<Transaction, 'id' | 'created_at' | 'updated_at'>;
export type TransactionUpdate = Partial<Pick<Transaction, 'payment_method' | 'status' | 'cash_checked' | 'description' | 'amount' | 'service_id' | 'sort_order'>>;
