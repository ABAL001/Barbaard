-- BarBaard: Initial database schema

-- Transactions table: one row per appointment/service
CREATE TABLE transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL,
  time TIME,
  google_event_id TEXT UNIQUE,
  client_name TEXT,
  service_id TEXT,
  description TEXT NOT NULL,
  amount INTEGER NOT NULL, -- in eurocenten (2800 = €28,00)
  payment_method TEXT CHECK (payment_method IN ('cash', 'bancontact')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'no_show')),
  cash_checked BOOLEAN NOT NULL DEFAULT FALSE,
  is_manual BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast date-based queries (main use case)
CREATE INDEX idx_transactions_date ON transactions(date);

-- Index for deduplication when syncing from Google Calendar
CREATE INDEX idx_transactions_google_event ON transactions(google_event_id) WHERE google_event_id IS NOT NULL;

-- Settings table: key-value store for tokens and config
CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Service aliases: learned mappings from calendar titles to service IDs
CREATE TABLE service_aliases (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  normalized_title TEXT UNIQUE NOT NULL,
  service_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Auto-update updated_at on transactions
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_transactions_updated_at
  BEFORE UPDATE ON transactions
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
