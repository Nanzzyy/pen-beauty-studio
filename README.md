# Pen Beauty Studio

MVP katalog perawatan dan pengajuan janji via WhatsApp untuk Pen Beauty Studio, Denpasar. Aplikasi Next.js menyediakan halaman Indonesia dan English, katalog 36 perawatan, filter, pencarian, detail, dan pratinjau pesan pengajuan janji di studio.

## Menjalankan di komputer lokal

Gunakan Node.js 22.

```bash
npm ci
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000). Rute awal mengarah ke `/id`. Tersedia juga `/en`, serta `/services` dan `/privacy` di bawah kedua bahasa.

## Data dan arsitektur

- `src/app/[locale]` memuat halaman App Router yang dirender statis. `src/components` memuat tampilan, navigasi, interaksi, dan animasi GSAP.
- `src/data/catalogue.json` memuat layanan, harga referensi, dan informasi bisnis yang ditampilkan situs. Screenshot daftar harga dan dokumen handoff tersimpan di kit lokal.
- `src/lib/content.ts` memuat teks antarmuka dan deskripsi layanan ID/EN. Nama layanan mengikuti daftar harga. Jika menambah layanan, pertahankan ID yang stabil dan tambahkan deskripsinya di kedua bahasa.
- `src/lib/booking.ts` menangani pilihan perawatan, validasi tanggal WITA, dan penyusunan pesan. Angka pada katalog adalah harga referensi dari materi awal. Studio mengonfirmasi harga dan kombinasi layanan saat menerima pengajuan.
- Pilihan layanan dan kuantitas tersimpan selama sesi tab agar bertahan saat pengguna mengganti bahasa. Nama, tanggal, jam, dan catatan hanya berada di memori halaman hingga pengguna membuka WhatsApp.
- Asal gambar dari kit dijelaskan di galeri. Pemetaan gambar ada di `src/lib/images.ts`. Ganti juga gambar Open Graph di `public/pen-beauty-preview.webp` ketika aset resmi tersedia.

## Pengujian dan build

```bash
npm run typecheck
npm test
npm run build
npx playwright install chromium firefox webkit
npm run test:e2e
npm start
```

Playwright menjalankan build yang sudah dibuat, dengan server lokal otomatis pada port 32117. Set `PLAYWRIGHT_BASE_URL` untuk menguji server atau kontainer yang sudah berjalan. Pada Linux, instal dependensi browser dengan `npx playwright install-deps` atau gunakan image resmi Playwright yang versinya sesuai dengan lockfile. Untuk Microsoft Edge yang sudah terpasang, jalankan `PLAYWRIGHT_EDGE=1 npm run test:e2e -- --project=edge`. Skenario WhatsApp mencegat tautan keluar dengan tujuan uji lokal.

## Deploy ke Vercel

Gunakan repositori GitHub `Nanzzyy/pen-beauty-studio`, root project `./`, framework Next.js, dan Node.js 22.x. Build memakai `npm run build`. Vercel menyediakan origin otomatis untuk metadata dan sitemap. Set `SITE_URL` sebagai variabel build hanya jika perlu menentukan origin secara eksplisit. [Dokumentasi integrasi Git Vercel](https://vercel.com/docs/git) · [Variabel sistem Vercel](https://vercel.com/docs/environment-variables/system-environment-variables).

Gunakan deployment Preview untuk peninjauan. Build preview memakai `noindex`. Untuk membatasi akses preview, gunakan Deployment Protection di Vercel. Setelah persetujuan pemilik, gunakan `main` sebagai Production Branch dan verifikasi rute serta tautan utama di domain HTTPS. [Lingkungan deployment Vercel](https://vercel.com/docs/deployments/environments) · [Deployment Protection](https://vercel.com/docs/deployment-protection).

## Docker dan Coolify

```bash
docker build --build-arg SITE_URL=http://localhost:3000 -t pen-beauty-studio .
docker run --rm -p 127.0.0.1:3000:3000 pen-beauty-studio
```

Di Coolify, pilih build pack **Dockerfile** dan port internal **3000**. Isi `SITE_URL` sebagai variabel **build time** dengan origin HTTPS yang digunakan pengunjung, lalu pasangkan domain dan TLS melalui proxy Coolify. Nilai ini digunakan untuk canonical, hreflang, Open Graph, dan sitemap. Build tanpa `SITE_URL` memakai `http://localhost:3000`. [Dokumentasi build Dockerfile dan argumen build Coolify](https://coolify.io/docs/applications/builds/dockerfile).

Build saat ini memakai `noindex` dan menghilangkan markup bisnis hingga sumber data disetujui pemilik. Untuk preview yang perlu dibatasi aksesnya, gunakan pengaturan akses di reverse proxy. Sebelum peluncuran, perbarui sumber data dan aset berdasarkan persetujuan, lalu bangun ulang. Status publik memerlukan `owner_approved`, konfirmasi alamat dan nomor studio, serta origin HTTPS.

## Persiapan peluncuran publik

- Pemilik perlu mengonfirmasi nama/logo, nomor studio dan penerimaan WhatsApp di nomor tersebut, akun Instagram, alamat/pin, dan jam operasional termasuk Jumat.
- Konfirmasi daftar harga studio, satuan harga, kompatibilitas, serta kebijakan garansi, pembayaran, pembatalan, dan penjadwalan ulang.
- Ganti gambar ilustrasi dengan foto asli berizin. Tambahkan tanggal berlaku daftar harga dan durasi perawatan setelah datanya disetujui.
- Jalankan uji penerimaan dengan pemilik dan verifikasi akhir di domain HTTPS serta perangkat fisik sebelum membuka pengindeksan.

[Laporan verifikasi MVP](docs/mvp-verification.md)
