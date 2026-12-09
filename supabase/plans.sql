create table if not exists public.adaptive_plans (id uuid primary key, owner_token uuid not null, data jsonb not null, revision integer not null default 0);
alter table public.adaptive_plans enable row level security;
revoke all on public.adaptive_plans from anon, authenticated;
grant all on public.adaptive_plans to service_role;
