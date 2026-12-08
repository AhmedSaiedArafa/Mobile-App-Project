-- SwiftFlow Database Schema
-- Run this in the Supabase SQL Editor FIRST, before functions.sql and seed.sql.

-- ============================================================
-- STATIC CATALOG TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS banks (
  id   TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_ar TEXT,
  short TEXT NOT NULL,
  color TEXT
);

CREATE TABLE IF NOT EXISTS bill_categories (
  id   TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  name_ar TEXT,
  icon TEXT,
  accent TEXT,
  mode TEXT NOT NULL CHECK (mode IN ('inquiry', 'amount')),
  field_label TEXT,
  field_label_ar TEXT,
  field_placeholder TEXT,
  field_placeholder_ar TEXT,
  field_keyboard TEXT DEFAULT 'number-pad',
  field_min INT DEFAULT 0,
  field_max INT DEFAULT 50
);

CREATE TABLE IF NOT EXISTS providers (
  id          TEXT PRIMARY KEY,
  category_id TEXT NOT NULL REFERENCES bill_categories(id),
  name        TEXT NOT NULL,
  name_ar     TEXT,
  short       TEXT,
  color       TEXT,
  services    TEXT[]
);

CREATE TABLE IF NOT EXISTS faqs (
  id          TEXT PRIMARY KEY,
  category    TEXT NOT NULL,
  question    TEXT NOT NULL,
  question_ar TEXT,
  answer      TEXT NOT NULL,
  answer_ar   TEXT,
  sort_order  INT DEFAULT 0
);

-- ============================================================
-- USER TABLES
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id        UUID UNIQUE,  -- Supabase Auth uid
  full_name      TEXT NOT NULL,
  full_name_ar   TEXT,
  phone          TEXT UNIQUE NOT NULL,
  email          TEXT UNIQUE,
  national_id    TEXT UNIQUE NOT NULL,
  pin_hash       TEXT NOT NULL,
  pin_attempts   INT DEFAULT 0,
  pin_locked_until TIMESTAMPTZ,
  verified       BOOLEAN DEFAULT FALSE,
  member_since   TIMESTAMPTZ DEFAULT now(),
  lang           TEXT DEFAULT 'en' CHECK (lang IN ('en', 'ar')),
  dark_mode      BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMPTZ DEFAULT now(),
  updated_at     TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_settings (
  user_id            UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  biometric          BOOLEAN DEFAULT TRUE,
  hide_balance       BOOLEAN DEFAULT FALSE,
  login_alerts       BOOLEAN DEFAULT TRUE,
  push               BOOLEAN DEFAULT TRUE,
  transaction_alerts BOOLEAN DEFAULT TRUE,
  bill_reminders     BOOLEAN DEFAULT TRUE,
  offers             BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS linked_accounts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  bank_id         TEXT NOT NULL REFERENCES banks(id),
  account_name    TEXT,
  account_name_ar TEXT,
  account_number  TEXT NOT NULL,
  masked_number   TEXT,
  holder_name     TEXT NOT NULL,
  account_type    TEXT NOT NULL CHECK (account_type IN ('Savings', 'Current')),
  balance         NUMERIC(15,2) DEFAULT 0,
  currency        TEXT DEFAULT 'EGP',
  status          TEXT DEFAULT 'Active',
  linked_on       TIMESTAMPTZ DEFAULT now(),
  logo            TEXT,
  logo_bg         TEXT DEFAULT '#EEEEEE',
  logo_fg         TEXT DEFAULT '#333333',
  UNIQUE(user_id, account_number)
);

