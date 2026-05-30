RESET ADMIN FIX V3 - PMB STIPI MAGHFIRAH

Masalah yang diperbaiki:
1. Reset admin sebelumnya hanya menghapus log/session/hasil, tetapi kunci paket masih tersimpan di collection packageLocks.
2. Peserta yang sudah memilih paket tetap terkunci setelah admin reset karena packageLocks belum dihapus.
3. Browser peserta bisa menyimpan cache lokal seperti draft, hasil lokal, dan package lock lama.

Perbaikan utama:
1. Tombol "Reset Ujian Peserta" sekarang menghapus:
   - examSessions
   - examResults
   - packageLocks
   - field paket lama di users, seperti examPackage, examPackageLock, packageId, package, paket, dan packageLocked.
2. Tombol "Reset Total Peserta" juga ikut menghapus kunci paket.
3. Admin reset menulis marker reset ke users:
   - lastAdminResetAt
   - lastAdminResetAtMs
   - lastAdminResetMode
   - resetCount
4. Saat peserta login ulang atau membuka dashboard, app.js mengecek marker reset dari Firestore.
   Jika marker reset baru ditemukan, cache lokal peserta dibersihkan otomatis:
   - draft lokal
   - active exam lokal
   - hasil lokal peserta terkait
   - remote result cache peserta terkait
   - package lock lokal

Cara pakai:
1. Upload semua file hasil ZIP ini ke GitHub/repository web PMB.
2. Pastikan Firestore Rules yang dipakai adalah firestore-rules-clean.txt dari paket ini.
3. Untuk membuka akses peserta mengerjakan ulang, admin harus klik:
   "Reset Ujian Peserta" atau "Reset Total Peserta".
   Jangan hanya klik "Hapus Log Aktivitas", karena tombol itu memang hanya menghapus log.
4. Setelah admin reset, minta peserta logout lalu login ulang atau refresh halaman.
5. Peserta akan kembali ke halaman pilih paket dan bisa mengerjakan ulang.

Catatan penting:
- Tanpa reset admin, peserta tetap tidak bisa berpindah paket.
- Jika peserta memilih Pilihan 1: Bahasa Arab + Matematika, ia tidak bisa memilih Pilihan 2.
- Jika peserta memilih Pilihan 2: Bahasa Inggris + Matematika, ia tidak bisa memilih Pilihan 1.
- Pergantian paket hanya bisa terjadi setelah admin melakukan Reset Ujian Peserta/Reset Total Peserta.
