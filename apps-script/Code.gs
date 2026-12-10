/**
 * Port Virtual Game pilot 261214PVG – backend for the GitHub Pages site.
 *
 * Receives POSTs from workbook.html and appends one row per submission:
 *   - forms 1.1, 2.1, 3.1, 4.1, 5.1 and B.1  -> PVG_261214PVG_Team_Workbook_Submissions (course folder), one tab per challenge
 *
 * Deploy: Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
 * Paste the web app URL into assets/config.js (ENDPOINT).
 */
const WORKBOOK_SHEET_ID = '1u0D62FJahKZBrpyXFORvPRO8TXZ6QSTyu8gDmrB2XLY';

const TABS = {
  '1.1': '1.1 Market and risks',
  '2.1': '2.1 FCL load',
  '3.1': '3.1 Quotations and documents',
  '4.1': '4.1 Incident response',
  '5.1': '5.1 Final recommendation',
  'B.1': 'B.1 Bonus PVL tools'
};

function doGet() {
  return json_({ ok: true, service: 'PVG 261214PVG', time: new Date().toISOString() });
}

function doPost(e) {
  try {
    const p = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    if (p.website) return json_({ ok: true });                       // spam trap
    const form = String(p.form || '');
    if (!TABS[form]) throw new Error('Unknown form.');
    if (!Array.isArray(p.fields) || !p.fields.length) throw new Error('No fields received.');
    if (p.fields.length > 400) throw new Error('Too many fields.');

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const ss = SpreadsheetApp.openById(WORKBOOK_SHEET_ID);
      const sheet = ss.getSheetByName(TABS[form]) || ss.insertSheet(TABS[form]);
      appendByHeader_(sheet, p.fields);
    } finally {
      lock.releaseLock();
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

/** Appends a row, matching each [label, value] to its column; adds missing columns. */
function appendByHeader_(sheet, fields) {
  let lastCol = sheet.getLastColumn();
  let header = lastCol ? sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(String) : [];
  if (!header.length || header[0] !== 'Timestamp') {
    if (!header.length || header.every(h => !h)) header = ['Timestamp'];
    else { sheet.insertRowBefore(1); header = ['Timestamp']; }
    sheet.getRange(1, 1, 1, 1).setValues([header]);
  }
  const row = new Array(header.length).fill('');
  row[0] = new Date();
  fields.forEach(pair => {
    const label = clean_(pair && pair[0]).slice(0, 120);
    if (!label) return;
    let i = header.indexOf(label);
    if (i < 0) { header.push(label); row.push(''); i = header.length - 1; }
    row[i] = clean_(pair[1]);
  });
  sheet.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.appendRow(row);
}

/** Trim, cap length and stop spreadsheet formula injection. */
function clean_(v) {
  let s = (v === undefined || v === null) ? '' : String(v).trim().slice(0, 3000);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
