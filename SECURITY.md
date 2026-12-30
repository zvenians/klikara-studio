# Keamanan Klikara

## Batas kepercayaan

Hosting hanya menyediakan file statis. Tidak ada API tulis, SQL, server pemrosesan foto, endpoint autentikasi, cookie login, pengiriman email, atau pemanggilan shell pada runtime. Risiko CSRF, SSRF server, injeksi SQL, IDOR lintas akun dan pencurian sesi server dikurangi dengan menghilangkan operasi tersebut. Panel acara adalah brankas lokal. Ini bukan layanan multi-pengguna dengan RBAC, MFA, pemulihan akun atau rate limit terdistribusi.

Video hanya diminta setelah tindakan pengguna, audio dinonaktifkan. Track dihentikan ketika tab tersembunyi, sesi penuh atau dibatalkan. Gambar harus cocok ekstensi, tipe MIME, awalan biner, hasil dekode dan batas ukuran. Canvas menyimpan ulang piksel tanpa metadata berkas sumber. Pembatasan megapiksel diterapkan setelah dekode. File terkompresi yang sangat besar saat dibuka dapat menghabiskan memori. Hindari berkas tidak tepercaya dan perbarui browser.

Teks dirender melalui React atau Canvas. Fragmen QR dibaca sebagai JSON dengan batas panjang nama dan indeks bingkai serta filter. Data QR adalah informasi publik yang bisa diubah. Jangan menaruh identitas sensitif di nama acara. Tidak ada pengambilan URL arbitrer atau eksekusi HTML dari pengguna.

## Panel dan data

Web Crypto menurunkan kunci AES-GCM 256 bit yang tidak dapat diekspor memakai PBKDF2 SHA-256, 600.000 iterasi dan salt acak 16 byte. Setiap penulisan memakai IV acak 12 byte. Kunci hanya berada di memori. Isi acara dan maksimal 100 entri aktivitas disimpan dalam satu ciphertext. Penulisan memeriksa versi IV terakhir dalam transaksi untuk menolak konflik antartab. Kunci otomatis setelah 15 menit tanpa aktivitas keyboard atau pointer. Log lokal dapat dihapus pemilik dan tidak berfungsi sebagai log audit independen.

Tidak ada kata sandi bawaan. Gunakan pengelola kata sandi. Jeda masuk gagal hanya membantu antarmuka, tidak mencegah percobaan offline terhadap salinan cadangan. Pengguna dengan akses ke perangkat dapat menghapus penyimpanan. Album tidak dienkripsi aplikasi. Ekstensi jahat, profil browser bersama atau skrip yang disusupi berisiko membaca foto dan panel terbuka. Jangan pakai perangkat bersama. Untuk menghapus, hapus pilihan di album, tutup tab lalu bersihkan data situs dan file unduhan bila diperlukan.

Unduh cadangan acara terenkripsi setelah perubahan. Pulihkan pada profil baru melalui menu pemulihan saat terkunci dan verifikasi jumlah acara. Cadangan panel tidak menyertakan foto. Unduh PNG sendiri sebelum migrasi. Redeploy pada origin sama tidak menulis ulang IndexedDB. Kehilangan kata sandi atau pembersihan penyimpanan tanpa salinan tidak dapat dipulihkan.

## Audit defensif

30 Desember 2026. TypeScript strict, ESLint, npm audit, pemeriksaan pola token GitHub, AWS, private key dan kredensial URL serta peninjauan penggunaan HTML mentah dan eval. npm audit melaporkan 0 kerentanan pada lockfile yang diuji. Tidak ditemukan rahasia dengan pola yang diperiksa. Dependabot dikonfigurasi mingguan dan memerlukan repository GitHub aktif. Pemindaian platform GitHub belum diverifikasi. Tidak ada uji penetrasi atau simulasi beban.

| Tingkat | Temuan dan tindak lanjut |
|---|---|
| Kritis / tinggi | Tidak ada temuan terbuka dari pemeriksaan terbatas ini. |
| Sedang | Album terbaca pada profil bersama. Penyimpanan dibuat opsional dan cara menghapus dijelaskan. Serangan offline tetap mungkin pada kata sandi lemah. |
| Rendah | Tautan acara lama tidak dapat dicabut. Antarmuka menjelaskan bahwa tautan merupakan salinan. |
| Konfigurasi | Jalur berbagi memakai byte langsung agar CSP tidak perlu membuka koneksi data. File HTML produksi diperiksa melalui HTTP. |

vercel.json mengatur CSP same-origin dengan frame-ancestors none, object-src none, form-action self dan pengecualian gaya inline untuk pratinjau dinamis. HSTS, DENY, nosniff, no-referrer dan izin camera self diperiksa di beranda produksi. Kebijakan koneksi tidak mengizinkan analitik eksternal. Header CORS publik dari hosting berlaku pada file situs saja. Proteksi volumetrik bergantung pada Vercel. Belum ada WAF khusus, Turnstile, atau pemantauan error eksternal. Jangan menambahkan endpoint tanpa validasi server, autentikasi, pembatasan laju, batas ukuran, otorisasi per objek, log aman dan pengujian baru.

## Pemeliharaan

Periksa advisori mingguan, uji build dan qa.mjs sebelum merilis. Jika ada insiden, batalkan rilis terdampak di Vercel, tinjau perubahan dependensi, cabut kredensial integrasi yang terdampak dan pulihkan build tepercaya. Jangan kirim foto atau cadangan dalam issue publik. Kredensial Git dan Vercel dikelola di platform masing-masing.

## Rujukan

[OWASP Top 10](https://owasp.org/www-project-top-ten/) · [ASVS](https://owasp.org/www-project-application-security-verification-standard/) · [API Security](https://owasp.org/www-project-api-security/) · [HTML5 Security](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) · [Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) · [MDN MediaDevices](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia) · [MDN IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) · [Next.js CSP](https://nextjs.org/docs/app/guides/content-security-policy) · [Vercel](https://vercel.com/docs/security) · [GitHub](https://docs.github.com/en/code-security) · [Cloudflare](https://www.cloudflare.com/learning/security/).

## Pemisahan subjek lokal

Modul pemrosesan dimuat sesuai pilihan. WebAssembly dari origin sendiri diizinkan dengan wasm-unsafe-eval, tanpa mengaktifkan eval JavaScript. Kebijakan connect-src tetap self. [MediaPipe Selfie Segmenter](https://storage.googleapis.com/mediapipe-assets/Model%20Card%20MediaPipe%20Selfie%20Segmentation.pdf) dan [U²-NetP](https://github.com/xuebinqin/U-2-Net) dijalankan di browser. Bobot [U²-NetP ONNX](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2netp.onnx) sesuai checksum dari rembg. Lisensi di public/licenses, NOTICE MediaPipe disalin ketika build. Tidak ada API eksternal yang menerima foto. Cache mask orang dibatasi empat gambar dalam memori tab. Foto di halaman pemisah latar tidak disimpan otomatis.
