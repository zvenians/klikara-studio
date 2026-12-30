# Klikara

[Demo publik](https://klikara-studio.vercel.app/) · [Studio](https://klikara-studio.vercel.app/studio) · [Ruang acara](https://klikara-studio.vercel.app/acara) · [Studi kasus](PORTFOLIO.md) · [Keamanan](SECURITY.md)

Photobooth berbahasa Indonesia untuk foto pribadi dan pesta kecil. Semua proses pengolahan foto berlangsung di browser. Tidak memerlukan akun bersama, server gambar, Vercel Blob atau API berbayar.

![Tampilan desktop](docs/desktop.png)
<img src="docs/mobile.png" alt="Tampilan ponsel" width="320">

## Koleksi dan pemisah latar

- [Fandom](https://klikara-studio.vercel.app/bingkai?kategori=fandom) berisi 12 desain penggemar dengan tipografi dan pola orisinal. Tidak ada afiliasi resmi. Periksa hak merek sebelum penggunaan komersial.
- Di Studio, pilih Latar setelah memotret atau mengunggah. Pilihan Studio dan Polos menampilkan latar potret netral dan warna pasfoto terlebih dahulu. Latar studio memakai segmentasi orang. Tautan lama tanpa pilihan latar tetap memakai Asli.
- [Hapus latar](https://klikara-studio.vercel.app/hapus-latar) memisahkan benda atau orang secara otomatis. Mode Benda memakai U²-NetP, mode Orang memakai MediaPipe. Model baru dimuat saat dipakai. Periksa rambut dan objek bening dengan latar hitam atau putih. Gunakan kuas untuk koreksi dan unduh PNG dengan alfa. Versi mandiri mempertahankan rasio gambar hingga sisi panjang 2560 piksel. Versi di editor memakai sumber persegi 1080 piksel sebelum filter.
- Jalankan `node looks-test.mjs` saat preview port 4174 aktif untuk menguji katalog, QR lama, pemisahan dan unduh. Skor Lighthouse di bagian bawah berasal dari rilis awal.

## Cara mencoba

1. Masuk ke Studio, izinkan kamera atau pilih JPG, PNG, WebP. Maksimum per foto 10 MB dan 32 megapiksel. Gambar dipotong persegi dari tengah sebelum zoom. Pilih bingkai sebelum mengambil foto.
2. Coba Ceri untuk tiga pose. Atur timer dan aktifkan pengambilan berurutan. Gunakan cermin, garis bantu atau bayangan dari slot sebelumnya. Pilih nomor tertentu untuk memotret ulang, menukar, atau mengatur zoom dan posisi.
3. Buka hasil setelah semua slot terisi. Simpan PNG, Story 1080 × 1920 atau 4R 1200 × 1800. Bagikan lewat menu perangkat bila didukung. Tombol simpan ke album membuat salinan lokal. Foto sesi yang belum disimpan hilang jika keluar halaman.
4. Untuk acara, buka /acara pada perangkat pribadi. Buat kata sandi unik minimal 12 karakter. Buat acara, isi judul, tanggal, bingkai, filter dan latar. Bagikan kode QR atau salin tautan. Tanggal acara adalah catatan pengelola. Tanggal cetakan mengikuti perangkat tamu. Mengubah preset memerlukan QR baru.
5. Cari atau filter acara, ubah, pilih beberapa untuk dihapus, periksa log, unduh cadangan dan kunci panel. Saat terkunci, pilih JSON cadangan dan masukkan kata sandi pembuatnya untuk memulihkan. Simpan cadangan lain sebelum menimpa data.
6. Tamu menggunakan perangkat masing-masing. Tautan berfungsi sebagai salinan preset publik. Jangan menggunakan profil browser pemilik sebagai kios umum. Panel ini mengelola acara di satu browser, tanpa CMS global, akun staf, analitik pengunjung atau sinkronisasi server.

## Arsitektur dan instalasi

React 19, TypeScript strict, Vite, CSS, Canvas 2D, MediaDevices, IndexedDB melalui idb, Web Crypto, qrcode dan Lucide. Build menghasilkan HTML per rute dengan metadata unik. Kode studio, panel dan album dimuat sesuai halaman. Font dan WebP dilayani dari origin yang sama.

Gunakan Node 24 dengan npm dan Chromium Playwright atau tetapkan CHROME_PATH ke executable Chrome yang terpasang.

```sh
npm ci --ignore-scripts
npm run dev
npm run lint
npm run build
npx playwright install chromium
npx vite preview --host 127.0.0.1 --port 4174
```

Dari terminal lain jalankan `npm test` dan `BASE=http://127.0.0.1:4174 node shots.mjs`. Kamera memerlukan HTTPS atau localhost. Gunakan preview build untuk menguji metadata dan URL bersih. Variabel SITE_URL opsional dibaca saat build untuk canonical, OG dan sitemap. Nilai bawaan ada di .env.example. Tidak ada secret aplikasi.

| Lokasi | Tanggung jawab |
|---|---|
| src/main.tsx | Navigasi, beranda, /bingkai, /bantuan, /privasi, 404 |
| src/Studio.tsx, data.ts, light.ts | /studio, pengambilan gambar, editor, komposisi dan saran cahaya |
| src/Album.tsx | /album, paginasi dan hapus massal |
| src/Acara.tsx, vault.ts | /acara, operasi data, kunci, cadangan dan QR |
| public | Foto ilustratif, favicon dan lisensi font |
| routes.mjs, vercel.json | Metadata, sitemap, robots, kebijakan browser dan URL bersih |
| qa.mjs, shots.mjs | Skenario Chromium, axe dan tangkapan layar |

### Data

Migrasi pertama melalui callback upgrade di src/data.ts membuka database klikara versi 1. Store album memetakan timestamp milidetik ke data URL PNG. Store vault memetakan owner ke versi, salt, IV dan ciphertext. Seed statis 36 bingkai, 24 filter termasuk Asli, 33 latar pengganti, sepuluh ide pose. Album dan acara baru kosong. Tidak ada data tamu awal. Untuk perubahan skema, naikkan versi dan tambah migrasi bersyarat oldVersion. Uji pemulihan versi sebelumnya sebelum merilis. Perubahan domain, protokol, profil atau port menghasilkan penyimpanan terpisah.

### Deployment

Vercel Hobby, proyek klikara-studio. Publikasi pertama menggunakan isi dist dan vercel.json sebagai file statis. Untuk integrasi Git gunakan preset Vite, Node 24, npm ci --ignore-scripts, npm run build, output dist dan branch main. Pastikan Git terhubung sebelum mengandalkan deploy otomatis. Verifikasi header, sitemap dan kamera sesudah perubahan. Jangan unggah foto pengguna, JSON cadangan atau .env.

[Hobby](https://vercel.com/docs/plans/hobby) mencantumkan 100 GB transfer cepat, 10 GB transfer origin dan 100 deployment per hari. Demo portofolio pribadi. Tinjau [ketentuan](https://vercel.com/legal/terms) sebelum penggunaan komersial. [GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github) memblokir file di atas 100 MiB. Gambar situs hanya berupa WebP kecil. Kuota lokal bergantung pada perangkat, dapat dihapus browser, dan tidak memiliki jaminan pemulihan cloud.

### Pengukuran 30 Desember 2026

| Lighthouse 13.9.1, beranda mobile | Performa | Aksesibilitas | Praktik terbaik | SEO |
|---|---:|---:|---:|---:|
| Preview lokal setelah perbaikan | 90 | 100 | 100 | 100 |
| URL produksi | 94 | 100 | 100 | 100 |

Pengukuran lab produksi satu kali melalui proxy pengujian, LCP 2,2 dtk, TBT 160 ms, CLS 0,004. Hasil dapat berubah. Ini bukan data lapangan. Dua kali pengujian final, lokal dan publik, memakai Chromium headless. Pemeriksaan lebar dokumen 320, 375, 390, 430, 768, 1024, 1280, 1440 dan 1920 px pada tujuh halaman. Tidak ada overflow horizontal yang terdeteksi. Pemeriksaan axe pada tampilan awal desktop tidak menemukan pelanggaran tag WCAG A dan AA yang diuji. Pengujian ini belum mencakup semua keadaan atau sertifikasi aksesibilitas.

Alur yang lulus meliputi pencarian bantuan, penyaringan bingkai, penolakan berkas palsu, impor WebP, dimensi Story dan 4R, unduhan, persistensi dan hapus album, pemotretan berurutan dengan kamera virtual, operasi acara, penolakan kata sandi salah, pemulihan dan pembukaan tautan tamu. Tujuh halaman dan robots serta sitemap merespons 200, halaman hilang 404. Belum ada pengujian kamera fisik, cetak di lab, pembaca layar, Safari atau Firefox.
