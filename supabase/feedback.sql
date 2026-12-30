-- Amusing Study Hall: the wish box.
-- Supabase > SQL Editor > New query > paste this whole file > Run. Safe to run again.
--
-- Anyone can SEND a wish. Nobody can read them from the website.
-- You read them here in Supabase:  Table Editor > feedback  (newest: sort by created_at)

begin;

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null default 'idea' check (kind in ('idea', 'lesson', 'broken', 'love')),
  message text not null check (char_length(btrim(message)) between 3 and 1000),
  contact text check (char_length(contact) <= 120),
  page text check (char_length(page) <= 200),
  user_id uuid default auth.uid() references auth.users (id) on delete set null
);

alter table public.feedback enable row level security;
revoke all on public.feedback from anon, authenticated;
grant insert (kind, message, contact, page) on public.feedback to anon, authenticated;

drop policy if exists "anyone can send a wish" on public.feedback;
create policy "anyone can send a wish" on public.feedback for insert to anon, authenticated with check (true);

-- a brake against spam: at most 60 wishes an hour for the whole site
create or replace function public.feedback_brake() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.feedback where created_at > now() - interval '1 hour') >= 60 then
    raise exception 'too many messages right now';
  end if;
  return new;
end $$;
revoke all on function public.feedback_brake() from public, anon, authenticated;
drop trigger if exists feedback_brake on public.feedback;
create trigger feedback_brake before insert on public.feedback for each row execute function public.feedback_brake();

commit;
