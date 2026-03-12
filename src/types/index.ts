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

// Dagontvangstenboek: samenvatting per dag
export interface DaySummaryData {
  date: string;
  clientCount: number;
  noShowCount: number;
  cashTotal: number;       // eurocenten
  bancontactTotal: number;
  dayTotal: number;
  correctedTotal: number;  // minus no-show bedragen
  isClosed: boolean;
}

// Maandoverzicht
export interface MonthSummaryData {
  month: string;           // YYYY-MM
  days: DaySummaryData[];
  totalCash: number;
  totalBancontact: number;
  grandTotal: number;
  totalCorrected: number;
  totalClients: number;
  totalNoShows: number;
  workingDays: number;
}

// Kasboek: lopend kassaldo
export interface KasboekEntry {
  date: string;
  description: string;
  cashIn: number;
  cashOut: number;
  balance: number;
}
