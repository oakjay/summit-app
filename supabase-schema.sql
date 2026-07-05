-- ============================================================
-- SummitLog database schema
-- Run this once in your Supabase project's SQL Editor:
-- Dashboard -> SQL Editor -> New query -> paste this -> Run
-- ============================================================

-- 1. Profiles table (public info about each user)
create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text,
  dob date,
  avatar_url text,
  created_at timestamptz default now()
);

alter table profiles enable row level security;

-- Anyone signed in can view basic profile info (needed to show usernames)
create policy "Profiles are viewable by authenticated users"
  on profiles for select
  to authenticated
  using (true);

-- Users can only edit their own profile
create policy "Users can update own profile"
  on profiles for update
  to authenticated
  using (auth.uid() = id);

create policy "Users can insert own profile"
  on profiles for insert
  to authenticated
  with check (auth.uid() = id);

-- Automatically create a profile row when someone signs up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, username, full_name, dob)
  values (
    new.id,
    lower(new.raw_user_meta_data->>'username'),
    new.raw_user_meta_data->>'full_name',
    (new.raw_user_meta_data->>'dob')::date
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Summits table (the actual climb logs)
create table if not exists summits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  climbed_on date not null,
  elevation numeric,
  elevation_unit text check (elevation_unit in ('m', 'ft')) default 'm',
  latitude double precision,
  longitude double precision,
  photo_url text,
  notes text,
  created_at timestamptz default now()
);

alter table summits enable row level security;

-- The critical security rule: a user can only ever see/edit/delete THEIR OWN summits.
-- This is enforced by Postgres itself, not just by app code, so it holds even if
-- someone calls the API directly and tries to request another user's data.
create policy "Users can view own summits"
  on summits for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own summits"
  on summits for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own summits"
  on summits for update
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can delete own summits"
  on summits for delete
  to authenticated
  using (auth.uid() = user_id);

create index if not exists summits_user_id_idx on summits(user_id);

-- ============================================================
-- 3. Storage buckets (for summit photos and avatars)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('summit-photos', 'summit-photos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

-- Anyone can view photos (needed so <img> tags work), but only the
-- owner (matched by the first folder segment = their user id) can
-- upload, replace, or delete their own files.
create policy "Public read access for summit photos"
  on storage.objects for select
  to public
  using (bucket_id = 'summit-photos');

create policy "Users can upload own summit photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'summit-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can delete own summit photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'summit-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Public read access for avatars"
  on storage.objects for select
  to public
  using (bucket_id = 'avatars');

create policy "Users can upload own avatar"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "Users can update own avatar"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
