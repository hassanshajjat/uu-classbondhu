-- UU ClassBondhu — Supabase schema
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
--
-- Model: the notice board state lives in one JSON row (only the CR writes it),
-- notifications are their own table so every CR change can notify all students,
-- class-note pictures go to a Storage bucket, and the discussion forum is its
-- own table (the one student write: post with a name, no login).
-- Security: everyone can READ (students view notices without logging in);
-- only an authenticated user can WRITE the board/notifications/storage.
-- There is exactly one authenticated user: the CR account Rafi creates in
-- Authentication -> Users. Forum messages are public read + insert, and
-- only the authenticated CR can delete them (moderation).
-- Keep public sign-ups DISABLED (Authentication -> Providers -> Email ->
-- "Allow new users to sign up" off) so nobody else can become a writer.

create extension if not exists pgcrypto;

-- 1) Board state -------------------------------------------------------------
create table if not exists public.board_state (
  id int primary key check (id = 1),
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.board_state (id, state)
values (1, '{}'::jsonb)
on conflict (id) do nothing;

alter table public.board_state enable row level security;

drop policy if exists "board readable by everyone" on public.board_state;
create policy "board readable by everyone"
  on public.board_state for select
  using (true);

drop policy if exists "board writable by CR only" on public.board_state;
create policy "board writable by CR only"
  on public.board_state for update
  to authenticated
  using (true)
  with check (true);

-- 2) Notifications -----------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  message_en text not null,
  message_bn text not null,
  created_at timestamptz not null default now()
);

create index if not exists notifications_created_at_idx
  on public.notifications (created_at desc);

alter table public.notifications enable row level security;

drop policy if exists "notifications readable by everyone" on public.notifications;
create policy "notifications readable by everyone"
  on public.notifications for select
  using (true);

drop policy if exists "notifications created by CR only" on public.notifications;
create policy "notifications created by CR only"
  on public.notifications for insert
  to authenticated
  with check (true);

drop policy if exists "notifications deleted by CR only" on public.notifications;
create policy "notifications deleted by CR only"
  on public.notifications for delete
  to authenticated
  using (true);

-- 3) Realtime ----------------------------------------------------------------
-- Let students' apps receive board + notification changes instantly.
alter publication supabase_realtime add table public.board_state;
alter publication supabase_realtime add table public.notifications;

-- 4) Class-note pictures (Storage) -------------------------------------------
insert into storage.buckets (id, name, public)
values ('class-notes', 'class-notes', true)
on conflict (id) do nothing;

drop policy if exists "note pictures readable by everyone" on storage.objects;
create policy "note pictures readable by everyone"
  on storage.objects for select
  using (bucket_id = 'class-notes');

drop policy if exists "note pictures uploaded by CR only" on storage.objects;
create policy "note pictures uploaded by CR only"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'class-notes');

drop policy if exists "note pictures deleted by CR only" on storage.objects;
create policy "note pictures deleted by CR only"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'class-notes');

-- 5) Discussion forum --------------------------------------------------------
-- Students post with a name, no login. Length limits are enforced here and
-- in the app. Only the authenticated CR can delete (moderation).
create table if not exists public.forum_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 40),
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists forum_messages_created_at_idx
  on public.forum_messages (created_at desc);

alter table public.forum_messages enable row level security;

drop policy if exists "forum readable by everyone" on public.forum_messages;
create policy "forum readable by everyone"
  on public.forum_messages for select
  using (true);

drop policy if exists "forum posted by everyone" on public.forum_messages;
create policy "forum posted by everyone"
  on public.forum_messages for insert
  with check (
    char_length(btrim(name)) between 1 and 40
    and char_length(btrim(message)) between 1 and 500
  );

drop policy if exists "forum deleted by CR only" on public.forum_messages;
create policy "forum deleted by CR only"
  on public.forum_messages for delete
  to authenticated
  using (true);
