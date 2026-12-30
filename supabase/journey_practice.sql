-- Amusing Study Hall: the journey, the tools' "Try it yourself" and the practice leaderboard.
-- Supabase > SQL Editor > New query > paste this whole file > Run. Safe to run again.
--
-- learn_steps      which steps each student finished. Only the student can read or change their own.
-- practice_rounds  every practice game. Written only by the functions below.
-- practice_best    best game of each student. A student is on the leaderboard only after choosing a nickname.
--
-- To take a rude nickname off the board:  Table Editor > practice_best > empty its nickname.

begin;

create table if not exists public.learn_steps (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  track text not null check (track in ('python', 'c', 'java', 'tools')),
  step text not null check (char_length(step) between 1 and 60),
  score int not null default 100 check (score between 0 and 100),
  tries int not null default 1 check (tries between 1 and 9999),
  rounds int not null default 1 check (rounds between 1 and 99999),
  done_at timestamptz not null default now(),
  primary key (user_id, track, step)
);
alter table public.learn_steps enable row level security;
revoke all on public.learn_steps from anon, authenticated;
grant select, insert, update on public.learn_steps to authenticated;
drop policy if exists "own steps: read" on public.learn_steps;
drop policy if exists "own steps: add" on public.learn_steps;
drop policy if exists "own steps: change" on public.learn_steps;
create policy "own steps: read" on public.learn_steps for select to authenticated using (user_id = (select auth.uid()));
create policy "own steps: add" on public.learn_steps for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own steps: change" on public.learn_steps for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table if not exists public.practice_rounds (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  score int, right_count int, asked int
);
create index if not exists practice_rounds_user on public.practice_rounds (user_id, started_at);
create table if not exists public.practice_best (
  user_id uuid primary key references auth.users (id) on delete cascade,
  score int not null, right_count int not null, asked int not null,
  nickname text check (char_length(nickname) between 2 and 20),
  updated_at timestamptz not null default now()
);
create index if not exists practice_best_score on public.practice_best (score desc, updated_at);
alter table public.practice_rounds enable row level security;
alter table public.practice_best enable row level security;
revoke all on public.practice_rounds, public.practice_best from anon, authenticated;

create or replace function public.start_practice() returns uuid language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r uuid;
begin
  if me is null then raise exception 'log in first'; end if;
  if (select count(*) from public.practice_rounds where user_id = me and started_at > now() - interval '1 hour') >= 120 then raise exception 'too many games in one hour'; end if;
  insert into public.practice_rounds (user_id) values (me) returning id into r;
  return r;
end $$;

-- Refuses scores that cannot happen: more points than the answers are worth, or faster than anyone can read.
create or replace function public.finish_practice(p_round uuid, p_score int, p_right int, p_asked int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); r public.practice_rounds; old int; place int; nick text;
begin
  select * into r from public.practice_rounds where id = p_round and user_id = me and finished_at is null for update;
  if not found then raise exception 'this game is not open'; end if;
  if p_right is null or p_asked is null or p_score is null or p_right < 0 or p_asked < p_right or p_asked > 1000 or p_score < p_right * 10 or p_score > p_right * 50
     or extract(epoch from now() - r.started_at) < p_asked * 2 then raise exception 'this score is not possible'; end if;
  update public.practice_rounds set finished_at = now(), score = p_score, right_count = p_right, asked = p_asked where id = p_round;
  select score into old from public.practice_best where user_id = me;
  if p_score > 0 and (old is null or p_score > old) then
    insert into public.practice_best (user_id, score, right_count, asked) values (me, p_score, p_right, p_asked)
    on conflict (user_id) do update set score = excluded.score, right_count = excluded.right_count, asked = excluded.asked, updated_at = now();
  end if;
  select nickname into nick from public.practice_best where user_id = me;
  select 1 + count(*) into place from public.practice_best where score > greatest(coalesce(old, 0), p_score) and nickname is not null;
  return jsonb_build_object('best', greatest(coalesce(old, 0), p_score), 'record', p_score > coalesce(old, 0), 'place', place, 'nickname', nick);
end $$;

-- null takes the student off the board again
create or replace function public.set_practice_nickname(p_name text) returns text language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); n text := nullif(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), '');
begin
  if me is null then raise exception 'log in first'; end if;
  if n is not null and (char_length(n) not between 2 and 20 or n ~ '[<>@/\\:]' or n ~ '[0-9]{5,}' or n ~ '[[:cntrl:]]') then raise exception 'this nickname is not allowed'; end if;
  update public.practice_best set nickname = n where user_id = me;
  if not found then raise exception 'finish one game first'; end if;
  return n;
end $$;

-- nicknames and scores only: no emails, no ids
create or replace function public.practice_leaders() returns table (place bigint, nickname text, score int, right_count int, me boolean)
language sql stable security definer set search_path = '' as $$
  select rank() over (order by b.score desc), b.nickname, b.score, b.right_count, b.user_id is not distinct from auth.uid()
  from public.practice_best b where b.nickname is not null order by b.score desc, b.updated_at limit 20
$$;
create or replace function public.my_practice() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('best', b.score, 'nickname', b.nickname, 'games', (select count(*) from public.practice_rounds r where r.user_id = b.user_id and r.finished_at is not null))
  from public.practice_best b where b.user_id = auth.uid()
$$;

revoke all on function public.start_practice(), public.finish_practice(uuid, int, int, int), public.set_practice_nickname(text), public.practice_leaders(), public.my_practice() from public, anon, authenticated;
grant execute on function public.start_practice(), public.finish_practice(uuid, int, int, int), public.set_practice_nickname(text), public.my_practice() to authenticated;
grant execute on function public.practice_leaders() to anon, authenticated;

commit;
