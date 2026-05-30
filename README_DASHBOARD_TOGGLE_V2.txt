UPDATE DASHBOARD ADMIN - TOGGLE SECTION

Versi ini dibuat dari clean rebuild v1, lalu ditambahkan fitur hide/show untuk bagian dashboard admin.

YANG DITAMBAHKAN:
1. Tombol Sembunyikan/Tampilkan Peserta.
2. Tombol Sembunyikan/Tampilkan Log Aktivitas.
3. Tombol Sembunyikan/Tampilkan Hasil Ujian.
4. Tombol Tampilkan Semua.
5. Tombol Sembunyikan Semua.
6. Preferensi hide/show tersimpan di localStorage browser admin, jadi saat refresh tetap mengikuti pilihan terakhir.
7. Popup reset admin memakai versi elegant.

CARA PASANG:
1. Extract ZIP ini.
2. Upload semua isi folder ke GitHub/repo hosting kamu.
3. Ganti file lama dengan file dari ZIP ini.
4. Pastikan file berikut tetap ada di root:
   - index.html
   - app.js
   - styles.css
   - config.js
   - firebase-config.js
   - admin-reset.js
   - google-apps-script.gs
   - firestore-rules-clean.txt
   - database/
   - assets/
5. Kalau Firestore Rules sebelumnya sudah dari clean rebuild, tidak wajib ganti.
   Tapi kalau mau aman, buka Firebase > Firestore Database > Rules, lalu pakai isi firestore-rules-clean.txt.
6. Buka website dengan Incognito / Ctrl + Shift + R.
7. Login admin.

CATATAN:
- Hide/show hanya menyembunyikan tampilan dashboard, bukan menghapus data.
- Data peserta, log, dan hasil tetap ada di Firebase/Google Sheets.
- Jika dashboard terasa berat karena peserta banyak, klik Sembunyikan Peserta dan Sembunyikan Log Aktivitas.
