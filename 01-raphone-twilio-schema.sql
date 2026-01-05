-- Raphone Supabase Schema with Twilio Integration

-- Enable extensions
create extension if not exists "uuid-ossp";

-- ============================================
-- USERS & ACCOUNTS
-- ============================================

create table if not exists users (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  phone_number text unique,
  password_hash text not null,
  first_name text,
  last_name text,
  avatar_url text,
  credits_balance decimal(10, 2) default 0,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ============================================
-- VIRTUAL PHONE NUMBERS
-- ============================================

create table if not exists virtual_numbers (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  phone_number text unique not null,
  twilio_sid text unique,
  country_code text not null,
  friendly_name text,
  is_active boolean default true,
  monthly_cost decimal(10, 2) default 9.99,
  purchased_at timestamp with time zone default now(),
  expires_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ============================================
-- CONTACTS
-- ============================================

create table if not exists contacts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  name text not null,
  phone_number text not null,
  email text,
  avatar_url text,
  is_blocked boolean default false,
  last_contacted_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ============================================
-- CALL HISTORY
-- ============================================

create table if not exists calls (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  virtual_number_id uuid not null references virtual_numbers(id),
  contact_phone text not null,
  call_direction text not null check (call_direction in ('inbound', 'outbound')),
  duration_seconds integer default 0,
  status text not null check (status in ('completed', 'failed', 'no-answer', 'busy', 'declined')),
  cost_deducted decimal(10, 2) default 0,
  twilio_call_sid text unique,
  country_code text,
  recording_url text,
  notes text,
  started_at timestamp with time zone not null,
  ended_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- ============================================
-- MESSAGES (SMS/TEXT)
-- ============================================

create table if not exists messages (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  virtual_number_id uuid not null references virtual_numbers(id),
  contact_phone text not null,
  message_direction text not null check (message_direction in ('inbound', 'outbound')),
  body text not null,
  cost_deducted decimal(10, 2) default 0,
  twilio_message_sid text unique,
  country_code text,
  status text not null check (status in ('sent', 'failed', 'received', 'pending')),
  sent_at timestamp with time zone,
  delivered_at timestamp with time zone,
  created_at timestamp with time zone default now()
);

-- ============================================
-- CONVERSATIONS (grouped SMS)
-- ============================================

create table if not exists conversations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  contact_phone text not null,
  contact_id uuid references contacts(id),
  last_message_at timestamp with time zone,
  message_count integer default 0,
  is_archived boolean default false,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- ============================================
-- PRICING RATES BY COUNTRY
-- ============================================

create table if not exists pricing_rates (
  id uuid primary key default uuid_generate_v4(),
  country_code text unique not null,
  country_name text not null,
  call_rate_per_minute decimal(10, 4) default 0.02,
  sms_rate_per_message decimal(10, 4) default 0.0067,
  updated_at timestamp with time zone default now()
);

-- ============================================
-- CREDIT TRANSACTIONS
-- ============================================

create table if not exists credit_transactions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references users(id) on delete cascade,
  transaction_type text not null check (transaction_type in ('purchase', 'usage', 'refund')),
  amount decimal(10, 2) not null,
  related_call_id uuid references calls(id),
  related_message_id uuid references messages(id),
  description text,
  balance_before decimal(10, 2),
  balance_after decimal(10, 2),
  created_at timestamp with time zone default now()
);

-- ============================================
-- INDEXES
-- ============================================

create index if not exists idx_virtual_numbers_user_id on virtual_numbers(user_id);
create index if not exists idx_virtual_numbers_phone on virtual_numbers(phone_number);
create index if not exists idx_contacts_user_id on contacts(user_id);
create index if not exists idx_calls_user_id on calls(user_id);
create index if not exists idx_calls_virtual_number_id on calls(virtual_number_id);
create index if not exists idx_calls_started_at on calls(started_at);
create index if not exists idx_messages_user_id on messages(user_id);
create index if not exists idx_messages_virtual_number_id on messages(virtual_number_id);
create index if not exists idx_messages_created_at on messages(created_at);
create index if not exists idx_conversations_user_id on conversations(user_id);
create index if not exists idx_conversations_contact_phone on conversations(contact_phone);
create index if not exists idx_credit_transactions_user_id on credit_transactions(user_id);
create index if not exists idx_pricing_rates_country on pricing_rates(country_code);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

alter table users enable row level security;
alter table virtual_numbers enable row level security;
alter table contacts enable row level security;
alter table calls enable row level security;
alter table messages enable row level security;
alter table conversations enable row level security;
alter table credit_transactions enable row level security;

-- Users can only see their own profile
create policy "Users can see own profile" on users
  for select using (auth.uid() = id);

create policy "Users can update own profile" on users
  for update using (auth.uid() = id);

-- Users can only see their own virtual numbers
create policy "Users can see own virtual numbers" on virtual_numbers
  for select using (auth.uid() = user_id);

create policy "Users can manage own virtual numbers" on virtual_numbers
  for all using (auth.uid() = user_id);

-- Users can only see their own contacts
create policy "Users can see own contacts" on contacts
  for select using (auth.uid() = user_id);

create policy "Users can manage own contacts" on contacts
  for all using (auth.uid() = user_id);

-- Users can only see their own calls
create policy "Users can see own calls" on calls
  for select using (auth.uid() = user_id);

create policy "Users can create calls" on calls
  for insert with check (auth.uid() = user_id);

-- Users can only see their own messages
create policy "Users can see own messages" on messages
  for select using (auth.uid() = user_id);

create policy "Users can create messages" on messages
  for insert with check (auth.uid() = user_id);

-- Users can only see their own conversations
create policy "Users can see own conversations" on conversations
  for select using (auth.uid() = user_id);

create policy "Users can manage own conversations" on conversations
  for all using (auth.uid() = user_id);

-- Users can only see their own credit transactions
create policy "Users can see own transactions" on credit_transactions
  for select using (auth.uid() = user_id);

-- Pricing rates are public (no RLS needed, but can be read by anyone)
alter table pricing_rates disable row level security;

-- ============================================
-- INITIAL PRICING DATA
-- ============================================

insert into pricing_rates (country_code, country_name, call_rate_per_minute, sms_rate_per_message) values
  ('US', 'United States', 0.02, 0.0067),
  ('CA', 'Canada', 0.02, 0.0067),
  ('GB', 'United Kingdom', 0.02, 0.0067),
  ('AU', 'Australia', 0.02, 0.0075),
  ('IN', 'India', 0.02, 0.0050),
  ('BR', 'Brazil', 0.02, 0.0080),
  ('MX', 'Mexico', 0.02, 0.0067),
  ('DE', 'Germany', 0.02, 0.0067),
  ('FR', 'France', 0.02, 0.0067),
  ('JP', 'Japan', 0.02, 0.0080)
on conflict (country_code) do nothing;
