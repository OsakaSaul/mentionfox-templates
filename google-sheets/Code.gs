/**
 * MentionFox for Google Sheets.
 * Adds a "MentionFox" menu: check the companies listed in the selected cells, or scan a topic, and write the answers into the sheet.
 * Install: Extensions > Apps Script, paste this file, save, reload the sheet. The first run asks you to allow external requests.
 * The key is stored in Script Properties (File > Project settings), never in a cell.
 * Every call spends credits from the account the key belongs to: https://mentionfox.com/pricing
 */
var MF_ENDPOINT = 'https://mentionfox.com/mcp';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('MentionFox')
    .addItem('Set my key', 'mfSetKey')
    .addItem('Snapshot for selected companies', 'mfSnapshotSelected')
    .addItem('Scan a topic (last 24 hours)', 'mfScanTopic')
    .addToUi();
}

function mfSetKey() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('MentionFox key', 'Paste your personal key (starts with mf_pat_). Create one at https://mentionfox.com/dashboard/mcp-token', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var key = String(r.getResponseText() || '').trim();
  if (key.indexOf('mf_pat_') !== 0) { ui.alert('That does not look like a MentionFox key. It should start with mf_pat_.'); return; }
  PropertiesService.getScriptProperties().setProperty('MENTIONFOX_API_KEY', key);
  ui.alert('Key saved in this script only.');
}

function mfCall_(name, args, fetchApp, props) {
  var key = (props || PropertiesService.getScriptProperties()).getProperty('MENTIONFOX_API_KEY');
  if (!key) throw new Error('No key yet: use MentionFox > Set my key.');
  var res = (fetchApp || UrlFetchApp).fetch(MF_ENDPOINT, {
    method: 'post', contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + key, Accept: 'application/json' },
    payload: JSON.stringify({ jsonrpc: '2.0', id: 'sheet-' + Date.now(), method: 'tools/call', params: { name: name, arguments: args } })
  });
  if (res.getResponseCode() !== 200) throw new Error('MentionFox answered HTTP ' + res.getResponseCode());
  var j = JSON.parse(res.getContentText());
  if (j.error) throw new Error('MentionFox refused the call: ' + (j.error.message || 'unknown') + (j.error.code === -32001 ? ' (check the key)' : ''));
  var text = (j.result && j.result.content && j.result.content[0] && j.result.content[0].text) || '';
  if (j.result && j.result.isError) throw new Error('MentionFox could not do that: ' + String(text).slice(0, 200));
  try { return JSON.parse(text); } catch (e) { return { text: text }; }
}

/** One row per company: name, then the answer as text (as the server wrote it, with its sources), nothing added. */
function mfSnapshotRows_(names, call) {
  var rows = [];
  for (var i = 0; i < names.length; i++) {
    var n = String(names[i] || '').trim();
    if (!n) continue;
    try {
      var p = call('get_snapshot', { subject: n, subject_type: 'company' });
      rows.push([n, typeof p.text === 'string' ? p.text : JSON.stringify(p)]);
    } catch (e) { rows.push([n, 'Not checked: ' + e.message]); }
  }
  return rows;
}

function mfMentionRows_(topic, hours, call) {
  var p = call('scan_for_mentions', { topic: topic, hours_back: Math.min(24, Math.max(1, Number(hours) || 24)) });
  var list = p.mentions || p.results || p.items || p.posts || p.data || [];
  if (!list.length) return [[topic, 'Nothing came back. That is not proof nobody said anything: a scan reads some places, not all.', '', '', '']];
  return list.map(function (m) { return [topic, m.source || m.platform || '', m.title || m.text || m.snippet || '', m.sentiment || '', m.url || m.link || '']; });
}

function mfSnapshotSelected() {
  var range = SpreadsheetApp.getActiveRange();
  var names = range.getValues().map(function (r) { return r[0]; });
  var call = function (n, a) { return mfCall_(n, a); };
  // One answer per selected cell, in the same order, so a blank cell leaves a blank answer.
  var answers = names.map(function (n) { var r = mfSnapshotRows_([n], call); return [r.length ? r[0][1] : '']; });
  // Names stay where they are; the answer goes in the cell to the right of each.
  range.offset(0, range.getNumColumns(), answers.length, 1).setValues(answers);
}

function mfScanTopic() {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt('Scan a topic', 'A brand, product, topic or person. One scan spends credits.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  var rows = mfMentionRows_(String(r.getResponseText()).trim(), 24, function (n, a) { return mfCall_(n, a); });
  var sheet = SpreadsheetApp.getActiveSheet();
  var start = sheet.getLastRow() + 1;
  sheet.getRange(start, 1, rows.length, 5).setValues(rows);
}
