-- Run this once in your Supabase project's SQL editor
-- (Supabase dashboard → SQL Editor → New query → paste → Run)

create table if not exists kv_store (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

-- This is a private two-person household app with no login screen,
-- so we allow the public anon key to read and write freely.
-- Keep the project URL/key private (don't post them publicly) since
-- anyone with them could read or edit the menu data.
alter table kv_store enable row level security;

create policy "Allow anon read" on kv_store
  for select using (true);

create policy "Allow anon write" on kv_store
  for insert with check (true);

create policy "Allow anon update" on kv_store
  for update using (true);

create policy "Allow anon delete" on kv_store
  for delete using (true);
