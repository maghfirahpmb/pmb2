UPDATE V5 — WAKTU JAKARTA / WIB
=================================

Versi ini mempertahankan seluruh fitur V4 dan mengubah penyajian waktu agar konsisten memakai zona Asia/Jakarta (WIB).

PERUBAHAN UTAMA
1. Dashboard admin menampilkan jam aktivitas, log, dan waktu submit dengan label WIB.
2. CSV hasil ujian menggunakan kolom startedAtWIB dan submittedAtWIB.
3. Google Sheets menyimpan tanggal sebagai nilai tanggal Spreadsheet, bukan hanya teks ISO.
4. Spreadsheet otomatis diarahkan ke zona Asia/Jakarta.
5. Data internal aplikasi tetap memakai ISO UTC agar timer ujian dan sinkronisasi lintas perangkat tetap akurat.

LANGKAH WAJIB SETELAH UPLOAD
1. Upload seluruh isi folder pmb-main ke GitHub Pages.
2. Ganti kode Apps Script lama dengan isi google-apps-script.gs terbaru.
3. Simpan kode Apps Script.
4. Pada dropdown fungsi di Apps Script, pilih setupWIB lalu klik Run/Jalankan satu kali.
   - Berikan izin akses jika diminta.
   - Langkah ini merapikan format waktu lama pada sheet Aktivitas PMB dan Hasil PMB.
5. Deploy ulang Apps Script sebagai Web App.
6. Pastikan Web App URL di config.js tetap benar.
7. Lakukan hard refresh Ctrl + F5 pada laptop atau buka tab samaran pada HP.

CATATAN
- WIB = UTC+7.
- Waktu pada dashboard tetap benar walaupun perangkat admin memakai zona waktu lain.
- Timer peserta tidak berubah; hanya cara waktu dicatat dan ditampilkan yang dibuat lebih mudah dibaca.
