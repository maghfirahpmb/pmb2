FIX SUBMIT DITAHAN V3

Masalah yang diperbaiki:
- Submit ditahan karena app.js melakukan transaction/get ke examResults sebelum create.
- Dengan Firestore Rules yang aman, membaca dokumen hasil yang belum ada bisa ditolak.
- Sekarang hasil ditulis langsung dengan set(..., {merge:true}) ke examResults/{uid_examKey}.
- Query cek hasil juga dibuat lebih aman.

Cara pasang:
1. Upload semua isi folder ini ke GitHub, ganti file lama.
2. Pastikan Firestore Rules tetap memakai firestore-rules-clean.txt.
3. Buka web dengan Incognito / Ctrl+Shift+R.
4. Untuk akun test yang sudah error, lakukan Reset Total Peserta dari dashboard admin, lalu tes ulang.

Catatan:
- Google Sheets tetap hanya backup.
- Hasil utama dikunci di Firestore.
- Kamera, mic, dan fullscreen tetap mati di config.js agar stabil di HP.
