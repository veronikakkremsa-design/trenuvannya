-- Мої тренування: one-time database setup. Paste into Supabase → SQL Editor → Run.

-- 1) All app records live in one table, one row per record, owned by the signed-in user.
create table if not exists public.docs (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  coll       text not null,
  id         text not null,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, coll, id)
);

-- 2) Row Level Security: each user can see and change only their own rows.
alter table public.docs enable row level security;
drop policy if exists "own docs" on public.docs;
create policy "own docs" on public.docs
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- API access for signed-in users (RLS above still limits them to their own rows).
grant select, insert, update, delete on public.docs to authenticated;

-- 3) Live sync between phone and computer.
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- 4) Private bucket for progress / profile / exercise photos (folder = user id).
insert into storage.buckets (id, name, public) values ('media', 'media', false)
on conflict (id) do nothing;

drop policy if exists "media read own" on storage.objects;
drop policy if exists "media insert own" on storage.objects;
drop policy if exists "media delete own" on storage.objects;
create policy "media read own" on storage.objects for select to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media insert own" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "media delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (storage.foldername(name))[1] = auth.uid()::text);
