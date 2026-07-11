-- Jalankan di Supabase SQL editor.
-- Versi ini menambahkan sistem login: setiap baris di word_bank terikat
-- ke satu user, dan HANYA bisa diakses oleh pemiliknya sendiri.

create table if not exists word_bank (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_text text not null,
  translated_text text not null,
  source_lang text not null default 'auto',
  target_lang text not null,
  tone text not null check (tone in ('formal', 'casual', 'slang')),
  created_at timestamptz not null default now()
);

-- Kalau tabel sudah ada dari versi sebelumnya (tanpa login), jalankan ini
-- untuk menambah kolomnya. HAPUS data lama dulu kalau tidak mau migrasi
-- manual, karena baris lama tidak punya user_id:
--
-- truncate table word_bank;
-- alter table word_bank add column if not exists user_id uuid not null references auth.users(id) on delete cascade;

create index if not exists word_bank_user_id_idx on word_bank(user_id);

alter table word_bank enable row level security;

-- Bersihkan policy demo lama (akses publik) kalau masih ada.
drop policy if exists "Public full access (demo)" on word_bank;

-- Hanya user yang login (authenticated) yang boleh mengakses, dan HANYA
-- baris miliknya sendiri (auth.uid() = user_id). Karena tidak ada policy
-- untuk role 'anon', pengguna yang belum login otomatis ditolak total oleh
-- Postgres RLS -- ini tidak bisa dibypass dari sisi client manapun.
create policy "Users can view own words"
  on word_bank for select
  to authenticated
  using (auth.uid() = user_id);

create policy "Users can insert own words"
  on word_bank for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can delete own words"
  on word_bank for delete
  to authenticated
  using (auth.uid() = user_id);


-- =============================================================
-- Sistem Rating & Ulasan (satu ulasan per akun, publik dibaca)
-- =============================================================

create table if not exists reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  display_name text not null default 'Pengguna',
  rating smallint not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reviews_created_at_idx on reviews(created_at desc);

-- Jaga agar updated_at ikut berubah tiap kali ulasan diedit.
create or replace function set_reviews_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists reviews_set_updated_at on reviews;
create trigger reviews_set_updated_at
  before update on reviews
  for each row execute function set_reviews_updated_at();

alter table reviews enable row level security;

-- Ulasan boleh dibaca siapa saja (termasuk yang belum login) — ini yang
-- membuatnya jadi "social proof" publik, sama seperti App Store/Play Store.
create policy "Anyone can view reviews"
  on reviews for select
  to anon, authenticated
  using (true);

-- Hanya user yang login boleh menulis, dan HANYA untuk baris miliknya
-- sendiri. Kolom user_id sudah unique, jadi 1 akun = maksimal 1 ulasan
-- (menulis lagi akan meng-update ulasan lama lewat upsert, bukan bikin baru).
create policy "Users can insert own review"
  on reviews for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can update own review"
  on reviews for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete own review"
  on reviews for delete
  to authenticated
  using (auth.uid() = user_id);
