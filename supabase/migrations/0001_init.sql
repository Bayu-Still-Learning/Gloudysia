create table public.worlds (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  state jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index worlds_owner on public.worlds (owner_id);
create table public.world_members (
  world_id uuid not null references public.worlds on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  bag jsonb not null default '{"inv":{},"sample":null}',
  updated_at timestamptz not null default now(),
  primary key (world_id, user_id)
);
alter table public.worlds enable row level security;
alter table public.world_members enable row level security;
-- browser hanya boleh membaca miliknya; semua penulisan lewat server (service role)
create policy "baca dunia sendiri" on public.worlds for select using (owner_id = auth.uid());
create policy "baca tas sendiri" on public.world_members for select using (user_id = auth.uid());
