-- =====================================================================
-- Planner Event — skema database Supabase
-- Jalankan sekali di Supabase Dashboard → SQL Editor → New query → Run
-- Aman dijalankan ulang (idempotent).
-- =====================================================================

create table if not exists public.events (
    id          text primary key,
    title       text        not null check (char_length(title) between 1 and 200),
    jenis       text        not null default '' check (char_length(jenis) <= 80),
    start_at    timestamptz not null,
    end_at      timestamptz,
    all_day     boolean     not null default false,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now(),
    constraint events_end_after_start check (end_at is null or end_at >= start_at)
);

create index if not exists events_start_at_idx on public.events (start_at);

-- updated_at otomatis
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
    new.updated_at := now();
    return new;
end;
$$;

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
    before update on public.events
    for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Row Level Security
-- Mode AKSES TERBUKA: siapa pun yang membuka aplikasi boleh membaca,
-- menambah, mengubah, dan menghapus jadwal (sama seperti versi GAS).
-- Untuk membatasi edit ke admin yang login, ganti "to anon, authenticated"
-- pada policy insert/update/delete menjadi "to authenticated".
-- ---------------------------------------------------------------------
alter table public.events enable row level security;

-- Izin dasar tabel (project Supabase baru tidak memberikannya otomatis)
grant select, insert, update, delete on public.events to anon, authenticated;

drop policy if exists "events_select" on public.events;
drop policy if exists "events_insert" on public.events;
drop policy if exists "events_update" on public.events;
drop policy if exists "events_delete" on public.events;

create policy "events_select" on public.events for select to anon, authenticated using (true);
create policy "events_insert" on public.events for insert to anon, authenticated with check (true);
create policy "events_update" on public.events for update to anon, authenticated using (true) with check (true);
create policy "events_delete" on public.events for delete to anon, authenticated using (true);

-- ---------------------------------------------------------------------
-- Realtime: perubahan langsung muncul di semua perangkat yang membuka aplikasi
-- ---------------------------------------------------------------------
do $$
begin
    if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'events'
    ) then
        alter publication supabase_realtime add table public.events;
    end if;
end $$;
