-- Fresh setup: run in Supabase > SQL Editor

create table public.requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  meja text not null check (char_length(meja) between 1 and 10),
  judul text not null check (char_length(judul) between 1 and 120),
  artis text check (char_length(artis) <= 120),
  nama text check (char_length(nama) <= 60),
  catatan text check (char_length(catatan) <= 300),
  token uuid,
  status text not null default 'waiting'
    constraint requests_status_check check (status in ('waiting','done','rejected'))
);

alter table public.requests enable row level security;

-- Guests can only ADD requests
create policy "guest insert" on public.requests
  for insert to anon, authenticated with check (status = 'waiting');

-- Admin (logged in) can view, update, delete
create policy "admin select" on public.requests for select to authenticated using (true);
create policy "admin update" on public.requests for update to authenticated using (true);
create policy "admin delete" on public.requests for delete to authenticated using (true);

-- Guests see status of their own requests via secret token
create or replace function public.my_requests(tokens uuid[])
returns table (token uuid, judul text, artis text, status text, created_at timestamptz)
language sql security definer set search_path = public as $$
  select token, judul, artis, status, created_at from requests
  where token = any(tokens) order by created_at desc limit 50;
$$;
grant execute on function public.my_requests(uuid[]) to anon, authenticated;

-- Anti-spam: max 3 requests per table per 5 minutes
create or replace function public.batas_request() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from requests
      where meja = new.meja and created_at > now() - interval '5 minutes') >= 3 then
    raise exception 'LIMIT reached';
  end if;
  return new;
end $$;

create trigger cek_batas before insert on public.requests
  for each row execute function public.batas_request();

alter publication supabase_realtime add table public.requests;
