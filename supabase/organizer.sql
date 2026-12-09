create table if not exists public.trigger_organizer (id uuid primary key, owner_id uuid not null references auth.users(id) on delete cascade, data jsonb not null, revision integer not null default 0);
alter table public.trigger_organizer enable row level security;
revoke all on public.trigger_organizer from anon, authenticated;
grant all on public.trigger_organizer to service_role;
