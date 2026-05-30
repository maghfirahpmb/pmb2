PERBAIKAN PACKAGE LOCK V2
=========================

Masalah yang diperbaiki:
- Peserta masih bisa mengganti pilihan paket setelah logout/login ulang.
- Kunci paket sebelumnya disimpan di examSessions, padahal dokumen itu berubah-ubah untuk status online, ujian aktif, logout, dan submit.

Perubahan utama:
1. Paket sekarang dikunci di collection khusus:
   packageLocks/{uid}

2. Setelah peserta memilih salah satu paket:
   - arabic_math = Bahasa Arab + Matematika
   - english_math = Bahasa Inggris + Matematika
   pilihan tersebut disimpan permanen di Firebase.

3. localStorage tidak lagi dipakai sebagai sumber kebenaran paket.
   localStorage hanya dipakai sebagai cache sementara dan tidak bisa membuka paket kalau server tidak mengonfirmasi.

4. Kalau peserta sudah pernah mengerjakan Bahasa Arab, sistem otomatis mengunci paket ke arabic_math.
   Kalau peserta sudah pernah mengerjakan Bahasa Inggris, sistem otomatis mengunci paket ke english_math.

5. Peserta tidak bisa mengganti paket walaupun:
   - logout lalu login lagi,
   - memakai browser lain,
   - memakai HP/laptop lain,
   - menghapus cache browser.

WAJIB DILAKUKAN SETELAH UPLOAD
==============================

1. Upload semua file di zip ini ke GitHub.
2. Buka Firebase Console.
3. Masuk ke Firestore Database > Rules.
4. Copy isi file firestore-rules-clean.txt terbaru.
5. Klik Publish.
6. Hard refresh halaman web ujian:
   Windows: Ctrl + F5
   HP: hapus cache browser atau buka tab incognito.

CARA TES
========

Tes 1:
1. Login peserta no 1.
2. Pilih Paket 2: Bahasa Inggris + Matematika.
3. Logout.
4. Login lagi dengan peserta no 1.
5. Hasil yang benar: peserta langsung masuk Paket 2 dan tidak melihat pilihan Paket 1.

Tes 2:
1. Login peserta no 1 di HP.
2. Login peserta no 1 di laptop.
3. Hasil yang benar: paket tetap sama karena lock dibaca dari packageLocks/{uid}.

Tes 3:
1. Peserta selesai mengerjakan Bahasa Inggris.
2. Logout dan login ulang.
3. Hasil yang benar: paket terkunci ke Bahasa Inggris + Matematika.
   Paket Bahasa Arab + Matematika tidak boleh muncul sebagai pilihan.

CATATAN ADMIN
=============

Kalau peserta salah memilih paket, reset manual perlu dilakukan oleh admin dari Firebase:
- hapus dokumen packageLocks/{uid} peserta tersebut
- hapus hasil ujian peserta jika memang mau reset total

Jangan hapus packageLocks untuk peserta yang sudah benar memilih paket.
