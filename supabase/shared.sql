create table if not exists public.trigger_shared (id uuid primary key, data jsonb not null, keys jsonb not null, revision integer not null default 0);
alter table public.trigger_shared enable row level security;
revoke all on public.trigger_shared from anon, authenticated;
grant all on public.trigger_shared to service_role;
