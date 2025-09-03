-- Extensions
create extension if not exists pgcrypto;
create extension if not exists "uuid-ossp";

-- User roles mapping
create table if not exists user_roles (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null unique,
  role text not null check (role in ('admin','performer','customer')),
  permissions jsonb default '{}'::jsonb,
  created_at timestamp with time zone default now()
);

-- Services
create table if not exists services (
  id uuid primary key default uuid_generate_v4(),
  service_code text unique not null,
  category text not null check (category in ('waitress','lap_dance','strip_show','xxx_show')),
  name text not null,
  description text,
  price_type text not null check (price_type in ('hourly','flat')),
  base_price_cents int not null,
  min_price_cents int,
  max_price_cents int,
  duration_minutes int,
  active boolean default true,
  created_at timestamptz default now()
);

-- Performers
create table if not exists performers (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text,
  phone_encrypted text,
  whatsapp_encrypted text,
  services text[] default '{}'::text[],
  hourly_rate_cents int,
  payid text,
  emergency_contact_encrypted text,
  active boolean default true,
  created_at timestamptz default now(),
  user_id uuid references auth.users(id) on delete set null
);

-- Venues
create table if not exists venues (
  id uuid primary key default uuid_generate_v4(),
  address text not null,
  lat double precision,
  lng double precision,
  venue_type text,
  created_at timestamptz default now()
);

-- Bookings
create table if not exists bookings (
  id uuid primary key default uuid_generate_v4(),
  service_id uuid references services(id) not null,
  performer_id uuid references performers(id),
  customer_name_encrypted text not null,
  customer_email_encrypted text not null,
  customer_phone_encrypted text not null,
  venue_address_encrypted text,
  event_date timestamptz not null,
  duration_minutes int,
  special_requests_encrypted text,
  total_price_cents int not null,
  deposit_paid_cents int default 0,
  status text not null default 'pending' check (status in ('pending','confirmed','assigned','completed','cancelled')),
  payment_method text default 'payid',
  payment_reference text,
  payment_verified_at timestamptz,
  booking_reference text unique not null,
  created_at timestamptz default now()
);

-- Messages
create table if not exists messages (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid references bookings(id) on delete cascade not null,
  sender_type text not null check (sender_type in ('system','admin','performer','customer')),
  receiver_type text not null check (receiver_type in ('customer','performer','admin')),
  message_type text not null check (message_type in ('sms','whatsapp','note')),
  content jsonb not null,
  status text default 'queued' check (status in ('queued','sent','delivered','failed')),
  sent_at timestamptz
);

create table if not exists message_templates (
  id uuid primary key default uuid_generate_v4(),
  name text unique not null,
  type text not null check (type in ('sms','whatsapp')),
  category text not null,
  content text not null,
  variables text[] default '{}'::text[],
  active boolean default true
);

-- Earnings & extensions
create table if not exists performer_earnings (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid references bookings(id) on delete cascade not null,
  performer_id uuid references performers(id) on delete cascade not null,
  base_service_fee_cents int default 0,
  extension_fee_cents int default 0,
  total_earnings_cents int default 0,
  referral_fee_cents int default 0,
  net_payment_cents int default 0,
  created_at timestamptz default now()
);

create table if not exists service_extensions (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid references bookings(id) on delete cascade not null,
  duration_minutes int not null,
  total_fee_cents int not null,
  customer_payment_method text not null check (customer_payment_method in ('cash','payid','card')),
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz default now(),
  approved boolean default false,
  approved_by uuid references auth.users(id),
  approved_at timestamptz
);

create table if not exists payment_requests (
  id uuid primary key default uuid_generate_v4(),
  performer_id uuid references performers(id) on delete cascade not null,
  total_earnings_cents int not null,
  referral_fee_cents int not null,
  net_payment_cents int not null,
  performer_payid text not null,
  status text not null default 'pending' check (status in ('pending','approved','paid','rejected')),
  created_at timestamptz default now(),
  approved_by uuid references auth.users(id),
  paid_at timestamptz
);

-- Audit log
create table if not exists audit_log (
  id uuid primary key default uuid_generate_v4(),
  table_name text not null,
  operation text not null,
  record_id uuid,
  old_values jsonb,
  new_values jsonb,
  user_id uuid,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists idx_bookings_ref on bookings(booking_reference);
create index if not exists idx_bookings_status on bookings(status);
create index if not exists idx_messages_booking on messages(booking_id);
create index if not exists idx_performer_user on performers(user_id);