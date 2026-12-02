-- Run once in Supabase > SQL Editor (for the existing database)

-- 1. Status values in English
alter table public.requests drop constraint if exists requests_status_check;
update public.requests set status = case status
  when 'menunggu' then 'waiting'
  when 'diputar'  then 'done'
  when 'ditolak'  then 'rejected'
  else status end;
alter table public.requests alter column status set default 'waiting';
alter table public.requests add constraint requests_status_check
  check (status in ('waiting','done','rejected'));

-- 2. Secret token so guests can see only their own requests
alter table public.requests add column if not exists token uuid;

drop policy if exists "tamu boleh insert" on public.requests;
create policy "guest insert" on public.requests
  for insert to anon, authenticated with check (status = 'waiting');

create or replace function public.my_requests(tokens uuid[])
returns table (token uuid, judul text, artis text, status text, created_at timestamptz)
language sql security definer set search_path = public as $$
  select token, judul, artis, status, created_at from requests
  where token = any(tokens) order by created_at desc limit 50;
$$;
grant execute on function public.my_requests(uuid[]) to anon, authenticated;

-- 3. Rate limit message in English
create or replace function public.batas_request() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from requests
      where meja = new.meja and created_at > now() - interval '5 minutes') >= 3 then
    raise exception 'LIMIT reached';
  end if;
  return new;
end $$;