CREATE TABLE IF NOT EXISTS ipa_addresses (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  address    TEXT UNIQUE NOT NULL,
  account_id UUID NOT NULL REFERENCES linked_accounts(id) ON DELETE CASCADE,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS recipients (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name                TEXT NOT NULL,
  name_ar             TEXT,
  ipa                 TEXT,
  mobile              TEXT,
  bank_code           TEXT,
  bank_account_number TEXT,
  is_favorite         BOOLEAN DEFAULT FALSE,
  accent              TEXT DEFAULT 'blue',
  created_at          TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transactions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type            TEXT NOT NULL CHECK (type IN ('sent', 'received', 'bill')),
  title           TEXT NOT NULL,
  title_ar        TEXT,
  amount          NUMERIC(15,2) NOT NULL,
  fee             NUMERIC(10,2) DEFAULT 0,
  reference       TEXT UNIQUE NOT NULL,
  status          TEXT NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'failed', 'pending')),
  from_label      TEXT,
  to_label        TEXT,
  method          TEXT,
  method_ar       TEXT,
  from_account_id UUID REFERENCES linked_accounts(id),
  to_ipa          TEXT,
  to_mobile       TEXT,
  to_bank_account TEXT,
  purpose         TEXT,
  note            TEXT,
  provider_id     TEXT,
  category_id     TEXT,
  bill_reference  TEXT,
  created_at      TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type       TEXT NOT NULL CHECK (type IN ('transaction', 'security', 'bill', 'offer')),
  title      TEXT NOT NULL,
  title_ar   TEXT,
  body       TEXT NOT NULL,
  body_ar    TEXT,
  read       BOOLEAN DEFAULT FALSE,
  link       TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS trusted_devices (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_name TEXT NOT NULL,
  os          TEXT,
  icon        TEXT DEFAULT 'phone-portrait',
  location    TEXT,
  location_ar TEXT,
  is_current  BOOLEAN DEFAULT FALSE,
  last_active_at TIMESTAMPTZ DEFAULT now(),
  added_on    TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS saved_billers (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nickname    TEXT NOT NULL,
  nickname_ar TEXT,
  category_id TEXT NOT NULL REFERENCES bill_categories(id),
  provider_id TEXT NOT NULL REFERENCES providers(id),
  reference   TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS support_tickets (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ticket_number TEXT UNIQUE NOT NULL,
  issue_type    TEXT NOT NULL,
  reference     TEXT,
  details       TEXT NOT NULL,
  status        TEXT DEFAULT 'open',
  created_at    TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- INDEXES
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_linked_accounts_user ON linked_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_ipa_addresses_user ON ipa_addresses(user_id);
CREATE INDEX IF NOT EXISTS idx_ipa_addresses_address ON ipa_addresses(address);
CREATE INDEX IF NOT EXISTS idx_recipients_user ON recipients(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_created ON transactions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_reference ON transactions(reference);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_trusted_devices_user ON trusted_devices(user_id);
CREATE INDEX IF NOT EXISTS idx_saved_billers_user ON saved_billers(user_id);
CREATE INDEX IF NOT EXISTS idx_providers_category ON providers(category_id);
CREATE INDEX IF NOT EXISTS idx_users_auth_id ON users(auth_id);
CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);

-- ============================================================
-- ROW LEVEL SECURITY (enabled on every table, but the server
-- uses the service-role key which bypasses RLS; this is a
-- safety net if the anon key is ever used by mistake)
-- ============================================================

ALTER TABLE users           ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings   ENABLE ROW LEVEL SECURITY;
ALTER TABLE linked_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ipa_addresses   ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipients      ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions    ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications   ENABLE ROW LEVEL SECURITY;
ALTER TABLE trusted_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_billers   ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read/write only their own rows
CREATE POLICY users_own ON users FOR ALL USING (auth.uid() = auth_id);
CREATE POLICY settings_own ON user_settings FOR ALL USING (
  user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
);
CREATE POLICY accounts_own ON linked_accounts FOR ALL USING (
  user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
);
CREATE POLICY ipas_own ON ipa_addresses FOR ALL USING (
  user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
);
CREATE POLICY recipients_own ON recipients FOR ALL USING (
  user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
);
CREATE POLICY transactions_own ON transactions FOR ALL USING (
  user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
);
CREATE POLICY notifications_own ON notifications FOR ALL USING (
  user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
);
CREATE POLICY devices_own ON trusted_devices FOR ALL USING (
  user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
);
CREATE POLICY billers_own ON saved_billers FOR ALL USING (
  user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
);
CREATE POLICY tickets_own ON support_tickets FOR ALL USING (
  user_id IN (SELECT id FROM users WHERE auth_id = auth.uid())
);

-- Catalog tables: readable by everyone
ALTER TABLE banks           ENABLE ROW LEVEL SECURITY;
ALTER TABLE bill_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE providers       ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs            ENABLE ROW LEVEL SECURITY;

CREATE POLICY banks_read ON banks FOR SELECT USING (true);
CREATE POLICY categories_read ON bill_categories FOR SELECT USING (true);
CREATE POLICY providers_read ON providers FOR SELECT USING (true);
CREATE POLICY faqs_read ON faqs FOR SELECT USING (true);

-- ============================================================
-- GRANTS: Supabase roles need explicit table privileges.
-- The backend uses only the service_role key, so it gets full
-- access.  anon / authenticated only need catalog reads.
-- ============================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- service_role: full access to every table, sequence, and function
GRANT ALL ON ALL TABLES    IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- anon / authenticated: read-only on catalog tables
GRANT SELECT ON banks, bill_categories, providers, faqs TO anon, authenticated;
