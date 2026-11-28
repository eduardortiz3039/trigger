create table if not exists public.trigger_payments (id uuid primary key, qr_id text unique, cents integer not null check(cents between 1 and 100), actions jsonb not null, status text not null default 'pending', transaction_id text unique, results jsonb, created_at timestamptz default now());
alter table public.trigger_payments enable row level security;
revoke all on public.trigger_payments from anon, authenticated;
grant select,insert,update on public.trigger_payments to service_role;
