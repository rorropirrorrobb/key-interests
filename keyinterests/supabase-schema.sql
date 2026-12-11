-- KeyInterests: run this in Supabase SQL Editor.
create table if not exists public.ideas (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  profile jsonb not null default '{}'::jsonb,
  ideas jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists ideas_session_created_idx on public.ideas (session_id, created_at desc);
alter table public.ideas enable row level security;
-- Access is intentionally server-only through the service-role key in the API route.
-- Do not expose SUPABASE_SERVICE_ROLE_KEY in NEXT_PUBLIC_* variables.
