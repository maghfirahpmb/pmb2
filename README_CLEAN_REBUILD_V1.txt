PANDUAN PASANG - STIPI PMB CLEAN REBUILD V1

Tujuan update ini:
1. Menutup celah peserta logout/login lalu mulai ujian dari nol.
2. Menyimpan draft jawaban ke Firestore.
3. Mengunci hasil submit di Firestore sebelum dikirim ke Google Sheets.
4. Membuat submit tidak gagal hanya karena dokumen hasil sudah sempat dibuat.
5. Membuat halaman ujian di HP bisa discroll.
6. Menonaktifkan kamera, mic, dan fullscreen sementara agar stabil di HP.

FILE YANG DIGANTI:
- index.html
- styles.css
- app.js
- config.js
- admin-reset.js
- firestore-rules-clean.txt dipakai untuk Firebase Rules

CARA PASANG DI GITHUB:
1. Extract ZIP ini.
2. Upload semua isi folder ke repo GitHub kamu, ganti file lama.
3. Pastikan struktur folder tetap:
   index.html
   app.js
   styles.css
   config.js
   firebase-config.js
   admin-reset.js
   google-apps-script.gs
   database/
   assets/
4. Commit changes.
5. Tunggu 1-2 menit.
6. Buka website pakai Incognito / Ctrl + Shift + R.

CARA PASANG FIRESTORE RULES:
1. Buka Firebase Console.
2. Masuk Firestore Database > Rules.
3. Hapus rules lama.
4. Tempel isi file firestore-rules-clean.txt.
5. Klik Publish.

SEBELUM TES ULANG:
Agar tidak bentrok dengan data percobaan lama:
1. Login admin di website.
2. Cari akun peserta tes, misalnya demo001 atau smn101.
3. Klik Reset Total Peserta.
4. Jika sebelumnya hasil masuk ke Google Sheets, hapus baris di tab Results dan Activities mulai baris 2.
5. Login peserta ulang dan tes dari awal.

CARA TES:
1. Login peserta.
2. Mulai satu ujian.
3. Jawab 2-3 soal.
4. Logout / refresh / tutup tab.
5. Login lagi.
6. Buka ujian yang sama.
   Hasil yang benar: sistem melanjutkan session lama, bukan mulai dari nol.
7. Submit ujian.
   Hasil yang benar: muncul halaman Ujian Selesai.
8. Login ulang lalu klik ujian yang sama.
   Hasil yang benar: ujian terkunci dan tidak bisa dikerjakan ulang.
9. Kalau perlu ulang, admin harus klik Reset Ujian Peserta atau Reset Total Peserta.

CATATAN FIREBASE:
- Collection yang dipakai:
  users/{uid}
  examSessions/{uid_examKey}
  examResults/{uid_examKey}
  examLogs/{autoId}
  presence/{uid} jika ada
- Kalau ada collection lama dengan nama UID di root Firestore, itu bekas salah buat collection. Jangan dipakai. Boleh dihapus nanti setelah sistem baru aman.

KONFIGURASI MONITORING:
Di config.js sekarang:
- cameraOptional: false
- micOptional: false
- fullscreenRequired: false

Ini sengaja dibuat stabil dulu untuk HP.
Kalau nanti mau aktifkan kamera/mic, ubah:
cameraOptional: true
micOptional: true

Saran: fullscreen tetap false untuk HP, karena sering membuat scroll sulit.

JANGAN UPLOAD:
- serviceAccountKey.json
- token pribadi
- private key
