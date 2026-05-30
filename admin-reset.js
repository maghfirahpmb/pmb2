/*
  Admin Reset Tools v4 - Reset Per Mata Pelajaran - PMB STIPI Maghfirah
  Pasang setelah app.js:
  <script src="admin-reset.js"></script>
*/

(function () {
  const COLLECTIONS = {
    users: 'users',
    presence: 'presence',
    logs: 'examLogs',
    sessions: 'examSessions',
    results: 'examResults',
    packageLocks: 'packageLocks'
  };

  const SUBJECTS = {
    english: 'Bahasa Inggris',
    arabic: 'Bahasa Arab',
    math: 'Matematika'
  };

  let db = null;
  let lastFoundUser = null;
  let injecting = false;

  function getSheetsWebAppUrl() {
    return (window.PMB_CONFIG && window.PMB_CONFIG.sheetsWebAppUrl) ? String(window.PMB_CONFIG.sheetsWebAppUrl) : '';
  }

  function getSheetsResetPassword() {
    if (window.PMB_CONFIG && window.PMB_CONFIG.adminPassword) return String(window.PMB_CONFIG.adminPassword);
    try { if (typeof ADMIN_PASSWORD !== 'undefined' && ADMIN_PASSWORD) return String(ADMIN_PASSWORD); } catch (e) {}
    return '';
  }

  async function requestSheetsReset(user, examKey = '') {
    const url = getSheetsWebAppUrl();
    if (!url) return { sent: false, reason: 'Google Sheets belum aktif' };
    const adminPassword = getSheetsResetPassword();
    if (!adminPassword) return { sent: false, reason: 'adminPassword belum diisi di config.js' };

    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        body: JSON.stringify({
          type: 'admin_reset_results',
          adminPassword,
          noUjian: user.examNumber || user.noUjian || user.username || '',
          username: user.username || '',
          examKey: String(examKey || '')
        })
      });
      return { sent: true };
    } catch (err) {
      console.warn('Gagal mengirim reset ke Google Sheets:', err);
      return { sent: false, reason: err.message || String(err) };
    }
  }

  function $(id) {
    return document.getElementById(id);
  }

  function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, s => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[s]));
  }

  function getCurrentUserSafe() {
    try {
      if (typeof window.currentUser !== 'undefined' && window.currentUser) return window.currentUser;
    } catch (e) {}
    try {
      if (typeof currentUser !== 'undefined' && currentUser) return currentUser;
    } catch (e) {}
    return null;
  }

  function isAdminPage() {
    const user = getCurrentUserSafe();
    const roleText = $('userRole') ? $('userRole').textContent.trim().toLowerCase() : '';
    return (user && String(user.role || '').toLowerCase() === 'admin') || roleText === 'admin';
  }

  function initFirebase() {
    if (db) return true;

    if (!window.firebase || !window.PMB_FIREBASE_CONFIG) {
      setStatus('Firebase belum terbaca. Cek urutan script: firebase-config.js, Firebase SDK, app.js, lalu admin-reset.js.', true);
      return false;
    }

    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(window.PMB_FIREBASE_CONFIG);
      }
      db = firebase.firestore();
      return true;
    } catch (err) {
      console.error('Admin reset Firebase init error:', err);
      setStatus('Gagal menghubungkan reset tools ke Firebase: ' + (err.message || err), true);
      return false;
    }
  }

  function setStatus(message, error = false) {
    const el = $('adminResetStatus');
    if (!el) return;
    el.innerHTML = `<div class="${error ? 'reset-error' : 'reset-ok'}">${esc(message)}</div>`;
  }

  function setLoading(loading) {
    document.querySelectorAll('[data-reset-action]').forEach(btn => {
      btn.disabled = loading;
    });
  }

  function showResetConfirm(options) {
    injectStyle();

    const title = options.title || 'Konfirmasi Admin';
    const message = options.message || '';
    const confirmText = options.confirmText || 'Lanjutkan';
    const cancelText = options.cancelText || 'Batal';
    const danger = !!options.danger;
    const requireText = options.requireText || '';
    const inputLabel = options.inputLabel || '';
    const warning = options.warning || '';

    return new Promise(resolve => {
      const overlay = document.createElement('div');
      overlay.className = 'reset-modal-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');

      overlay.innerHTML = `
        <div class="reset-modal-card">
          <button type="button" class="reset-modal-close" aria-label="Tutup">&times;</button>
          <div class="reset-modal-logo"><img src="assets/logo-stipi-maghfirah.png" alt="STIPI Maghfirah"></div>
          <h3>${esc(title)}</h3>
          <div class="reset-modal-message">${esc(message)}</div>
          ${warning ? `<div class="reset-modal-warning ${danger ? 'reset-modal-danger' : ''}">${esc(warning)}</div>` : ''}
          ${requireText ? `
            <div class="reset-modal-input-wrap">
              <label for="resetModalInput">${esc(inputLabel || `Ketik ${requireText} untuk melanjutkan`)}</label>
              <input id="resetModalInput" class="reset-modal-input" autocomplete="off" placeholder="${esc(requireText)}">
            </div>
          ` : ''}
          <div class="reset-modal-actions">
            <button type="button" class="btn btn-ghost" id="resetModalCancel">${esc(cancelText)}</button>
            <button type="button" class="btn ${danger ? 'btn-reset-danger' : 'btn-primary'}" id="resetModalConfirm">${esc(confirmText)}</button>
          </div>
        </div>
      `;

      document.body.appendChild(overlay);

      const input = overlay.querySelector('#resetModalInput');
      const confirmBtn = overlay.querySelector('#resetModalConfirm');
      const cancelBtn = overlay.querySelector('#resetModalCancel');
      const closeBtn = overlay.querySelector('.reset-modal-close');

      if (requireText && confirmBtn) {
        confirmBtn.disabled = true;
        input.addEventListener('input', () => {
          confirmBtn.disabled = input.value.trim() !== requireText;
        });
        setTimeout(() => input.focus(), 50);
      } else if (confirmBtn) {
        setTimeout(() => confirmBtn.focus(), 50);
      }

      function cleanup(value) {
        document.removeEventListener('keydown', onKeyDown);
        overlay.remove();
        resolve(value);
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') cleanup(false);
      }

      cancelBtn.addEventListener('click', () => cleanup(false));
      closeBtn.addEventListener('click', () => cleanup(false));
      confirmBtn.addEventListener('click', () => cleanup(true));
      overlay.addEventListener('click', e => {
        if (e.target === overlay) cleanup(false);
      });
      document.addEventListener('keydown', onKeyDown);
    });
  }

  function injectStyle() {
    if ($('adminResetStyle')) return;

    const style = document.createElement('style');
    style.id = 'adminResetStyle';
    style.textContent = `
      .admin-reset-panel{
        background:#fff;
        border:1px solid var(--line, #e8dfd2);
        border-radius:22px;
        padding:20px;
        margin:18px 0;
        box-shadow:0 14px 40px rgba(73,18,21,.08);
      }
      .admin-reset-panel h2{
        margin:0 0 6px;
        color:var(--maroon-dark, #491215);
        font-size:24px;
      }
      .admin-reset-panel p{
        margin:0;
        color:var(--muted, #687170);
        line-height:1.6;
      }
      .admin-reset-grid{
        display:grid;
        grid-template-columns:minmax(220px,1fr) auto;
        gap:10px;
        margin-top:16px;
      }
      .admin-reset-actions{
        display:flex;
        flex-wrap:wrap;
        gap:10px;
        margin-top:14px;
      }
      .admin-reset-card{
        margin-top:14px;
        padding:14px;
        border:1px solid var(--line, #e8dfd2);
        border-radius:16px;
        background:#fffaf2;
        color:var(--ink, #1b1d1f);
        line-height:1.6;
      }
      .admin-subject-reset-box{
        margin-top:16px;
        padding:14px;
        border-radius:18px;
        border:1px solid #ead6ad;
        background:linear-gradient(135deg,#fffaf0,#fff);
      }
      .admin-subject-reset-box b{display:block;color:#491215;margin-bottom:4px}
      .admin-subject-reset-box small{display:block;color:#687170;line-height:1.55}
      .admin-subject-reset-actions{display:flex;gap:9px;flex-wrap:wrap;margin-top:12px}
      .admin-subject-reset-actions .btn{padding:11px 13px;font-size:13px}
      .reset-ok{
        margin-top:14px;
        padding:12px 14px;
        border-radius:14px;
        background:#ecfdf3;
        color:#027a48;
        border:1px solid #abefc6;
        font-weight:700;
      }
      .reset-error{
        margin-top:14px;
        padding:12px 14px;
        border-radius:14px;
        background:#fff1f3;
        color:#b42318;
        border:1px solid #fecdd6;
        font-weight:700;
      }
      .btn-reset-danger{
        background:#b42318!important;
        color:#fff!important;
        border-color:#b42318!important;
      }
      .btn-reset-warning{
        background:#fff3dc!important;
        color:#6f1d22!important;
        border-color:#ead3a4!important;
      }
      .reset-modal-overlay{
        position:fixed;
        inset:0;
        z-index:99999;
        background:rgba(27,29,31,.62);
        backdrop-filter:blur(10px);
        display:flex;
        align-items:center;
        justify-content:center;
        padding:18px;
        animation:resetModalFade .16s ease-out;
      }
      .reset-modal-card{
        width:min(520px,100%);
        background:#fffdf8;
        border:1px solid rgba(196,154,70,.42);
        border-radius:28px;
        box-shadow:0 34px 110px rgba(73,18,21,.30);
        padding:26px;
        position:relative;
        animation:resetModalPop .18s ease-out;
      }
      .reset-modal-close{
        position:absolute;
        right:16px;
        top:14px;
        width:38px;
        height:38px;
        border:none;
        border-radius:999px;
        background:#fff4e1;
        color:#6f1d22;
        font-size:24px;
        line-height:1;
        cursor:pointer;
        font-weight:900;
      }
      .reset-modal-logo{
        width:140px;
        height:64px;
        border-radius:999px;
        background:#fff;
        border:1px solid rgba(196,154,70,.28);
        display:flex;
        align-items:center;
        justify-content:center;
        margin-bottom:16px;
        box-shadow:0 14px 32px rgba(73,18,21,.08);
      }
      .reset-modal-logo img{
        max-width:110px;
        max-height:42px;
      }
      .reset-modal-card h3{
        margin:0 44px 10px 0;
        color:#491215;
        font-size:26px;
        letter-spacing:-.5px;
      }
      .reset-modal-message{
        color:#687170;
        line-height:1.7;
        font-size:15px;
        white-space:pre-line;
      }
      .reset-modal-warning{
        margin:14px 0;
        padding:14px 16px;
        border-radius:16px;
        background:#fff7e7;
        border-left:4px solid #c49a46;
        color:#4b3a22;
        line-height:1.6;
        font-weight:700;
      }
      .reset-modal-danger{
        background:#fff1f0;
        border-left-color:#b42318;
        color:#7a271a;
      }
      .reset-modal-input-wrap{
        margin-top:14px;
      }
      .reset-modal-input-wrap label{
        display:block;
        margin:0 0 8px;
        color:#491215;
        font-weight:900;
        font-size:13px;
      }
      .reset-modal-input{
        width:100%;
        height:52px;
        border:1px solid #e8dfd2;
        border-radius:16px;
        padding:0 14px;
        font-weight:800;
        outline:none;
        background:#fff;
        color:#1b1d1f;
      }
      .reset-modal-input:focus{
        border-color:#6f1d22;
        box-shadow:0 0 0 4px rgba(111,29,34,.10);
      }
      .reset-modal-actions{
        display:flex;
        justify-content:flex-end;
        gap:10px;
        margin-top:22px;
        flex-wrap:wrap;
      }
      .reset-modal-actions .btn{
        min-width:132px;
      }
      @keyframes resetModalFade{from{opacity:0}to{opacity:1}}
      @keyframes resetModalPop{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:translateY(0) scale(1)}}
      @media(max-width:720px){
        .admin-reset-grid{grid-template-columns:1fr}
      }
    `;
    document.head.appendChild(style);
  }

  function createPanel() {
    const panel = document.createElement('section');
    panel.id = 'adminResetPanel';
    panel.className = 'admin-reset-panel';
    panel.innerHTML = `
      <h2>Reset Peserta & Data Monitoring</h2>
      <p>
        Gunakan fitur ini untuk membersihkan status online, log aktivitas, session, dan hasil ujian peserta.
        Masukkan <b>username</b> seperti <code>smn101</code>, atau <b>nomor ujian</b> seperti <code>SMN101</code>. Reset per mata pelajaran tidak membuka kunci paket peserta.
      </p>

      <div class="admin-reset-grid">
        <input id="adminResetQuery" class="input" placeholder="Contoh: smn101 atau SMN101">
        <button class="btn btn-primary" data-reset-action id="btnFindResetUser" type="button">Cari Peserta</button>
      </div>

      <div id="adminResetFound"></div>

      <div class="admin-subject-reset-box">
        <b>Reset Mata Pelajaran Tertentu</b>
        <small>Gunakan saat peserta tidak sengaja submit. Hanya hasil dan session mata pelajaran yang dipilih yang dibuka kembali; pilihan paket tetap terkunci.</small>
        <div class="admin-subject-reset-actions">
          <button class="btn btn-reset-warning" data-reset-action data-reset-subject="english" type="button">Reset Bahasa Inggris</button>
          <button class="btn btn-reset-warning" data-reset-action data-reset-subject="arabic" type="button">Reset Bahasa Arab</button>
          <button class="btn btn-reset-warning" data-reset-action data-reset-subject="math" type="button">Reset Matematika</button>
        </div>
      </div>

      <div class="admin-reset-actions">
        <button class="btn btn-soft" data-reset-action id="btnResetOnline" type="button">Reset Status Online</button>
        <button class="btn btn-soft" data-reset-action id="btnClearLogs" type="button">Hapus Log Aktivitas</button>
        <button class="btn btn-reset-warning" data-reset-action id="btnResetExam" type="button">Reset Ujian Peserta</button>
        <button class="btn btn-reset-danger" data-reset-action id="btnFullResetUser" type="button">Reset Total Peserta</button>
        <button class="btn btn-ghost" data-reset-action id="btnClearAllLogs" type="button">Hapus Semua Log Latihan</button>
      </div>

      <div id="adminResetStatus"></div>
    `;

    return panel;
  }

  function injectPanel() {
    if (injecting) return;
    if ($('adminResetPanel')) return;
    if (!isAdminPage()) return;

    const dashboard = $('dashboard');
    if (!dashboard) return;

    injecting = true;

    try {
      injectStyle();
      const panel = createPanel();

      // FIX UTAMA:
      // Jangan insertBefore ke node yang belum tentu child langsung dari dashboard.
      // prepend aman untuk struktur dashboard apa pun.
      if (dashboard.firstChild) {
        dashboard.insertBefore(panel, dashboard.firstChild);
      } else {
        dashboard.appendChild(panel);
      }

      bindEvents();
    } catch (err) {
      console.error('Gagal inject reset panel:', err);
    } finally {
      injecting = false;
    }
  }

  function bindEvents() {
    const findBtn = $('btnFindResetUser');
    if (findBtn) findBtn.onclick = findUserHandler;

    const resetOnlineBtn = $('btnResetOnline');
    if (resetOnlineBtn) resetOnlineBtn.onclick = () => resetUser('online');

    const clearLogsBtn = $('btnClearLogs');
    if (clearLogsBtn) clearLogsBtn.onclick = () => resetUser('logs');

    const resetExamBtn = $('btnResetExam');
    if (resetExamBtn) resetExamBtn.onclick = () => resetUser('exam');

    const fullResetBtn = $('btnFullResetUser');
    if (fullResetBtn) fullResetBtn.onclick = () => resetUser('full');

    document.querySelectorAll('[data-reset-subject]').forEach(btn => {
      btn.onclick = () => resetSubject(String(btn.getAttribute('data-reset-subject') || ''));
    });

    const clearAllLogsBtn = $('btnClearAllLogs');
    if (clearAllLogsBtn) clearAllLogsBtn.onclick = clearAllLogs;
  }

  async function findUser(rawInput) {
    if (!initFirebase()) return null;

    const raw = String(rawInput || '').trim();
    if (!raw) throw new Error('Masukkan username atau nomor ujian dulu.');

    const lower = raw.toLowerCase();
    const upper = raw.toUpperCase();

    // 1. Coba document ID langsung.
    const direct = await db.collection(COLLECTIONS.users).doc(raw).get();
    if (direct.exists) return { uid: direct.id, ...direct.data() };

    // 2. Username.
    let snap = await db.collection(COLLECTIONS.users).where('username', '==', lower).limit(1).get();
    if (!snap.empty) {
      const doc = snap.docs[0];
      return { uid: doc.id, ...doc.data() };
    }

    // 3. Nomor ujian.
    snap = await db.collection(COLLECTIONS.users).where('examNumber', '==', upper).limit(1).get();
    if (!snap.empty) {
      const doc = snap.docs[0];
      return { uid: doc.id, ...doc.data() };
    }

    // 4. Email internal.
    const email = lower.includes('@') ? lower : `${lower}@pmb2026.test`;
    snap = await db.collection(COLLECTIONS.users).where('email', '==', email).limit(1).get();
    if (!snap.empty) {
      const doc = snap.docs[0];
      return { uid: doc.id, ...doc.data() };
    }

    return null;
  }

  async function findUserHandler() {
    try {
      setLoading(true);
      setStatus('Mencari peserta...');

      const input = $('adminResetQuery') ? $('adminResetQuery').value : '';
      const user = await findUser(input);

      lastFoundUser = user;

      if (!user) {
        const foundBox = $('adminResetFound');
        if (foundBox) foundBox.innerHTML = '';
        setStatus('Peserta tidak ditemukan di Firestore collection users.', true);
        return;
      }

      const foundBox = $('adminResetFound');
      if (foundBox) {
        foundBox.innerHTML = `
          <div class="admin-reset-card">
            <b>Peserta ditemukan:</b><br>
            Nama: <b>${esc(user.name || '-')}</b><br>
            Username: <b>${esc(user.username || '-')}</b><br>
            No. Ujian: <b>${esc(user.examNumber || '-')}</b><br>
            Role: <b>${esc(user.role || '-')}</b><br>
            UID: <code>${esc(user.uid)}</code>
          </div>
        `;
      }

      setStatus('Peserta ditemukan. Pilih tindakan reset yang dibutuhkan.');
    } catch (err) {
      console.error(err);
      setStatus(err.message || 'Gagal mencari peserta.', true);
    } finally {
      setLoading(false);
    }
  }

  async function getSelectedUser() {
    if (lastFoundUser) return lastFoundUser;

    const input = $('adminResetQuery') ? $('adminResetQuery').value : '';
    const user = await findUser(input);
    if (!user) throw new Error('Peserta belum ditemukan. Klik “Cari Peserta” dulu.');

    lastFoundUser = user;
    return user;
  }

  async function matchingRefs(collectionName, user) {
    const col = db.collection(collectionName);
    const refs = new Map();

    const uid = user.uid || '';
    const username = String(user.username || '').toLowerCase();
    const examNumber = String(user.examNumber || '').toUpperCase();

    const conditions = [
      ['userId', uid],
      ['uid', uid],
      ['username', username],
      ['examNumber', examNumber],
      ['noUjian', examNumber]
    ].filter(([_, v]) => v);

    for (const [field, value] of conditions) {
      try {
        const snap = await col.where(field, '==', value).get();
        snap.docs.forEach(doc => refs.set(doc.ref.path, doc.ref));
      } catch (err) {
        console.warn(`Query ${collectionName}.${field} gagal:`, err.message || err);
      }
    }

    // presence dan packageLocks sering pakai document ID = UID
    if ([COLLECTIONS.presence, COLLECTIONS.packageLocks].includes(collectionName) && uid) {
      const ref = col.doc(uid);
      const doc = await ref.get();
      if (doc.exists) refs.set(ref.path, ref);
    }

    // kemungkinan document result/session pakai UID_examKey
    if ([COLLECTIONS.results, COLLECTIONS.sessions].includes(collectionName) && uid) {
      const possibleIds = [
        `${uid}_english`,
        `${uid}_arabic`,
        `${uid}_math`,
        `${uid}_english_math`,
        `${uid}_arabic_math`
      ];

      for (const id of possibleIds) {
        const ref = col.doc(id);
        const doc = await ref.get();
        if (doc.exists) refs.set(ref.path, ref);
      }
    }

    return Array.from(refs.values());
  }

  async function deleteRefs(refs) {
    let count = 0;
    const chunk = 400;

    for (let i = 0; i < refs.length; i += chunk) {
      const batch = db.batch();
      refs.slice(i, i + chunk).forEach(ref => {
        batch.delete(ref);
        count++;
      });
      await batch.commit();
    }

    return count;
  }

  async function deleteUserDocs(collectionName, user) {
    const refs = await matchingRefs(collectionName, user);
    return deleteRefs(refs);
  }

  async function matchingSubjectRefs(collectionName, user, examKey) {
    const col = db.collection(collectionName);
    const refs = new Map();
    const uid = String(user.uid || '');
    if (!uid || !SUBJECTS[examKey]) return [];

    const direct = col.doc(`${uid}_${examKey}`);
    try {
      const directDoc = await direct.get();
      if (directDoc.exists) refs.set(direct.path, direct);
    } catch (err) {
      console.warn(`Direct get ${collectionName}/${uid}_${examKey} gagal:`, err.message || err);
    }

    try {
      const snap = await col.where('userId', '==', uid).get();
      snap.docs.forEach(doc => {
        const data = doc.data() || {};
        const storedKey = String(data.examKey || data.currentExamKey || '');
        if (storedKey === examKey || doc.id === `${uid}_${examKey}`) refs.set(doc.ref.path, doc.ref);
      });
    } catch (err) {
      console.warn(`Query reset mapel ${collectionName}.userId gagal:`, err.message || err);
    }

    return Array.from(refs.values());
  }

  async function deleteSubjectDocs(collectionName, user, examKey) {
    return deleteRefs(await matchingSubjectRefs(collectionName, user, examKey));
  }

  async function markSubjectReset(user, examKey) {
    const adminUser = getCurrentUserSafe();
    const now = Date.now();
    await db.collection(COLLECTIONS.users).doc(user.uid).update({
      [`subjectResetAtMs.${examKey}`]: now,
      lastAdminSubjectResetKey: examKey,
      lastAdminSubjectResetAtMs: now,
      lastAdminSubjectResetBy: adminUser ? (adminUser.username || adminUser.uid || 'admin') : 'admin'
    });
  }

  async function markReset(user, mode) {
    try {
      const FieldValue = firebase.firestore.FieldValue;
      const adminUser = getCurrentUserSafe();
      const payload = {
        lastAdminResetAt: FieldValue.serverTimestamp(),
        lastAdminResetAtMs: Date.now(),
        lastAdminResetMode: mode,
        lastAdminResetBy: adminUser ? (adminUser.username || adminUser.uid || 'admin') : 'admin',
        resetCount: FieldValue.increment(1)
      };

      // Reset ujian harus membuka kunci paket juga. Kalau field paket pernah tersimpan
      // di dokumen users, hapus supaya peserta tidak terkunci paket lama setelah reset.
      if (mode === 'exam' || mode === 'full') {
        payload.examPackage = FieldValue.delete();
        payload.examPackageLock = FieldValue.delete();
        payload.lockedPackage = FieldValue.delete();
        payload.packageLock = FieldValue.delete();
        payload.packageLocked = FieldValue.delete();
        payload.packageLockedAt = FieldValue.delete();
        payload.packageLockedAtMs = FieldValue.delete();
        payload.packageId = FieldValue.delete();
        payload.package = FieldValue.delete();
        payload.paket = FieldValue.delete();
      }

      await db.collection(COLLECTIONS.users).doc(user.uid).set(payload, { merge: true });
    } catch (err) {
      console.warn('Gagal menandai reset:', err.message || err);
    }
  }

  function label(user) {
    return `${user.name || user.username || user.uid} (${user.examNumber || user.username || user.uid})`;
  }

  async function resetSubject(examKey) {
    if (!initFirebase()) return;
    if (!SUBJECTS[examKey]) {
      setStatus('Mata pelajaran reset tidak valid.', true);
      return;
    }

    try {
      setLoading(true);
      const user = await getSelectedUser();
      const subjectName = SUBJECTS[examKey];
      const confirmed = await showResetConfirm({
        title: `Reset ${subjectName}`,
        message: `Yakin membuka kembali ujian ${subjectName} untuk ${label(user)}?`,
        confirmText: `Reset ${subjectName}`,
        cancelText: 'Batalkan',
        danger: true,
        warning: `Hanya session dan hasil ${subjectName} yang dihapus. Paket peserta tetap terkunci, sehingga peserta tidak dapat berpindah ke pilihan bahasa lain.`
      });
      if (!confirmed) return;

      setStatus(`Memproses reset ${subjectName}...`);
      const sessions = await deleteSubjectDocs(COLLECTIONS.sessions, user, examKey);
      const results = await deleteSubjectDocs(COLLECTIONS.results, user, examKey);
      await markSubjectReset(user, examKey);
      const sheets = await requestSheetsReset(user, examKey);
      const sheetsText = sheets.sent ? ' Permintaan penghapusan rekap Google Sheets sudah dikirim.' : ` Rekap Google Sheets belum dibersihkan otomatis: ${sheets.reason}.`;

      setStatus(`Reset ${subjectName} selesai untuk ${label(user)}. Terhapus dari Firebase: session ${sessions}, hasil ${results}.${sheetsText}`);
    } catch (err) {
      console.error(err);
      setStatus(err.message || 'Reset mata pelajaran gagal.', true);
    } finally {
      setLoading(false);
    }
  }

  async function resetUser(mode) {
    if (!initFirebase()) return;

    try {
      setLoading(true);
      const user = await getSelectedUser();

      const modeText = {
        online: 'Reset Status Online',
        logs: 'Hapus Log Aktivitas',
        exam: 'Reset Ujian Peserta',
        full: 'Reset Total Peserta'
      }[mode] || mode;

      let message = `Yakin menjalankan "${modeText}" untuk ${label(user)}?`;

      if (mode === 'exam') {
        message += '\n\nIni akan menghapus session, hasil ujian, dan kunci paket di Firestore, sehingga peserta bisa memilih paket dan mengerjakan ulang.';
      }

      if (mode === 'full') {
        message += '\n\nIni akan menghapus presence, log, session, hasil ujian, dan kunci paket. Akun login tetap ada.';
      }

      const confirmed = await showResetConfirm({
        title: modeText,
        message,
        confirmText: modeText,
        cancelText: 'Batalkan',
        danger: mode === 'exam' || mode === 'full',
        warning: mode === 'online'
          ? 'Status online/presence akan dibersihkan. Akun login peserta tetap aman.'
          : mode === 'logs'
            ? 'Log aktivitas peserta akan dihapus. Hasil ujian tidak ikut terhapus.'
            : mode === 'exam'
              ? 'Session, hasil ujian, dan kunci paket peserta akan dihapus. Peserta bisa memilih paket dan mengerjakan ulang setelah reset.'
              : 'Reset total menghapus presence, log, session, hasil ujian, dan kunci paket. Akun login tetap ada.'
      });

      if (!confirmed) return;

      setStatus('Memproses reset...');

      const summary = { presence: 0, logs: 0, sessions: 0, results: 0, packageLocks: 0 };

      if (mode === 'online' || mode === 'full') {
        summary.presence = await deleteUserDocs(COLLECTIONS.presence, user);
      }

      if (mode === 'logs' || mode === 'full') {
        summary.logs = await deleteUserDocs(COLLECTIONS.logs, user);
      }

      let sheetsReset = { sent: false, reason: 'tidak diperlukan' };
      if (mode === 'exam' || mode === 'full') {
        summary.sessions = await deleteUserDocs(COLLECTIONS.sessions, user);
        summary.results = await deleteUserDocs(COLLECTIONS.results, user);
        summary.packageLocks = await deleteUserDocs(COLLECTIONS.packageLocks, user);
        sheetsReset = await requestSheetsReset(user);
      }

      await markReset(user, mode);

      const sheetsText = (mode === 'exam' || mode === 'full')
        ? (sheetsReset.sent ? ' Permintaan penghapusan rekap Google Sheets sudah dikirim.' : ` Rekap Google Sheets belum dibersihkan otomatis: ${sheetsReset.reason}.`)
        : '';
      setStatus(
        `${modeText} selesai untuk ${label(user)}. ` +
        `Terhapus: presence ${summary.presence}, log ${summary.logs}, session ${summary.sessions}, hasil ${summary.results}, kunci paket ${summary.packageLocks}.${sheetsText}`
      );
    } catch (err) {
      console.error(err);
      setStatus(err.message || 'Reset gagal.', true);
    } finally {
      setLoading(false);
    }
  }

  async function clearAllLogs() {
    if (!initFirebase()) return;

    const confirmed = await showResetConfirm({
      title: 'Hapus Semua Log Latihan',
      message: 'Fitur ini akan menghapus log aktivitas latihan dari collection examLogs. Gunakan hanya setelah sesi testing/pelatihan selesai.',
      warning: 'Tindakan ini tidak menghapus akun peserta dan tidak menghapus hasil ujian. Sistem akan menghapus maksimal 500 log setiap satu kali klik. Jika log lebih dari 500, klik ulang setelah proses pertama selesai.',
      confirmText: 'Hapus Log',
      cancelText: 'Batalkan',
      danger: true,
      requireText: 'HAPUS LOG',
      inputLabel: 'Ketik HAPUS LOG untuk mengonfirmasi'
    });

    if (!confirmed) {
      setStatus('Aksi hapus semua log dibatalkan. Tidak ada data yang dihapus.', true);
      return;
    }

    try {
      setLoading(true);
      setStatus('Menghapus log aktivitas...');

      const snap = await db.collection(COLLECTIONS.logs).limit(500).get();
      const refs = snap.docs.map(doc => doc.ref);
      const count = await deleteRefs(refs);

      if (count === 500) {
        setStatus('500 log pertama sudah dihapus. Klik lagi jika masih ada log lain.');
      } else {
        setStatus(`Log yang terbaca sudah dihapus. Total terhapus: ${count}.`);
      }
    } catch (err) {
      console.error(err);
      setStatus(err.message || 'Gagal menghapus semua log.', true);
    } finally {
      setLoading(false);
    }
  }

  function start() {
    // Coba beberapa kali setelah dashboard dirender.
    setInterval(injectPanel, 1200);

    const observer = new MutationObserver(() => {
      injectPanel();
    });

    observer.observe(document.body, { childList: true, subtree: true });

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', injectPanel);
    } else {
      injectPanel();
    }
  }

  start();
})();
