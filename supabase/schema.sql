-- Make Brand: accounts and workspaces.
-- Run once in Supabase → SQL Editor. Safe to run again.

create table if not exists public.workspaces (
  id            uuid primary key default gen_random_uuid(),
  owner         uuid not null unique references auth.users(id) on delete cascade,
  name          text not null default 'My school' check (char_length(name) between 1 and 120),
  plan          text not null default 'trial' check (plan in ('trial', 'pro', 'expired')),
  trial_ends_at timestamptz not null default (now() + interval '3 days'),
  created_at    timestamptz not null default now()
);

-- Also update the default on a table that already exists.
alter table public.workspaces alter column trial_ends_at set default (now() + interval '3 days');

alter table public.workspaces enable row level security;

drop policy if exists "read own workspace" on public.workspaces;
create policy "read own workspace" on public.workspaces
  for select using (auth.uid() = owner);

drop policy if exists "rename own workspace" on public.workspaces;
create policy "rename own workspace" on public.workspaces
  for update using (auth.uid() = owner) with check (auth.uid() = owner);

-- A user may create only their own workspace, and only as a fresh trial.
drop policy if exists "create own trial" on public.workspaces;
create policy "create own trial" on public.workspaces
  for insert with check (
    auth.uid() = owner and plan = 'trial'
    and trial_ends_at <= now() + interval '3 days 1 minute'
  );

-- Users may change the name only. Plan and trial date are changed by you, in the dashboard.
revoke update on public.workspaces from anon, authenticated;
grant update (name) on public.workspaces to authenticated;

-- Create the workspace when someone signs up, named after the school they typed.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.workspaces (owner, name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'school_name'), ''), 'My school'))
  on conflict (owner) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- To upgrade a school:  update public.workspaces set plan = 'pro' where name = 'Sri Gurukulam';
-- To extend a trial:    update public.workspaces set trial_ends_at = now() + interval '7 days' where ...;
