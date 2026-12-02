-- Run once in Supabase > SQL Editor: removes the per-table request limit
drop trigger if exists cek_batas on public.requests;
drop function if exists public.batas_request();
