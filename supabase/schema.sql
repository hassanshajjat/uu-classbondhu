-- UU ClassBondhu — Supabase schema
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
--
-- Model: the notice board state lives in one JSON row (only the CR writes it),
-- notifications are their own table so every CR change can notify all students,
-- class-note pictures go to a Storage bucket, and the discussion forum is its
-- own table. Students log in with their university ID (uploaded by the
-- CR into public.students) + an app-only PIN, set a profile photo, chat
-- in the forum and vote in polls (CR home polls, student forum polls).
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

-- 6) Students (university-ID login + profile) ------------------------------
-- The CR uploads the section's university IDs. A student logs in with
-- that ID and an app-only PIN they set at first login (stored as
-- SHA-256(student_id:pin) in pin_hash — never the My UU password).
-- Prototype-grade identity: UPDATE is public so students can set their
-- PIN/name/photo without an account; only the CR can insert/delete IDs.
create table if not exists public.students (
  student_id text primary key,
  name text,
  pin_hash text,
  photo_url text,
  created_at timestamptz not null default now()
);

alter table public.students enable row level security;

drop policy if exists "students readable by everyone" on public.students;
create policy "students readable by everyone"
  on public.students for select
  using (true);

drop policy if exists "students added by CR only" on public.students;
create policy "students added by CR only"
  on public.students for insert
  to authenticated
  with check (true);

drop policy if exists "students updated by student" on public.students;
create policy "students updated by student"
  on public.students for update
  using (true)
  with check (true);

drop policy if exists "students deleted by CR only" on public.students;
create policy "students deleted by CR only"
  on public.students for delete
  to authenticated
  using (true);

-- Forum messages carry the poster's identity snapshot.
alter table public.forum_messages add column if not exists student_id text;
alter table public.forum_messages add column if not exists photo_url text;

-- 7) Polls ------------------------------------------------------------------
-- Home polls are created by the CR only (authenticated insert with
-- location='home'); forum polls are created by logged-in students
-- (public insert with location='forum'). show_voters is chosen by the
-- creator: true shows who chose each option, false shows counts only.
create table if not exists public.polls (
  id uuid primary key default gen_random_uuid(),
  location text not null check (location in ('home', 'forum')),
  question text not null check (char_length(btrim(question)) between 1 and 200),
  options jsonb not null,
  show_voters boolean not null default false,
  created_by text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists polls_created_at_idx
  on public.polls (created_at desc);

alter table public.polls enable row level security;

drop policy if exists "polls readable by everyone" on public.polls;
create policy "polls readable by everyone"
  on public.polls for select
  using (true);

drop policy if exists "forum polls created by students" on public.polls;
create policy "forum polls created by students"
  on public.polls for insert
  with check (location = 'forum');

drop policy if exists "home polls created by CR only" on public.polls;
create policy "home polls created by CR only"
  on public.polls for insert
  to authenticated
  with check (location = 'home');

drop policy if exists "polls updated by CR only" on public.polls;
create policy "polls updated by CR only"
  on public.polls for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "polls deleted by CR only" on public.polls;
create policy "polls deleted by CR only"
  on public.polls for delete
  to authenticated
  using (true);

-- 8) Poll votes -------------------------------------------------------------
-- One FINAL vote per student per poll (primary key, uu-poll-final-v1):
-- public insert only, NO update policy, so a cast vote cannot be
-- changed. Only the CR can delete votes. On an existing database the
-- drop below removes the old update policy.
create table if not exists public.poll_votes (
  poll_id uuid not null references public.polls (id) on delete cascade,
  student_id text not null,
  option_index int not null,
  created_at timestamptz not null default now(),
  primary key (poll_id, student_id)
);

alter table public.poll_votes enable row level security;

drop policy if exists "votes readable by everyone" on public.poll_votes;
create policy "votes readable by everyone"
  on public.poll_votes for select
  using (true);

drop policy if exists "votes cast by students" on public.poll_votes;
create policy "votes cast by students"
  on public.poll_votes for insert
  with check (true);

-- uu-poll-final-v1: votes are final — drop the old change-vote policy
-- and do not recreate it.
drop policy if exists "votes changed by students" on public.poll_votes;

drop policy if exists "votes deleted by CR only" on public.poll_votes;
create policy "votes deleted by CR only"
  on public.poll_votes for delete
  to authenticated
  using (true);

-- 9) Profile photos (Storage) -----------------------------------------------
-- Public read; students upload/replace their own photo
-- (profile-photos/<student_id>.jpg); only the CR can delete.
insert into storage.buckets (id, name, public)
values ('profile-photos', 'profile-photos', true)
on conflict (id) do nothing;

drop policy if exists "profile photos readable by everyone" on storage.objects;
create policy "profile photos readable by everyone"
  on storage.objects for select
  using (bucket_id = 'profile-photos');

drop policy if exists "profile photos uploaded by students" on storage.objects;
create policy "profile photos uploaded by students"
  on storage.objects for insert
  with check (bucket_id = 'profile-photos');

drop policy if exists "profile photos replaced by students" on storage.objects;
create policy "profile photos replaced by students"
  on storage.objects for update
  using (bucket_id = 'profile-photos')
  with check (bucket_id = 'profile-photos');

drop policy if exists "profile photos deleted by CR only" on storage.objects;
create policy "profile photos deleted by CR only"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'profile-photos');

-- 10) Instant forum/poll delivery (uu-forum-notify-v1) ----------------------
-- The app subscribes to Supabase Realtime for forum_messages, polls and
-- poll_votes (board_state + notifications were added in section 3).
-- RUN THIS SECTION ONCE in the dashboard SQL Editor: until then those
-- tables are not streamed and the app falls back to tight polling
-- (forum 3s while open, latest-message check 10s, board/polls 10s),
-- so notifications still arrive — just a few seconds slower.
-- The DO blocks make re-running this file safe.
do $$ begin
  alter publication supabase_realtime add table public.forum_messages;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.polls;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.poll_votes;
exception when duplicate_object then null; end $$;

-- Forum attachments (uu-forum-notify-v1) need NO schema change: photos
-- and PDF/files upload to the existing profile-photos bucket under the
-- forum/ prefix (public insert policy in section 9 already covers it),
-- and the message body carries a [[uu-attach:...]] marker + caption
-- that clients render as a photo/file bubble. The 500-character
-- message check above still applies.

-- 11) Forum pin (uu-forum-ui-v2) --------------------------------------------
-- The CR can pin ONE forum message or forum poll at the top of the
-- forum (WhatsApp-style). RUN THIS SECTION ONCE in the dashboard SQL
-- Editor: until then the app hides the pin buttons and everything
-- else keeps working. Re-running is safe.
alter table public.forum_messages
  add column if not exists pinned boolean not null default false;
alter table public.polls
  add column if not exists pinned boolean not null default false;

-- Only the authenticated CR may pin/unpin forum messages. (Polls
-- already have "polls updated by CR only" from section 7.)
drop policy if exists "forum pinned by CR only" on public.forum_messages;
create policy "forum pinned by CR only"
  on public.forum_messages for update
  to authenticated
  using (true)
  with check (true);
