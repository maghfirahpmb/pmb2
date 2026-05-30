var PMB_TIME_ZONE = 'Asia/Jakarta';
var PMB_DATE_NUMBER_FORMAT = 'dd/MM/yyyy HH:mm:ss "WIB"';

function ensureSpreadsheetWib_(ss) {
  if (!ss) return;
  if (ss.getSpreadsheetTimeZone() !== PMB_TIME_ZONE) {
    ss.setSpreadsheetTimeZone(PMB_TIME_ZONE);
  }
}

function toSheetDate_(value) {
  if (!value) return '';
  if (Object.prototype.toString.call(value) === '[object Date]') return value;
  var parsed = new Date(value);
  return isNaN(parsed.getTime()) ? String(value) : parsed;
}

function toIsoString_(value) {
  if (!value) return '';
  if (Object.prototype.toString.call(value) === '[object Date]') return value.toISOString();
  var parsed = new Date(value);
  return isNaN(parsed.getTime()) ? String(value) : parsed.toISOString();
}

function applyRowTimeFormat_(sheet, row, columns) {
  if (!sheet || !row) return;
  columns.forEach(function(column) {
    sheet.getRange(row, column).setNumberFormat(PMB_DATE_NUMBER_FORMAT);
  });
}

function normalizeDateColumn_(sheet, column) {
  if (!sheet || sheet.getLastRow() < 2) return;
  var range = sheet.getRange(2, column, sheet.getLastRow() - 1, 1);
  var values = range.getValues().map(function(row) {
    return [row[0] ? toSheetDate_(row[0]) : ''];
  });
  range.setValues(values);
  range.setNumberFormat(PMB_DATE_NUMBER_FORMAT);
}

// Jalankan sekali dari editor Apps Script setelah mengganti kode ini.
// Fungsi ini mengubah zona Spreadsheet menjadi WIB dan merapikan data waktu lama.
function setupWIB() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSpreadsheetWib_(ss);
  normalizeDateColumn_(ss.getSheetByName('Aktivitas PMB'), 1);
  normalizeDateColumn_(ss.getSheetByName('Hasil PMB'), 12);
  normalizeDateColumn_(ss.getSheetByName('Hasil PMB'), 13);
  return 'Zona waktu Spreadsheet aktif: Asia/Jakarta (WIB)';
}

function getOrCreateSheet_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSpreadsheetWib_(ss);
  const sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) sheet.appendRow(headers);
  return sheet;
}

function safeJson_(value, fallback) {
  try {
    if (typeof value === 'string') return JSON.parse(value);
    return value || fallback;
  } catch (err) {
    return fallback;
  }
}



function findRowById_(sheet, id) {
  if (!sheet || !id || sheet.getLastRow() < 2) return -1;
  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0] || '') === String(id || '')) return i + 2;
  }
  return -1;
}


function jsonOutput_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

function normalizeKey_(value) {
  return String(value || '').trim().toUpperCase().replace(/\s+/g, '');
}

function isValidAdminPassword_(value) {
  const expected = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD') || '';
  return !!expected && String(value || '') === String(expected);
}

function deleteResultRows_(noUjian, username, examKey) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Hasil PMB');
  if (!sheet || sheet.getLastRow() < 2) return 0;

  const targetNo = normalizeKey_(noUjian);
  const targetUsername = normalizeKey_(username);
  const targetExam = String(examKey || '').trim().toLowerCase();
  const values = sheet.getDataRange().getValues();
  let deleted = 0;

  for (let row = values.length - 1; row >= 1; row--) {
    const currentNo = normalizeKey_(values[row][1]);
    const currentUsername = normalizeKey_(values[row][2]);
    const currentExam = String(values[row][5] || '').trim().toLowerCase();
    const sameParticipant = (targetNo && currentNo === targetNo) || (targetUsername && currentUsername === targetUsername);
    const sameExam = !targetExam || currentExam === targetExam;
    if (sameParticipant && sameExam) {
      sheet.deleteRow(row + 1);
      deleted++;
    }
  }

  return deleted;
}

