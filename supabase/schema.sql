-- Skema Database RapiKu untuk Supabase (PostgreSQL)
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor -> New Query

create table if not exists public.partners (
  id text primary key,
  name text not null,
  phone text not null,
  skill text not null,
  business_name text not null,
  maps_link text not null,
  status text not null default 'Menunggu Verifikasi',
  is_online boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  category_id text,
  category_name text not null,
  service_label text not null,
  total_price integer not null,
  customer_name text not null,
  customer_phone text not null,
  address text not null,
  maps_link text,
  date text not null,
  time_slot text not null,
  delivery_type text,
  notes text,
  step_index integer not null default 0,
  created_at timestamptz not null default now()
);

-- Index untuk pencarian cepat berdasarkan nomor WA & waktu pembuatan
create index if not exists idx_partners_phone on public.partners (phone);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- Aktifkan Row Level Security (RLS) dan hak akses role anon/authenticated
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.partners to anon, authenticated;
grant select, insert, update on public.orders to anon, authenticated;

alter table public.partners enable row level security;
alter table public.orders enable row level security;

-- Policy akses MVP (baca/tulis untuk anon key).
-- Catatan produksi: batasi akses update/delete dengan Supabase Auth untuk Admin & Mitra.
drop policy if exists "Allow public read partners" on public.partners;
create policy "Allow public read partners" on public.partners for select using (true);

drop policy if exists "Allow public insert partners" on public.partners;
create policy "Allow public insert partners" on public.partners for insert with check (true);

drop policy if exists "Allow public update partners" on public.partners;
create policy "Allow public update partners" on public.partners for update using (true);

drop policy if exists "Allow public read orders" on public.orders;
create policy "Allow public read orders" on public.orders for select using (true);

drop policy if exists "Allow public insert orders" on public.orders;
create policy "Allow public insert orders" on public.orders for insert with check (true);

drop policy if exists "Allow public update orders" on public.orders;
create policy "Allow public update orders" on public.orders for update using (true);
