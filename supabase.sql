-- Run once in Supabase > SQL Editor.
create table if not exists kv (key text primary key, value jsonb not null);
alter table kv enable row level security;  -- no policies: the public cannot read or write
grant all on table public.kv to service_role;  -- only the server's secret key may use the table
