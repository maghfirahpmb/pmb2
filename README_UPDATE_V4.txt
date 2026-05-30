UPDATE V4 — DASHBOARD AKTIF, RESET MAPEL, SUBMIT NOMOR 50, OPTIMASI HP
Portal Ujian PMB STIPI Maghfirah 2026

PERUBAHAN UTAMA
1. Dashboard admin memiliki panel visual "Peserta Aktif".
   - Peserta aktif diurutkan berdasarkan nomor ujian.
   - Pada desktop tampil 10 kartu menyamping per baris.
   - Pada tablet menjadi 5 kartu per baris dan pada HP menjadi 2 kartu per baris.
   - Kartu membedakan peserta yang sedang mengerjakan ujian dan peserta yang masih berada di dashboard.

2. Reset per mata pelajaran tersedia di dashboard admin.
   - Reset Bahasa Inggris.
   - Reset Bahasa Arab.
   - Reset Matematika.
   - Reset ini hanya membuka ulang mata pelajaran yang dipilih.
   - Pilihan paket tetap terkunci, sehingga peserta tidak dapat berpindah dari paket Arab ke Inggris atau sebaliknya.

3. Tombol Submit Ujian hanya tampil pada soal terakhir.
   - Untuk seluruh ujian yang berjumlah 50 soal, tombol submit hanya muncul pada nomor 50.
   - Auto-submit saat waktu habis tetap berjalan.

4. Optimasi stabilitas HP dan laptop.
   - Jawaban tetap tersimpan lokal secara langsung.
   - Sinkronisasi jawaban ke Firebase digabung secara terjadwal agar HP tidak mengirim terlalu banyak request saat peserta berpindah jawaban dengan cepat.
   - Klik pilihan paket diberi pengaman agar tidak diproses berulang kali ketika koneksi lambat.
   - CSS perbaikan HP yang sebelumnya terduplikasi sudah dibersihkan.
   - Tampilan mobile mengurangi efek visual berat, tetapi tetap mempertahankan tampilan profesional.

LANGKAH WAJIB SEBELUM UPLOAD
1. Upload seluruh isi folder ini ke repository GitHub Pages. Jangan upload folder pembungkusnya saja.
2. Buka file google-apps-script.gs terbaru dalam folder ini.
3. Salin seluruh isinya ke Apps Script yang terhubung dengan Google Sheet rekap PMB.
4. Buka Project Settings → Script Properties.
5. Tambahkan atau ubah properti berikut:
   ADMIN_PASSWORD = ipimadmin2026
6. Pastikan nilainya sama persis dengan adminPassword pada config.js.
7. Deploy ulang Apps Script sebagai Web App, kemudian pastikan URL deployment terbaru sudah diisi pada sheetsWebAppUrl di config.js.
8. Upload config.js yang sudah sesuai ke GitHub Pages.
9. Setelah upload, buka web dengan hard refresh: Ctrl + F5 pada laptop atau bersihkan cache browser pada HP.

CARA MENGGUNAKAN RESET MAPEL
1. Login admin.
2. Pada panel "Reset Peserta & Data Monitoring", cari peserta menggunakan username atau nomor ujian.
3. Setelah peserta ditemukan, klik salah satu tombol:
   - Reset Bahasa Inggris
   - Reset Bahasa Arab
   - Reset Matematika
4. Konfirmasi reset.
5. Minta peserta refresh atau login ulang.
6. Peserta dapat mengerjakan ulang hanya mata pelajaran tersebut. Paket bahasa peserta tetap tidak berubah.

CATATAN
- Reset Ujian Peserta tetap tersedia untuk membuka ulang seluruh ujian sekaligus dan menghapus kunci paket agar peserta dapat memilih ulang paket.
- Reset Total Peserta menghapus presence, log, session, hasil ujian, dan kunci paket. Akun login tetap tidak terhapus.
- Untuk penggunaan resmi, ganti password admin pada config.js, akun Firebase admin, serta Script Property ADMIN_PASSWORD dengan nilai baru yang sama.