function doPost(e) {
  const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
  const data = JSON.parse(raw);

  if (data.type === 'admin_reset_results') {
    if (!isValidAdminPassword_(data.adminPassword)) {
      return jsonOutput_({ok:false, error:'Password admin tidak valid.'});
    }
    const deleted = deleteResultRows_(data.noUjian || '', data.username || '', data.examKey || '');
    return jsonOutput_({ok:true, type:'admin_reset_results', examKey:data.examKey || '', deleted:deleted});
  }

  if (data.type === 'activity') {
    const sheet = getOrCreateSheet_('Aktivitas PMB', [
      'Timestamp','No Ujian','Username','Nama','Ujian','Event','Detail','Proctoring JSON'
    ]);
    sheet.appendRow([
      toSheetDate_(data.timestamp || new Date()),
      data.noUjian || '',
      data.username || '',
      data.name || '',
      data.examTitle || data.examKey || '',
      data.eventType || '',
      data.detail || '',
      JSON.stringify(data.proctoring || {})
    ]);
    applyRowTimeFormat_(sheet, sheet.getLastRow(), [1]);
    return ContentService.createTextOutput(JSON.stringify({ok:true, type:'activity'})).setMimeType(ContentService.MimeType.JSON);
  }

  const sheet = getOrCreateSheet_('Hasil PMB', [
    'ID','No Ujian','Username','Nama','Paket','Exam Key','Ujian','Nilai','Benar','Salah/Kosong','Total','Mulai','Submit','Durasi Detik','Auto Submit','Tab Keluar','Proctoring JSON','Detail JSON'
  ]);
  const row = [
    data.id || '',
    data.noUjian || data.username || '',
    data.username || '',
    data.name || '',
    data.examPackage || '',
    data.examKey || '',
    data.examTitle || '',
    data.score || 0,
    data.correct || 0,
    data.wrong || 0,
    data.total || 0,
    toSheetDate_(data.startedAt || ''),
    toSheetDate_(data.submittedAt || new Date()),
    data.durationSeconds || 0,
    data.autoSubmitted || false,
    (data.proctoring && data.proctoring.tabHidden) || data.lostFocus || 0,
    JSON.stringify(data.proctoring || {}),
    JSON.stringify(data.details || [])
  ];

  const existingRow = findRowById_(sheet, data.id || '');
  if (existingRow > 1) {
    sheet.getRange(existingRow, 1, 1, row.length).setValues([row]);
    applyRowTimeFormat_(sheet, existingRow, [12, 13]);
    return ContentService.createTextOutput(JSON.stringify({ok:true, type:'result', updated:true})).setMimeType(ContentService.MimeType.JSON);
  }

  sheet.appendRow(row);
  applyRowTimeFormat_(sheet, sheet.getLastRow(), [12, 13]);
  return ContentService.createTextOutput(JSON.stringify({ok:true, type:'result'})).setMimeType(ContentService.MimeType.JSON);
}

function sheetToObjects_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  const values = sheet.getDataRange().getValues();
  const headers = values.shift().map(String);
  return values.map(row => {
    const o = {};
    headers.forEach((h, i) => o[h] = row[i]);
    return o;
  });
}

function doGet(e) {
  const action = e && e.parameter && e.parameter.action ? e.parameter.action : 'results';
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  ensureSpreadsheetWib_(ss);

  if (action === 'health') {
    return jsonOutput_({ok:true, service:'PMB STIPI Maghfirah', resetReady:!!(PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD') || '')});
  }

  if (action === 'activity') {
    const sheet = ss.getSheetByName('Aktivitas PMB');
    const rows = sheetToObjects_(sheet).map(r => ({
      timestamp: toIsoString_(r['Timestamp'] || ''),
      noUjian: r['No Ujian'] || '',
      username: r['Username'] || '',
      name: r['Nama'] || '',
      examTitle: r['Ujian'] || '',
      eventType: r['Event'] || '',
      detail: r['Detail'] || '',
      proctoring: safeJson_(r['Proctoring JSON'], {})
    }));
    return ContentService.createTextOutput(JSON.stringify({ok:true, activity:rows})).setMimeType(ContentService.MimeType.JSON);
  }

  const sheet = ss.getSheetByName('Hasil PMB');
  const rows = sheetToObjects_(sheet).map(r => ({
    id: r['ID'] || '',
    noUjian: r['No Ujian'] || r['Username'] || '',
    username: r['Username'] || r['No Ujian'] || '',
    name: r['Nama'] || '',
    examPackage: r['Paket'] || '',
    examKey: r['Exam Key'] || '',
    examTitle: r['Ujian'] || '',
    score: Number(r['Nilai'] || 0),
    correct: Number(r['Benar'] || 0),
    wrong: Number(r['Salah/Kosong'] || 0),
    total: Number(r['Total'] || 0),
    startedAt: toIsoString_(r['Mulai'] || ''),
    submittedAt: toIsoString_(r['Submit'] || ''),
    durationSeconds: Number(r['Durasi Detik'] || 0),
    autoSubmitted: String(r['Auto Submit']).toLowerCase() === 'true',
    lostFocus: Number(r['Tab Keluar'] || 0),
    proctoring: safeJson_(r['Proctoring JSON'], {}),
    details: safeJson_(r['Detail JSON'], [])
  }));

  if (action === 'check') {
    const noUjian = String(e.parameter.noUjian || e.parameter.username || '').trim().toUpperCase().replace(/\s+/g, '');
    const examKey = String(e.parameter.examKey || '').trim();
    const found = rows.find(r => {
      const rowNo = String(r.noUjian || r.username || '').trim().toUpperCase().replace(/\s+/g, '');
      return rowNo === noUjian && (!examKey || r.examKey === examKey);
    });
    return ContentService.createTextOutput(JSON.stringify({ok:true, submitted:!!found, result:found || null})).setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(JSON.stringify({ok:true, results:rows})).setMimeType(ContentService.MimeType.JSON);
}
