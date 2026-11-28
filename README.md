# Dashboard Dunia Laundry (Web)

Aplikasi web React + Vite untuk dashboard Business Intelligence UMKM Dunia Laundry.
Setara dengan dashboard Power BI (Executive Overview dan Pelanggan & Pengeluaran).

## Struktur

- `src/App.jsx`: halaman utama, filter, dan susunan dua halaman dashboard
- `src/components/`: komponen KPI, grafik, drill-down, dan tabel detail
- `src/analytics.js`: perhitungan KPI, agregasi, dan hierarki waktu
- `src/dataService.js`: sumber data (Supabase jika dikonfigurasi, jika tidak memakai `src/data/dataset.json`)
- `src/supabaseClient.js`: inisialisasi koneksi Supabase
- `supabase-migration.sql`: skema dan data data mart untuk diimpor ke Supabase
- `schema_dunia_laundry.sql`: skema star schema saja (tanpa data)

## Menjalankan lokal

```bash
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya http://localhost:5173).

## Menghubungkan ke Supabase (opsional)

1. Buat project baru di supabase.com.
2. Buka **SQL Editor**, tempel isi `supabase-migration.sql`, lalu jalankan.
3. Buka **Project Settings > API**, salin **Project URL** dan **anon public key**.
4. Salin `.env.example` menjadi `.env`, lalu isi kedua nilai tersebut.
5. Jalankan ulang `npm run dev`. Jika `.env` kosong, aplikasi memakai data lokal.

Jangan mengunggah file `.env` ke GitHub. File ini sudah masuk `.gitignore`.

## Deploy ke Vercel

1. Upload folder ini ke repositori GitHub.
2. Di vercel.com, pilih **Add New > Project**, lalu pilih repositori tersebut.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Tambahkan dua environment variable (`VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`) jika memakai Supabase.
5. Klik **Deploy**, lalu salin link yang muncul untuk Lampiran C.

## Catatan data

- Data 2022 hanya November sampai Desember, dan data 2026 hanya sampai 27 Maret.
- Pengeluaran hanya tercatat untuk tahun 2025 dan tidak dipengaruhi filter layanan.
- Pengeluaran 2025 (Rp 2.124.500) tetap, tidak mengikuti filter tahun.
