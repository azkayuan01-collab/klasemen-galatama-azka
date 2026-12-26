# Klasemen Galatama

Starter project Next.js + Supabase untuk klasemen Galatama dengan kategori Solo, Duo, Clan, panel admin, input tangkapan ikan, riwayat poin, dan live update.

## 1. Siapkan Supabase

1. Buat project di https://supabase.com.
2. Buka **SQL Editor**, lalu jalankan seluruh isi `supabase/schema.sql`.
3. Buka **Authentication → Users** dan buat akun admin (email + password).
4. Buka **Project Settings → API**, salin Project URL dan anon/public key.

## 2. Jalankan di komputer

Pastikan Node.js versi LTS sudah terpasang. Di folder project jalankan:

```bash
npm install
```

Salin `.env.example` menjadi `.env.local`, lalu isi:

```env
NEXT_PUBLIC_SUPABASE_URL=https://PROJECT-ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=ANON_PUBLIC_KEY
```

Lalu:

```bash
npm run dev
```

Buka http://localhost:3000.

## 3. Deploy ke Vercel

1. Upload folder project ke repository GitHub.
2. Import repository di https://vercel.com/new.
3. Di **Environment Variables**, masukkan dua variabel dari `.env.local`.
4. Klik Deploy.

## Catatan keamanan penting

- Jangan pernah memasukkan `service_role` key ke frontend atau GitHub.
- Buat akun admin melalui Supabase Auth; jangan gunakan password admin hardcoded di kode.
- Kebijakan RLS di SQL ini membatasi perubahan data ke pengguna yang login. Untuk produksi, sebaiknya tambahkan pembatasan role admin khusus agar akun pengguna biasa tidak bisa mengubah data.
- Tombol input ikan menggunakan fungsi database agar penambahan poin dan pencatatan riwayat terjadi dalam satu transaksi.
- Bobot contoh Secret/Big/Shiny hanya contoh. Ganti sesuai aturan pertandingan kamu.
- Fitur koreksi/pengurangan poin, timer lomba, bonus BIN, reset pertandingan, dan ekspor laporan belum termasuk di starter awal; bisa ditambahkan pada tahap berikutnya.
