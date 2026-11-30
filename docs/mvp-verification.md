# Verifikasi MVP Pen Beauty Studio

Laporan ini mencatat pengujian awal pada 30 November 2026 terhadap build production lokal. Versi setelahnya beralih ke pengajuan janji di studio dan memakai Studio Phone untuk telepon dan tautan WhatsApp. Lihat README untuk alur terkini. Preview berjalan di kontainer Docker sebagai user `node` dan lolos health check HTTP.

## Hasil fungsional

| Area | Hasil |
| --- | --- |
| Data | 36/36 layanan dicocokkan dengan tiga gambar daftar harga. Pembagian entri Nails 14, Eyelash Extension 13, Lash Lifting 4, dan Brow 5. Nilai IDR, satuan per jari atau per set, dan label harga mulai sesuai sumber. |
| Katalog | Filter kategori, pencarian tanpa membedakan kapital, reset hasil kosong, detail, pilihan tambahan, dan tautan dari galeri. |
| Estimasi | Basic Gel Polish menghasilkan Rp150.000. Overlay dan French Nails dua jari tampil sebagai referensi Rp100.000 dan Rp20.000, dengan subtotal tetap Rp150.000. Studio Inquiry menampilkan permintaan konfirmasi harga. |
| Pengajuan | Form menolak area Home Service kosong dan tanggal lampau menurut WITA. Pesan menyertakan pilihan, kuantitas, jadwal, dan catatan. Tautan WhatsApp membuka tab dengan pesan yang sudah di-encode. Tes mencegat tautan sebelum mencapai WhatsApp. |
| Bahasa | Enam rute statis ID/EN. Pilihan perawatan dan kuantitas bertahan saat berpindah bahasa. |
| Responsif dan aksesibilitas | Lebar 320 px tanpa overflow, menu keyboard, reduced motion, pengembalian fokus setelah Escape, dan fallback galeri saat gambar gagal. Pemeriksaan axe pada landing dan dialog lulus. |
| SEO | Metadata ID/EN, canonical, hreflang, Open Graph, robots dan sitemap tersedia. Mode preview memakai `noindex` dan menunggu konfirmasi data sebelum menayangkan markup bisnis. |
| Runtime | Redirect `/` ke `/id`, enam rute halaman dan dua endpoint SEO menjawab HTTP 200, dan locale yang tidak didukung menjawab 404. |

- TypeScript, build Next.js, dan build Docker berhasil. Audit dependensi npm melaporkan 0 kerentanan pada saat pengujian.
- Vitest lulus 10/10. Playwright lulus 20/20, dengan lima skenario di masing-masing Chromium, Firefox, WebKit, dan Microsoft Edge.

## Performa

Lighthouse 13.6 pada Chrome headless mengaudit halaman `/id` di kontainer lokal. Tiga uji mobile dengan throttling standar menghasilkan median LCP 2,41 detik. Satu uji melewati target 2,5 detik.

| Metrik | Mobile | Desktop |
| --- | --- | --- |
| Performance | 94–98 | 100 |
| LCP | 2,41–3,14 detik | 0,67 detik |
| CLS | 0,003–0,007 | 0,005 |
| Total Blocking Time | 28–43 ms | 0 ms |
| Aksesibilitas | 100 | 100 |
| Best Practices | 100 | 100 |

Transfer JavaScript awal sekitar 184 kB, dan sekitar 231 kB setelah GSAP serta ScrollTrigger dimuat. Transfer halaman dalam audit sekitar 499 kB pada mobile dan 538 kB pada desktop. Nilai SEO preview 69 karena halaman sengaja ditandai `noindex`.

Sampel scroll melewati kategori, katalog, dan galeri di Chromium headless. Desktop dan emulasi Pixel 7 dengan CPU diperlambat 4× sama-sama mencatat rata-rata 60 fps dan p95 16,7 ms per frame selama 134 interval per profil. Hasil ini merupakan pengukuran lab. INP lapangan memerlukan lalu lintas pengguna dan pengujian perangkat fisik.

## Pemeriksaan sebelum peluncuran

- Pemilik mengonfirmasi kontak yang aktif, lokasi dan jam studio, harga, kombinasi layanan, biaya dan jangkauan Home Service, serta kebijakan.
- Pemilik menyediakan logo dan foto berizin. Preview memakai ilustrasi AI yang diberi label.
- Domain HTTPS dan uji penerimaan dengan pemilik, pengiriman WhatsApp ke nomor resmi, serta pengukuran pada perangkat fisik dan data lapangan INP masih menunggu peluncuran. WebKit Playwright digunakan untuk menguji mesin browser yang juga dipakai Safari.
