-- Paste this whole file into the Supabase SQL Editor and run it once.
-- Creates the three tables the dialer uses: users, calls, contacts.

create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  password_hash text not null,
  display_name text,
  created_at timestamptz default now()
);

create table if not exists calls (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  to_number text not null,
  status text default 'initiated',
  duration_seconds integer,
  twilio_call_sid text,
  created_at timestamptz default now()
);

create index if not exists calls_user_created_idx on calls(user_id, created_at desc);

create table if not exists contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  name text not null,
  phone_number text not null,
  created_at timestamptz default now()
);

create index if not exists contacts_user_idx on contacts(user_id, name);
