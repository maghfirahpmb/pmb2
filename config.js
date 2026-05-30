window.PMB_CONFIG = {
  // Isi dengan Web App URL Google Apps Script setelah deploy.
  sheetsWebAppUrl: "https://script.google.com/macros/s/AKfycbzD9rB4k5Q66aqq9QHtXscdyLLjgtM0yzj-uCech8q4wbdIvPXF3c8MTWYqo4Vbdwxj/exec",

  // WAJIB disamakan dengan Script Property ADMIN_PASSWORD di Google Apps Script.
  // Dipakai admin dashboard untuk menghapus rekap mapel yang di-reset dari Google Sheets.
  adminPassword: "ipimadmin2026",

  // Monitoring ringan: aman, tidak merekam penuh, dan tidak upload video/audio.
  monitoring: {
    cameraOptional: false,
    micOptional: false,
    cameraRequired: false,
    micRequired: false,
    fullscreenRequired: false,

    // false = paling aman untuk 500 peserta, hanya hasil akhir yang dikirim.
    // true = kirim event penting ke Google Sheets; gunakan hanya jika Sheets sudah kuat dan peserta tidak terlalu banyak.
    syncActivities: false,
    heartbeatSeconds: 120
  }
};
