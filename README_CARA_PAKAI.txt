PANDUAN SINGKAT - PORTAL UJIAN PMB STIPI MAGHFIRAH 2026
Versi: Proctoring Lite Aman

ISI FOLDER
- index.html = halaman utama/login.
- styles.css = tampilan website.
- app.js = sistem ujian. File ini memakai basis app (2), bukan app biasa.
- config.js = konfigurasi Google Sheets dan monitoring.
- database/users.js = akun admin dan daftar password peserta.
- database/accounts.csv = cadangan daftar akun.
- google-apps-script.gs = script untuk menyimpan hasil ke Google Sheets.
- assets/ = logo dan banner.

FITUR UTAMA
1. Login admin memakai password admin.
2. Login peserta memakai password peserta, lalu mengisi nama dan nomor ujian.
3. Peserta memilih paket:
   - Pilihan 1: Bahasa Arab dan Matematika.
   - Pilihan 2: Bahasa Inggris dan Matematika.
4. Jawaban tersimpan otomatis di browser peserta.
5. Refresh tidak langsung mengulang dari awal karena draft lokal disimpan.
6. Setelah submit, ujian terkunci di browser peserta.
7. Admin melihat rekap hasil, export CSV, dan indikator monitoring ringan.
8. Monitoring ringan mencatat:
   - status kamera/mic,
   - keluar tab,
   - keluar fullscreen,
   - copy/paste,
   - klik kanan,
   - koneksi offline.

CATATAN KEAMANAN PENTING
Versi ini adalah sistem statis untuk GitHub Pages/hosting sederhana. Ini sudah dibuat lebih rapi dan ringan, tetapi belum setara dengan sistem backend penuh. Password dan kunci jawaban pada website statis tetap bisa dibaca oleh orang yang paham inspect/source code. Untuk pelaksanaan resmi besar, gunakan Firebase/Supabase/server backend.

CARA UPLOAD KE GITHUB
1. Upload seluruh isi folder ini, bukan hanya index.html.
2. Pastikan struktur tetap seperti ini:
   - index.html
   - styles.css
   - app.js
   - config.js
   - database/users.js
   - assets/logo-stipi-maghfirah.png
   - assets/banner-kampus-pemimpin.png
   - assets/banner-pendidikan-5-tahun.png
   - assets/banner-ujian-tulis-2026.png
3. Commit changes.
4. Tunggu GitHub Pages refresh 1-5 menit.
5. Buka website dari mode incognito untuk tes bersih.

CARA MENGHUBUNGKAN GOOGLE SHEETS
1. Buat Google Sheet baru.
2. Klik Extensions > Apps Script.
3. Hapus isi script lama.
4. Tempel seluruh isi file google-apps-script.gs.
5. Klik Deploy > New deployment.
6. Pilih type: Web app.
7. Execute as: Me.
8. Who has access: Anyone.
9. Copy Web App URL.
10. Buka config.js.
11. Tempel URL di bagian:
   sheetsWebAppUrl: "ISI_URL_DI_SINI"
12. Upload ulang config.js ke GitHub.

SETTING MONITORING DI config.js
- cameraOptional: true = peserta diminta izin kamera, tapi tidak memblokir kalau ditolak.
- micOptional: true = peserta diminta izin mic, tapi tidak merekam audio penuh.
- cameraRequired: false = kamera tidak wajib. Ganti true kalau ingin wajib.
- micRequired: false = mic tidak wajib. Ganti true kalau ingin wajib.
- fullscreenRequired: true = sistem mencoba masuk fullscreen.
- syncActivities: false = paling aman untuk banyak peserta. Hanya hasil akhir yang dikirim.
- syncActivities: true = event penting dikirim ke Google Sheets, tetapi jangan dipakai untuk peserta terlalu banyak tanpa uji coba.

AKUN DEFAULT
- Admin: lihat database/users.js.
- Password peserta default biasanya: ipim2026.

SARAN UJI COBA
1. Coba login admin.
2. Coba login peserta dengan password peserta.
3. Isi nama dan nomor ujian berbeda.
4. Pilih paket.
5. Mulai ujian.
6. Coba pindah tab sekali, keluar fullscreen sekali, lalu submit.
7. Login admin dan cek indikator monitoring.
8. Cek Google Sheets kalau sudah dikoneksikan.
