-- Run once in Supabase > SQL Editor.
create table if not exists kv (key text primary key, value jsonb not null);
alter table kv enable row level security;  -- no policies: only the server's secret key can read or write
