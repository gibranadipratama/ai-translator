# LinguTone — Penerjemah AI dengan Rasa (versi JSX)

MVP penerjemah modern berbasis Next.js (App Router, JavaScript/JSX murni,
tanpa TypeScript) + Tailwind CSS. Pembeda utama: **Tone Dial** untuk memilih
gaya bahasa hasil terjemahan (Formal / Santai / Gaul), **Kamus Pribadi**
berbasis Supabase yang wajib login, dan sistem **login/logout** yang aman.

## Fitur

- **Core Translator**: dua kolom input/output, deteksi bahasa otomatis, tombol
  swap, dan debounce 500ms sebelum memanggil API. Bisa dipakai **tanpa login**.
- **Tone Switcher**: segmented control Formal · Santai · Gaul, masing-masing
  dengan warna aksen sendiri.
- **Login / Logout**: email + password lewat Supabase Auth. Tombol "Masuk" di
  navbar kalau belum login; avatar bulat (inisial email) kalau sudah login —
  klik untuk dropdown "Kelola Akun" & "Keluar".
- **Kelola Akun** (`/account`, wajib login): ganti kata sandi, hapus akun
  permanen (beserta seluruh isi kamusnya).
- **Kamus Pribadi (Word Bank)** (`/dashboard`, wajib login): tombol bintang
  untuk menyimpan hasil terjemahan, kartu-kartu kata, tombol hapus.
- **UX enhancements**: copy-to-clipboard, character counter (maks 2000
  karakter).

## Kenapa sistem loginnya aman (tidak bisa dibypass)

Ada 3 lapis proteksi independen, bukan cuma sembunyi-sembunyi di UI:

1. **Middleware (`middleware.js`)** — jalan di server sebelum halaman
   `/dashboard` atau `/account` dirender. Kalau tidak ada session valid,
   langsung redirect ke `/login`. Tidak bisa dilewati dengan mematikan
   JavaScript atau mengetik URL langsung.
2. **Row Level Security di Supabase (`supabase/schema.sql`)** — ini lapisan
   paling penting. Tabel `word_bank` hanya boleh diakses oleh role
   `authenticated`, dan setiap baris dibatasi `auth.uid() = user_id`. Artinya
   walau seseorang tahu URL REST API Supabase kamu dan coba `fetch()`
   langsung dari console browser, tanpa token login yang valid dia akan
   selalu mendapat error — dan dengan token login orang lain, dia tetap
   tidak bisa melihat/menghapus data milik user lain.
3. **Route handler `/api/account/delete`** — memverifikasi identitas dari
   cookie session di server (bukan dari data yang dikirim client) sebelum
   memanggil admin API untuk menghapus akun.

## Struktur komponen

```
app/
  page.jsx                     -> halaman penerjemah (publik)
  login/page.jsx               -> halaman login & daftar akun
  account/
    page.jsx                   -> server component, cek ulang auth
    AccountForm.jsx             -> ganti password, hapus akun
  dashboard/page.jsx           -> halaman kamus pribadi (wajib login)
  auth/callback/route.js       -> tukar kode konfirmasi email jadi session
  api/
    translate/route.js         -> route handler yang memanggil Gemini
    account/delete/route.js    -> hapus akun (pakai admin/service_role key)
components/
  Navbar.jsx                   -> tombol Masuk / avatar dropdown
  AuthProvider.jsx             -> context status login untuk semua Client Component
  translator/
    TranslatorWorkspace.jsx    -> orkestrator: state, debounce, panggil API, gate simpan
    InputPanel.jsx / OutputPanel.jsx / LanguageSelector.jsx / ToneDial.jsx
  wordbank/
    WordGrid.jsx / WordCard.jsx
lib/
  supabase/
    client.js                  -> Supabase client untuk Client Component (cookie-based)
    server.js                  -> Supabase client untuk Server Component/Route Handler
    admin.js                   -> Supabase client dengan service_role (server-only!)
  useDebounce.js
  languages.js
middleware.js                  -> penjaga akses /dashboard & /account
```

## Menjalankan secara lokal

```bash
npm install
cp .env.local.example .env.local   # lalu isi kredensial di bawah
npm run dev
```

Buka http://localhost:3000.

## Setup Supabase

1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, jalankan isi file `supabase/schema.sql`.
3. Salin `Project URL` dan `Publishable key` dari **Project Settings > API**
   ke `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Salin juga **Secret key** (`sb_secret_...`) ke `SUPABASE_SERVICE_ROLE_KEY`
   — dipakai route handler hapus akun. **Jangan** taruh ini di variabel
   `NEXT_PUBLIC_*` atau expose ke kode frontend manapun.
5. (Opsional, untuk mempercepat testing) Di **Authentication → Providers →
   Email**, kamu bisa mematikan "Confirm email" supaya akun baru langsung
   bisa dipakai tanpa perlu klik link konfirmasi di email. Untuk produksi,
   sebaiknya biarkan aktif.

## Setup Gemini API (gratis)

1. Buka [Google AI Studio](https://aistudio.google.com/app/apikey), login
   dengan akun Google.
2. Klik **"Get API Key" → "Create API key"**. Tidak perlu kartu kredit untuk
   tier gratis.
3. Salin key-nya (diawali `AIza...`) ke `.env.local`:
   ```
   GEMINI_API_KEY=AIzaSyxxxxx
   ```
4. Restart `npm run dev` supaya env var terbaca.

Model default `gemini-2.5-flash-lite` dipilih karena kuota gratis hariannya
jauh lebih besar dibanding `gemini-2.5-flash`. Tanpa `GEMINI_API_KEY`,
endpoint `/api/translate` tetap berjalan dan mengembalikan teks demo.

## Mengganti model AI

Route `app/api/translate/route.js` memanggil Gemini API (`generateContent`).
Ganti konstanta `GEMINI_MODEL` di file itu untuk pakai model lain.

