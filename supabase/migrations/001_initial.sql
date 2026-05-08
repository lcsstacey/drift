-- Drift initial schema. Verbatim from drift-spec.md (pp. 3–5).
-- Run in Supabase SQL editor for the project. RLS enabled on every table.

create table items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  type text not null check (type in ('link', 'thought', 'intention', 'reflection')),
  url text,
  spark_note text,
  title text,
  thumbnail text,
  channel text,
  source text not null,
  summary text not null,
  key_takeaway text,
  category text not null,
  watched boolean not null default false,
  archived boolean not null default false,
  pinned boolean not null default false,
  surfaced_item_id uuid references items(id) on delete set null,
  surfaced_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index items_user_created_idx on items(user_id, created_at desc);
create index items_user_filter_idx on items(user_id, watched, archived);
create index items_user_type_idx on items(user_id, type, created_at desc);

alter table items enable row level security;
create policy "users own items" on items for all using (auth.uid() = user_id);

create table user_settings (
  user_id uuid primary key references auth.users,
  mode text not null default 'light' check (mode in ('light', 'twilight', 'night')),
  active_page text not null default 'drift' check (active_page in ('drift', 'today')),
  updated_at timestamptz not null default now()
);

alter table user_settings enable row level security;
create policy "users own settings" on user_settings for all using (auth.uid() = user_id);

create table youtube_credentials (
  user_id uuid primary key references auth.users,
  access_token text not null,
  refresh_token text not null,
  expires_at timestamptz,
  updated_at timestamptz not null default now()
);

alter table youtube_credentials enable row level security;
create policy "users own creds" on youtube_credentials for all using (auth.uid() = user_id);
