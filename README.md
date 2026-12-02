# Request Lagu

Tamu scan QR di meja → isi lagu → admin lihat di tabel realtime.

- `/meja/[nomor]` — form request untuk tamu
- `/admin` — tabel request (login)
- `/admin/qr` — cetak QR per meja

## Setup

1. **Supabase**: buat project baru → SQL Editor → jalankan `supabase/schema.sql`.
   Lalu Authentication → Users → *Add user* (email + password admin).
   Matikan *Allow new users to sign up* di Authentication → Sign In / Providers.
2. **Lokal**: salin `.env.example` ke `.env.local`, isi dari Supabase → Project Settings → API.
   `npm install` lalu `npm run dev`.
3. **GitHub**: buat repo baru, push folder ini.
4. **Vercel**: Add New Project → pilih repo → isi 2 env var yang sama → Deploy.
5. Buka `https://domain-kamu/admin/qr`, cetak QR, tempel di meja.
