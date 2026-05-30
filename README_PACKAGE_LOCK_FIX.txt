PERBAIKAN PACKAGE LOCK - PMB SELEKSI
=====================================

Masalah yang diperbaiki:
1. Peserta sebelumnya bisa memilih Paket 1, logout, login lagi, lalu memilih Paket 2.
2. Pilihan paket sebelumnya masih bergantung pada localStorage browser/device.
3. Tombol ujian bisa tetap muncul karena dashboard belum sinkron penuh dengan Firebase.
4. Google Sheets masih bisa menambah baris duplikat jika ID hasil yang sama dikirim ulang.

File yang diubah:
- app.js
- google-apps-script.gs
- firestore-rules-clean.txt

Perubahan utama di app.js:
1. Pilihan paket sekarang dikunci ke Firebase pada dokumen examSessions/{UID} dengan field:
   - examPackageLock
   - examPackage
   - packageLocked
   - packageLockedAt

2. Setelah peserta memilih paket, paket tidak bisa diganti dari device lain.

3. Saat dashboard dibuka, sistem mengecek ulang:
   - paket yang terkunci di Firebase
   - hasil ujian yang sudah tersimpan di Firestore
   - tombol ujian yang sudah selesai akan berubah menjadi Selesai/Terkunci

4. Saat start ujian, sistem mengecek lagi apakah mapel tersebut sesuai paket.
   Contoh:
   - Paket arabic_math hanya boleh membuka Bahasa Arab dan Matematika.
   - Paket english_math hanya boleh membuka Bahasa Inggris dan Matematika.

5. Saat submit, sistem mengecek lagi paket yang terkunci agar peserta tidak bisa submit mapel di luar paketnya.

6. Setelah selesai submit, state ujian aktif dibersihkan agar dashboard memakai dokumen session utama, bukan dokumen session mapel terakhir.

Perubahan di google-apps-script.gs:
1. Jika hasil dengan ID yang sama dikirim ulang, baris lama di Sheets akan diperbarui, bukan ditambah sebagai baris baru.
2. Ditambahkan action=check untuk mengecek apakah peserta sudah submit mapel tertentu dari Google Sheets.

Perubahan di firestore-rules-clean.txt:
1. Peserta hanya boleh membuat hasil ujian pertama kali.
2. Peserta tidak boleh update hasil ujian yang sudah ada.
3. Admin tetap bisa update/delete hasil jika perlu reset.

LANGKAH WAJIB SETELAH UPLOAD KE GITHUB
======================================

1. Upload semua file hasil revisi ke repository GitHub.
2. Buka Firebase Console > Firestore Database > Rules.
3. Salin isi firestore-rules-clean.txt terbaru ke Rules Firebase.
4. Klik Publish.
5. Buka Google Apps Script.
6. Ganti isi script lama dengan google-apps-script.gs terbaru.
7. Deploy ulang Web App Google Apps Script.
8. Pastikan URL Web App di config.js masih sama atau ganti jika deploy membuat URL baru.

SKENARIO TES YANG DISARANKAN
============================

Tes 1 - Paket terkunci:
1. Login sebagai peserta.
2. Pilih Paket 1 atau Paket 2.
3. Logout.
4. Login lagi di browser/device lain.
5. Paket harus tetap sama dan tidak boleh muncul pilihan paket lagi.

Tes 2 - Tidak bisa pindah paket:
1. Login sebagai peserta yang sudah memilih Paket 1.
2. Coba buka device lain.
3. Sistem harus tetap menampilkan Paket 1, bukan pilihan Paket 2.

Tes 3 - Mapel di luar paket ditolak:
1. Peserta Paket arabic_math tidak boleh membuka English.
2. Peserta Paket english_math tidak boleh membuka Arabic.

Tes 4 - Ujian selesai terkunci:
1. Submit Bahasa Arab/English.
2. Logout lalu login lagi.
3. Tombol mapel yang sudah disubmit harus menjadi Selesai/Terkunci.

Catatan:
Jika ada peserta yang sudah terlanjur salah paket atau datanya rusak, gunakan fitur reset admin untuk menghapus session/hasil peserta tersebut, lalu minta peserta login ulang.
