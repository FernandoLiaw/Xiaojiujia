-- Jalankan di Supabase > SQL Editor

create table public.requests (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  meja text not null check (char_length(meja) between 1 and 10),
  judul text not null check (char_length(judul) between 1 and 120),
  artis text check (char_length(artis) <= 120),
  nama text check (char_length(nama) <= 60),
  catatan text check (char_length(catatan) <= 300),
  status text not null default 'menunggu' check (status in ('menunggu','diputar','ditolak'))
);

alter table public.requests enable row level security;

-- Tamu (tanpa login) hanya boleh MENAMBAH request, tidak bisa melihat/mengubah
create policy "tamu boleh insert" on public.requests
  for insert to anon with check (status = 'menunggu');

-- Admin (login) boleh lihat, ubah, hapus
create policy "admin select" on public.requests for select to authenticated using (true);
create policy "admin update" on public.requests for update to authenticated using (true);
create policy "admin delete" on public.requests for delete to authenticated using (true);

-- Anti-spam: maksimal 3 request per meja dalam 5 menit
create or replace function public.batas_request() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from requests
      where meja = new.meja and created_at > now() - interval '5 minutes') >= 3 then
    raise exception 'BATAS request tercapai';
  end if;
  return new;
end $$;

create trigger cek_batas before insert on public.requests
  for each row execute function public.batas_request();

-- Aktifkan realtime untuk tabel admin
alter publication supabase_realtime add table public.requests;
