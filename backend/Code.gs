/**
 * ═══════════════════════════════════════════════════════════════════
 * MIKOWEEKS BACKEND v2 (Google Apps Script) - SATU FILE
 * ═══════════════════════════════════════════════════════════════════
 * Copy SELURUH isi file ini ke Code.gs di Apps Script (ganti semua isi lama).
 * Jangan taruh file .gs lain berisi fungsi yang sama (nama fungsi akan bentrok).
 *
 * Setelah paste:
 *  1. Jalankan setupDatabase()      -> buat sheet + izin Drive/Sheets (Allow)
 *  2. Jalankan createOwnerAccount() -> akun owner / owner123 (ganti segera!)
 *  3. Deploy -> Manage deployments -> Edit -> Version: New version -> Deploy
 *     (tiap ubah kode WAJIB deploy versi baru, kalau tidak perubahan tidak aktif)
 * ═══════════════════════════════════════════════════════════════════
 */

// ───────────────────────────── 1. CONFIG ─────────────────────────────

function getConfig() {
  return {
    SPREADSHEET_ID: '1QcwCZThNEFgfnS-tMkQ5NciWYh1RfZZZLybhBxN-cKg',
    DRIVE_FOLDER_ID: '1FzinIpSg96nc2Oc9C0QMZyoyHt_XT40Q',
    SHEETS: {
      ORDERS: 'ORDERS', FILES: 'FILES', CLAIMS: 'CLAIMS', ADMINS: 'ADMINS',
      SESSIONS: 'SESSIONS', ACTIVITY_LOGS: 'ACTIVITY_LOGS', SETTINGS: 'SETTINGS'
    },
    SESSION_EXPIRY: 24 * 60 * 60 * 1000,
    CLAIM_CODE_EXPIRY: 7 * 24 * 60 * 60 * 1000,
    MAX_CLAIM_ATTEMPTS: 5,
    MAX_LOGIN_ATTEMPTS: 5,
    LOGIN_BLOCK_SECONDS: 15 * 60,
    ACTIVITY_TOUCH_MS: 5 * 60 * 1000,
    MAX_FILE_BYTES: 45 * 1024 * 1024,
    MIN_PASSWORD_LENGTH: 6
  };
}

const ORDER_STATUSES = ['MENUNGGU', 'DIPROSES', 'REVISI', 'SELESAI', 'SIAP DI-CLAIM', 'DIBATALKAN'];
const PAYMENT_STATUSES = ['PAID', 'UNPAID'];
const ROLES = ['OWNER', 'ADMIN', 'OPERATOR'];

const SCHEMA = {
  ORDERS: ['order_id', 'user_id', 'customer_name', 'whatsapp', 'service', 'notes', 'payment_status',
    'order_status', 'assigned_admin', 'created_at', 'updated_at', 'version', 'claim_status'],
  FILES: ['file_id', 'order_id', 'drive_file_id', 'file_name', 'mime_type', 'file_size', 'version_number',
    'is_active', 'uploaded_by', 'uploaded_at', 'revision_note'],
  CLAIMS: ['claim_id', 'order_id', 'claim_code_hash', 'claim_status', 'expires_at', 'claimed_at',
    'attempt_count', 'created_at'],
  ADMINS: ['admin_id', 'username', 'password_hash', 'role', 'is_active', 'created_at', 'last_login'],
  SESSIONS: ['session_id', 'admin_id', 'session_token', 'created_at', 'last_activity', 'expires_at', 'revoked_at'],
  ACTIVITY_LOGS: ['log_id', 'admin_id', 'action', 'order_id', 'description', 'timestamp', 'ip_address'],
  SETTINGS: ['setting_key', 'setting_value', 'updated_at', 'updated_by']
};

// Kolom yang harus tetap teks (supaya "0812..." dan "00123" tidak jadi angka)
const TEXT_COLUMNS = ['order_id', 'user_id', 'whatsapp', 'file_id', 'drive_file_id', 'claim_id', 'admin_id',
  'session_id', 'log_id', 'setting_key', 'username'];

// ───────────────────────────── 2. UTILITIES ─────────────────────────────

let _ss = null;
let _authReason = '';
let _lockDepth = 0;

function getSpreadsheet() {
  if (!_ss) _ss = SpreadsheetApp.openById(getConfig().SPREADSHEET_ID);
  return _ss;
}

function getSheet(name) {
  const sheet = getSpreadsheet().getSheetByName(name);
  if (!sheet) throw new Error('Sheet tidak ditemukan: ' + name + '. Jalankan setupDatabase() dulu.');
  return sheet;
}

function getDriveFolder() {
  return DriveApp.getFolderById(getConfig().DRIVE_FOLDER_ID);
}

function str(v) { return v === undefined || v === null ? '' : String(v).trim(); }
function same(a, b) { return str(a) === str(b); }
function isTrue(v) { return v === true || str(v).toUpperCase() === 'TRUE'; }
function toNum(v, d) { const n = Number(v); return isNaN(n) || v === '' || v === null ? d : n; }
// Waktu bisa berupa Date (sel tanggal), angka (epoch ms) atau teks -> selalu jadi epoch ms
function toMs(v) {
  if (v instanceof Date) return v.getTime();
  if (typeof v === 'number') return v;
  const n = Date.parse(str(v));
  return isNaN(n) ? NaN : n;
}
function fail(message, extra) { return Object.assign({ success: false, message: message }, extra || {}); }
function pick(obj, keys) { const o = {}; keys.forEach(function (k) { o[k] = obj[k]; }); return o; }

function generateId(prefix) {
  return prefix + '-' + new Date().getTime() + '-' + Math.floor(Math.random() * 1000000);
}

// Lock yang aman dipanggil bersarang (ScriptLock biasa akan deadlock kalau di-lock dua kali)
function withLock(fn) {
  if (_lockDepth > 0) return fn();
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  _lockDepth++;
  try { return fn(); } finally { _lockDepth--; lock.releaseLock(); }
}

function setupDatabase() {
  const ss = getSpreadsheet();
  const names = getConfig().SHEETS;
  Object.keys(SCHEMA).forEach(function (key) { ensureSheet(ss, names[key], SCHEMA[key]); });
  fixSheetFormats();
  Logger.log('Drive folder OK: ' + getDriveFolder().getName());
  Logger.log('✅ Database siap (' + Object.keys(SCHEMA).length + ' sheet).');
  return { success: true, message: 'Database setup completed' };
}

function ensureSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    return sheet;
  }
  // Migrasi: tambahkan kolom yang belum ada
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  const existing = sheet.getRange(1, 1, 1, lastCol).getValues()[0].map(str);
  headers.forEach(function (h) {
    if (existing.indexOf(h) === -1) {
      sheet.getRange(1, sheet.getLastColumn() + 1).setValue(h).setFontWeight('bold');
    }
  });
  return sheet;
}

function fixSheetFormats() {
  const ss = getSpreadsheet();
  Object.keys(SCHEMA).forEach(function (key) {
    const sheet = ss.getSheetByName(getConfig().SHEETS[key]);
    if (!sheet) return;
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(str);
    headers.forEach(function (h, i) {
      if (TEXT_COLUMNS.indexOf(h) !== -1 && sheet.getMaxRows() > 1) {
        sheet.getRange(2, i + 1, sheet.getMaxRows() - 1, 1).setNumberFormat('@');
      }
      if (key === 'SESSIONS' && (h === 'expires_at' || h === 'last_activity') && sheet.getMaxRows() > 1) {
        sheet.getRange(2, i + 1, sheet.getMaxRows() - 1, 1).setNumberFormat('0');
      }
    });
  });
}

function getColumnIndex(sheet, column) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(str);
  return headers.indexOf(column);
}

function findRowByValue(sheet, column, value) {
  const col = getColumnIndex(sheet, column);
  const last = sheet.getLastRow();
  if (col === -1 || last < 2) return -1;
  const values = sheet.getRange(2, col + 1, last - 1, 1).getValues();
  for (let i = 0; i < values.length; i++) {
    if (same(values[i][0], value)) return i + 2;
  }
  return -1;
}

function getRowsAsObjects(sheet, filterFn) {
  const last = sheet.getLastRow();
  if (last < 2) return [];
  const data = sheet.getRange(1, 1, last, sheet.getLastColumn()).getValues();
  const headers = data[0].map(str);
  const rows = [];
  for (let i = 1; i < data.length; i++) {
    if (data[i].every(function (c) { return c === ''; })) continue;
    const obj = {};
    headers.forEach(function (h, j) { obj[h] = data[i][j]; });
    if (!filterFn || filterFn(obj)) rows.push(obj);
  }
  return rows;
}

function updateRowById(sheet, idColumn, idValue, updates) {
  return withLock(function () {
    const rowNum = findRowByValue(sheet, idColumn, idValue);
    if (rowNum === -1) return false;
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(str);
    const writes = {};
    headers.forEach(function (h, i) {
      if (h !== idColumn && Object.prototype.hasOwnProperty.call(updates, h)) writes[i] = updates[h];
    });
    const vi = headers.indexOf('version');
    if (vi !== -1) writes[vi] = toNum(sheet.getRange(rowNum, vi + 1).getValue(), 0) + 1;
    const ui = headers.indexOf('updated_at');
    if (ui !== -1) writes[ui] = new Date();
    Object.keys(writes).forEach(function (i) { sheet.getRange(rowNum, Number(i) + 1).setValue(writes[i]); });
    return true;
  });
}

function deleteRowById(sheet, idColumn, idValue) {
  return withLock(function () {
    const rowNum = findRowByValue(sheet, idColumn, idValue);
    if (rowNum === -1) return false;
    sheet.deleteRow(rowNum);
    return true;
  });
}

function insertRow(sheet, data) {
  return withLock(function () {
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(str);
    const values = headers.map(function (h) {
      return data[h] === undefined || data[h] === null ? '' : data[h];
    });
    sheet.appendRow(values);
    return true;
  });
}

function logActivity(adminId, action, orderId, description) {
  try {
    insertRow(getSheet(getConfig().SHEETS.ACTIVITY_LOGS), {
      log_id: generateId('LOG'), admin_id: adminId || 'SYSTEM', action: action,
      order_id: orderId || '', description: description || '', timestamp: new Date(), ip_address: ''
    });
  } catch (e) { Logger.log('logActivity gagal: ' + e); }
}

// ───────────────────────────── 3. AUTH ─────────────────────────────

function hashPassword(password) {
  const raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(password), Utilities.Charset.UTF_8);
  return raw.map(function (b) { return ('0' + ((b < 0 ? b + 256 : b).toString(16))).slice(-2); }).join('');
}

function safeAdmin(a) {
  return { admin_id: a.admin_id, username: a.username, role: a.role, is_active: isTrue(a.is_active),
    created_at: a.created_at, last_login: a.last_login };
}

function createOwnerAccount() {
  const sheet = getSheet(getConfig().SHEETS.ADMINS);
  if (getRowsAsObjects(sheet).length > 0) {
    Logger.log('❌ Sudah ada admin. Lupa password? jalankan resetOwnerPassword().');
    return fail('Admin already exists');
  }
  insertRow(sheet, { admin_id: generateId('ADM'), username: 'owner', password_hash: hashPassword('owner123'),
    role: 'OWNER', is_active: true, created_at: new Date(), last_login: '' });
  Logger.log('✅ Owner dibuat. Username: owner | Password: owner123 -> GANTI SEGERA!');
  return { success: true, username: 'owner', defaultPassword: 'owner123' };
}

// Darurat: kembalikan akun owner ke owner/owner123 dan aktifkan lagi
function resetOwnerPassword() {
  const sheet = getSheet(getConfig().SHEETS.ADMINS);
  const owners = getRowsAsObjects(sheet, function (a) { return a.role === 'OWNER'; });
  if (owners.length === 0) return createOwnerAccount();
  updateRowById(sheet, 'admin_id', owners[0].admin_id, { password_hash: hashPassword('owner123'), is_active: true });
  CacheService.getScriptCache().remove(loginKey(owners[0].username));
  Logger.log('✅ Password ' + owners[0].username + ' direset ke owner123');
}

function loginKey(username) { return 'login_' + Utilities.base64EncodeWebSafe(str(username).toLowerCase()).slice(0, 100); }

function handleLogin(params) {
  const username = str(params.username);
  const password = params.password === undefined || params.password === null ? '' : String(params.password);
  if (!username || !password) return fail('Username dan password harus diisi');

  const cfg = getConfig();
  const cache = CacheService.getScriptCache();
  const key = loginKey(username);
  if (toNum(cache.get(key), 0) >= cfg.MAX_LOGIN_ATTEMPTS) {
    return fail('Terlalu banyak percobaan login. Coba lagi dalam 15 menit.');
  }

  const hash = hashPassword(password);
  const admins = getRowsAsObjects(getSheet(cfg.SHEETS.ADMINS), function (a) {
    return str(a.username).toLowerCase() === username.toLowerCase() && a.password_hash === hash && isTrue(a.is_active);
  });
  if (admins.length === 0) {
    cache.put(key, String(toNum(cache.get(key), 0) + 1), cfg.LOGIN_BLOCK_SECONDS);
    return fail('Username atau password salah');
  }
  cache.remove(key);

  const admin = admins[0];
  const token = Utilities.getUuid();
  insertRow(getSheet(cfg.SHEETS.SESSIONS), {
    session_id: generateId('SES'), admin_id: admin.admin_id, session_token: token, created_at: new Date(),
    last_activity: Date.now(), expires_at: Date.now() + cfg.SESSION_EXPIRY, revoked_at: ''
  });
  updateRowById(getSheet(cfg.SHEETS.ADMINS), 'admin_id', admin.admin_id, { last_login: new Date() });
  logActivity(admin.admin_id, 'LOGIN', '', 'Admin login: ' + admin.username);
  return { success: true, sessionToken: token, admin: safeAdmin(admin) };
}

function handleLogout(params) {
  const token = str(params.sessionToken);
  if (token) updateRowById(getSheet(getConfig().SHEETS.SESSIONS), 'session_token', token, { revoked_at: new Date() });
  return { success: true, message: 'Logout berhasil' };
}

// Mengembalikan admin kalau token valid, selain itu null
function authenticate(token) {
  _authReason = '';
  token = str(token);
  if (!token) { _authReason = 'tidak ada token'; return null; }
  const cfg = getConfig();
  const sheet = getSheet(cfg.SHEETS.SESSIONS);
  const sessions = getRowsAsObjects(sheet, function (s) { return str(s.session_token) === token; });
  if (sessions.length === 0) { _authReason = 'token tidak ditemukan di sheet SESSIONS'; return null; }
  const s = sessions[0];
  if (str(s.revoked_at)) { _authReason = 'sesi sudah di-logout'; return null; }
  const exp = toMs(s.expires_at);
  if (isNaN(exp) || exp <= Date.now()) {
    _authReason = 'sesi kedaluwarsa (expires_at=' + String(s.expires_at) + ', sekarang=' + new Date().toISOString() + ')';
    return null;
  }
  const admins = getRowsAsObjects(getSheet(cfg.SHEETS.ADMINS), function (a) { return same(a.admin_id, s.admin_id); });
  if (admins.length === 0 || !isTrue(admins[0].is_active)) { _authReason = 'akun admin tidak ditemukan / nonaktif'; return null; }
  const last = toMs(s.last_activity);
  if (isNaN(last) || Date.now() - last > cfg.ACTIVITY_TOUCH_MS) {
    try { updateRowById(sheet, 'session_token', token, { last_activity: Date.now() }); } catch (e) { /* jangan gagalkan request */ }
  }
  return admins[0];
}

function verifySessionToken(token) { return !!authenticate(token); }
function getAdminFromToken(token) { return authenticate(token); }

function handleVerifySession(params) {
  return { success: true, message: 'Session valid', admin: safeAdmin(params._admin) };
}

function handleChangePassword(params) {
  const admin = params._admin;
  const oldPassword = String(params.oldPassword || '');
  const newPassword = String(params.newPassword || '');
  if (admin.password_hash !== hashPassword(oldPassword)) return fail('Password lama salah');
  if (newPassword.length < getConfig().MIN_PASSWORD_LENGTH) return fail('Password baru minimal ' + getConfig().MIN_PASSWORD_LENGTH + ' karakter');
  updateRowById(getSheet(getConfig().SHEETS.ADMINS), 'admin_id', admin.admin_id, { password_hash: hashPassword(newPassword) });
  logActivity(admin.admin_id, 'CHANGE_PASSWORD', '', 'Ganti password');
  return { success: true, message: 'Password berhasil diganti' };
}

// Jalankan manual / pasang trigger harian untuk membersihkan sesi lama
function cleanupSessions() {
  const sheet = getSheet(getConfig().SHEETS.SESSIONS);
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  getRowsAsObjects(sheet, function (s) { return toMs(s.expires_at) < cutoff; })
    .forEach(function (s) { deleteRowById(sheet, 'session_id', s.session_id); });
}

// ───────────────────────────── 4. ORDERS ─────────────────────────────

const PUBLIC_ORDER_FIELDS = ['order_id', 'user_id', 'customer_name', 'service', 'notes', 'payment_status',
  'order_status', 'claim_status', 'created_at', 'updated_at'];
const EDITABLE_ORDER_FIELDS = ['customer_name', 'user_id', 'whatsapp', 'service', 'notes', 'payment_status',
  'order_status', 'assigned_admin'];

function byDateDesc(field) {
  return function (a, b) { return new Date(b[field]).getTime() - new Date(a[field]).getTime(); };
}

function generateOrderId() {
  const sheet = getSheet(getConfig().SHEETS.ORDERS);
  const col = getColumnIndex(sheet, 'order_id');
  const last = sheet.getLastRow();
  let max = 0;
  if (last > 1) {
    sheet.getRange(2, col + 1, last - 1, 1).getValues().forEach(function (r) {
      const m = /(\d+)$/.exec(str(r[0]));
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
  }
  return 'ORD-' + String(max + 1).padStart(5, '0');
}

function handleGetOrders(params) {
  const status = str(params.status);
  const payment = str(params.paymentStatus);
  const q = str(params.search).toLowerCase();
  let orders = getRowsAsObjects(getSheet(getConfig().SHEETS.ORDERS), function (o) {
    if (status) {
      const ok = status === 'SELESAI' ? (o.order_status === 'SELESAI' || o.order_status === 'SIAP DI-CLAIM') : o.order_status === status;
      if (!ok) return false;
    }
    if (payment && o.payment_status !== payment) return false;
    if (q && [o.order_id, o.user_id, o.customer_name, o.service].join(' ').toLowerCase().indexOf(q) === -1) return false;
    return true;
  });
  orders.sort(byDateDesc('created_at'));
  const total = orders.length;
  const offset = Math.max(0, toNum(params.offset, 0));
  const limit = toNum(params.limit, 0);
  orders = orders.slice(offset, limit > 0 ? offset + limit : undefined);
  return { success: true, orders: orders, total: total };
}

function handleGetOrderById(params) {
  const orderId = str(params.orderId);
  if (!orderId) return fail('Order ID diperlukan');
  const orders = getRowsAsObjects(getSheet(getConfig().SHEETS.ORDERS), function (o) { return same(o.order_id, orderId); });
  if (orders.length === 0) return fail('Pesanan tidak ditemukan');
  return { success: true, order: params._admin ? orders[0] : pick(orders[0], PUBLIC_ORDER_FIELDS) };
}

function handleGetOrdersByUserId(params) {
  const userId = str(params.userId);
  if (!userId) return fail('USER ID diperlukan');
  const orders = getRowsAsObjects(getSheet(getConfig().SHEETS.ORDERS), function (o) { return same(o.user_id, userId); });
  orders.sort(byDateDesc('created_at'));
  return { success: true, orders: orders.map(function (o) { return pick(o, PUBLIC_ORDER_FIELDS); }) };
}

function handleCreateOrder(params) {
  const name = str(params.customer_name), whatsapp = str(params.whatsapp), service = str(params.service);
  if (!name || !whatsapp || !service) return fail('Nama, WhatsApp, dan layanan wajib diisi');
  const payment = str(params.payment_status) || 'UNPAID';
  const status = str(params.order_status) || 'MENUNGGU';
  if (PAYMENT_STATUSES.indexOf(payment) === -1) return fail('Status pembayaran tidak valid');
  if (ORDER_STATUSES.indexOf(status) === -1) return fail('Status pesanan tidak valid');
  const admin = params._admin;

  return withLock(function () {
    const orderData = {
      order_id: generateOrderId(),
      user_id: str(params.user_id) || String(Math.floor(10000 + Math.random() * 90000)),
      customer_name: name, whatsapp: whatsapp, service: service, notes: str(params.notes),
      payment_status: payment, order_status: status, assigned_admin: admin.username,
      created_at: new Date(), updated_at: new Date(), version: 0, claim_status: 'PENDING'
    };
    insertRow(getSheet(getConfig().SHEETS.ORDERS), orderData);
    logActivity(admin.admin_id, 'CREATE_ORDER', orderData.order_id, 'Buat pesanan untuk ' + name);
    return { success: true, message: 'Pesanan berhasil dibuat', order: orderData };
  });
}

function handleUpdateOrder(params) {
  const orderId = str(params.orderId);
  if (!orderId) return fail('Order ID diperlukan');
  const updates = {};
  EDITABLE_ORDER_FIELDS.forEach(function (f) { if (params[f] !== undefined) updates[f] = f === 'notes' ? String(params[f]) : str(params[f]); });
  if (updates.payment_status !== undefined && PAYMENT_STATUSES.indexOf(updates.payment_status) === -1) return fail('Status pembayaran tidak valid');
  if (updates.order_status !== undefined && ORDER_STATUSES.indexOf(updates.order_status) === -1) return fail('Status pesanan tidak valid');
  if (Object.keys(updates).length === 0) return fail('Tidak ada data yang diubah');
  if (!updateRowById(getSheet(getConfig().SHEETS.ORDERS), 'order_id', orderId, updates)) return fail('Pesanan tidak ditemukan');
  logActivity(params._admin.admin_id, 'UPDATE_ORDER', orderId, 'Ubah ' + Object.keys(updates).join(', '));
  return { success: true, message: 'Pesanan berhasil diperbarui' };
}

function handleDeleteOrder(params) {
  const orderId = str(params.orderId);
  if (!orderId) return fail('Order ID diperlukan');
  if (params._admin.role !== 'OWNER') return fail('Hanya OWNER yang bisa menghapus pesanan');
  if (!deleteRowById(getSheet(getConfig().SHEETS.ORDERS), 'order_id', orderId)) return fail('Pesanan tidak ditemukan');
  logActivity(params._admin.admin_id, 'DELETE_ORDER', orderId, 'Hapus pesanan ' + orderId);
  return { success: true, message: 'Pesanan berhasil dihapus' };
}

function handleGetStatistics() {
  const orders = getRowsAsObjects(getSheet(getConfig().SHEETS.ORDERS));
  const count = function (fn) { return orders.filter(fn).length; };
  return { success: true, stats: {
    totalOrders: orders.length,
    waitingOrders: count(function (o) { return o.order_status === 'MENUNGGU'; }),
    processingOrders: count(function (o) { return o.order_status === 'DIPROSES'; }),
    revisionOrders: count(function (o) { return o.order_status === 'REVISI'; }),
    completedOrders: count(function (o) { return o.order_status === 'SELESAI' || o.order_status === 'SIAP DI-CLAIM'; }),
    cancelledOrders: count(function (o) { return o.order_status === 'DIBATALKAN'; }),
    totalClaims: count(function (o) { return o.claim_status === 'CLAIMED'; }),
    paidOrders: count(function (o) { return o.payment_status === 'PAID'; }),
    unpaidOrders: count(function (o) { return o.payment_status === 'UNPAID'; })
  } };
}

function handleGetRecentOrders(params) {
  const limit = Math.min(100, Math.max(1, toNum(params.limit, 10)));
  const orders = getRowsAsObjects(getSheet(getConfig().SHEETS.ORDERS));
  orders.sort(byDateDesc('created_at'));
  return { success: true, orders: orders.slice(0, limit) };
}

// ───────────────────────────── 5. FILES ─────────────────────────────

const PUBLIC_FILE_FIELDS = ['file_id', 'file_name', 'mime_type', 'file_size', 'version_number', 'uploaded_at', 'revision_note'];

function findOrder(orderId) {
  const r = getRowsAsObjects(getSheet(getConfig().SHEETS.ORDERS), function (o) { return same(o.order_id, orderId); });
  return r.length ? r[0] : null;
}

function activeFiles(orderId) {
  const files = getRowsAsObjects(getSheet(getConfig().SHEETS.FILES), function (f) {
    return same(f.order_id, orderId) && isTrue(f.is_active);
  });
  files.sort(function (a, b) { return toNum(b.version_number, 0) - toNum(a.version_number, 0); });
  return files;
}

function handleUploadFile(params) {
  const orderId = str(params.orderId), fileName = str(params.fileName);
  let fileData = str(params.fileData);
  if (!orderId || !fileName || !fileData) return fail('Order ID, nama file, dan data file wajib diisi');
  if (!findOrder(orderId)) return fail('Pesanan tidak ditemukan');
  const comma = fileData.indexOf('base64,');
  if (comma !== -1) fileData = fileData.slice(comma + 7);

  const bytes = Utilities.base64Decode(fileData);
  if (bytes.length > getConfig().MAX_FILE_BYTES) return fail('Ukuran file terlalu besar (maks 45 MB)');
  const blob = Utilities.newBlob(bytes, str(params.mimeType) || 'application/octet-stream', fileName);
  const driveFile = getDriveFolder().createFile(blob);

  return withLock(function () {
    const all = getRowsAsObjects(getSheet(getConfig().SHEETS.FILES), function (f) { return same(f.order_id, orderId); });
    const version = all.reduce(function (m, f) { return Math.max(m, toNum(f.version_number, 0)); }, 0) + 1;
    const meta = {
      file_id: generateId('FILE'), order_id: orderId, drive_file_id: driveFile.getId(), file_name: fileName,
      mime_type: str(params.mimeType) || driveFile.getMimeType(), file_size: driveFile.getSize(),
      version_number: version, is_active: true, uploaded_by: params._admin.username, uploaded_at: new Date(),
      revision_note: str(params.revisionNote)
    };
    insertRow(getSheet(getConfig().SHEETS.FILES), meta);
    logActivity(params._admin.admin_id, 'UPLOAD_FILE', orderId, 'Upload ' + fileName + ' (v' + version + ')');
    return { success: true, message: 'File berhasil diupload', file: pick(meta, PUBLIC_FILE_FIELDS) };
  });
}

function handleGetFiles(params) {
  const orderId = str(params.orderId);
  if (!orderId) return fail('Order ID diperlukan');
  if (params._admin) return { success: true, files: activeFiles(orderId) };
  const order = findOrder(orderId);
  if (!order || order.claim_status !== 'CLAIMED') return fail('Pesanan belum di-claim');
  return { success: true, files: activeFiles(orderId).map(function (f) { return pick(f, PUBLIC_FILE_FIELDS); }) };
}

function handleDeleteFile(params) {
  const fileId = str(params.fileId);
  if (!fileId) return fail('File ID diperlukan');
  const sheet = getSheet(getConfig().SHEETS.FILES);
  const files = getRowsAsObjects(sheet, function (f) { return same(f.file_id, fileId); });
  if (files.length === 0) return fail('File tidak ditemukan');
  updateRowById(sheet, 'file_id', fileId, { is_active: false });
  try { DriveApp.getFileById(str(files[0].drive_file_id)).setTrashed(true); } catch (e) { Logger.log('Trash gagal: ' + e); }
  logActivity(params._admin.admin_id, 'DELETE_FILE', files[0].order_id, 'Hapus file ' + files[0].file_name);
  return { success: true, message: 'File berhasil dihapus' };
}

function handleGetDownloadUrl(params) {
  const fileId = str(params.fileId);
  if (!fileId) return fail('File ID diperlukan');
  const files = getRowsAsObjects(getSheet(getConfig().SHEETS.FILES), function (f) { return same(f.file_id, fileId) && isTrue(f.is_active); });
  if (files.length === 0) return fail('File tidak ditemukan');
  const file = files[0];
  if (!params._admin) {
    const order = findOrder(file.order_id);
    if (!order || order.claim_status !== 'CLAIMED') return fail('Pesanan belum di-claim');
  }
  try {
    const id = str(file.drive_file_id);
    DriveApp.getFileById(id).setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    return { success: true, downloadUrl: 'https://drive.google.com/uc?export=download&id=' + id, fileName: file.file_name };
  } catch (e) {
    return fail('File tidak dapat diakses');
  }
}

// ───────────────────────────── 6. CLAIMS ─────────────────────────────

function generateClaimCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, Utilities.getUuid() + Math.random());
  let code = '';
  for (let i = 0; i < 6; i++) code += chars.charAt((bytes[i] + 256) % 256 % chars.length);
  return code;
}

function hashClaimCode(code) { return hashPassword(str(code).toUpperCase()); }

function handleGenerateClaimCode(params) {
  const orderId = str(params.orderId);
  if (!orderId) return fail('Order ID diperlukan');
  const order = findOrder(orderId);
  if (!order) return fail('Pesanan tidak ditemukan');
  if (order.order_status !== 'SELESAI' && order.order_status !== 'SIAP DI-CLAIM') return fail('Pesanan harus berstatus SELESAI dulu');
  if (order.payment_status !== 'PAID') return fail('Pembayaran harus lunas dulu');
  // Pesanan yang sudah di-claim boleh dibuatkan kode baru (alur revisi): akses file dibuka lagi lewat kode baru.
  const wasClaimed = order.claim_status === 'CLAIMED';

  return withLock(function () {
    const claimSheet = getSheet(getConfig().SHEETS.CLAIMS);
    getRowsAsObjects(claimSheet, function (c) { return same(c.order_id, orderId) && c.claim_status === 'PENDING'; })
      .forEach(function (c) { updateRowById(claimSheet, 'claim_id', c.claim_id, { claim_status: 'EXPIRED' }); });

    const code = generateClaimCode();
    const claim = {
      claim_id: generateId('CLAIM'), order_id: orderId, claim_code_hash: hashClaimCode(code), claim_status: 'PENDING',
      expires_at: new Date(Date.now() + getConfig().CLAIM_CODE_EXPIRY), claimed_at: '', attempt_count: 0, created_at: new Date()
    };
    insertRow(claimSheet, claim);
    updateRowById(getSheet(getConfig().SHEETS.ORDERS), 'order_id', orderId, { order_status: 'SIAP DI-CLAIM', claim_status: 'PENDING' });
    logActivity(params._admin.admin_id, 'GENERATE_CLAIM', orderId, (wasClaimed ? 'Kode claim baru (revisi) ' : 'Buat kode claim ') + orderId);
    const res = { success: true, message: 'Kode claim berhasil dibuat', claimCode: code, expiresAt: claim.expires_at, revision: wasClaimed };
    if (activeFiles(orderId).length === 0) res.warning = 'Belum ada file yang diupload untuk pesanan ini';
    return res;
  });
}

function handleValidateClaim(params) {
  const orderId = str(params.orderId);
  const code = str(params.claimCode).toUpperCase();
  if (!orderId || !code) return fail('Order ID dan kode claim wajib diisi');

  return withLock(function () {
    const cfg = getConfig();
    const claimSheet = getSheet(cfg.SHEETS.CLAIMS);
    const claims = getRowsAsObjects(claimSheet, function (c) { return same(c.order_id, orderId) && c.claim_status === 'PENDING'; });
    if (claims.length === 0) return fail('Tidak ada kode claim aktif. Hubungi admin.');
    const claim = claims[claims.length - 1];

    if (Date.now() > toMs(claim.expires_at)) {
      updateRowById(claimSheet, 'claim_id', claim.claim_id, { claim_status: 'EXPIRED' });
      return fail('Kode claim sudah kedaluwarsa. Minta kode baru ke admin.');
    }

    // Update attempt count tapi tidak ada batasan
    const attempts = toNum(claim.attempt_count, 0);
    updateRowById(claimSheet, 'claim_id', claim.claim_id, { attempt_count: attempts + 1 });
    
    if (hashClaimCode(code) !== claim.claim_code_hash) {
      return fail('Kode claim tidak valid. Coba lagi atau hubungi admin.');
    }
    
    updateRowById(claimSheet, 'claim_id', claim.claim_id, { claim_status: 'CLAIMED', claimed_at: new Date() });
    updateRowById(getSheet(cfg.SHEETS.ORDERS), 'order_id', orderId, { claim_status: 'CLAIMED' });
    logActivity('SYSTEM', 'CLAIM_SUCCESS', orderId, 'Pelanggan berhasil claim ' + orderId);
    return { success: true, message: 'Claim berhasil', files: activeFiles(orderId).map(function (f) { return pick(f, PUBLIC_FILE_FIELDS); }) };
  });
}

function handleGetClaimStatus(params) {
  const orderId = str(params.orderId);
  if (!orderId) return fail('Order ID diperlukan');
  const claims = getRowsAsObjects(getSheet(getConfig().SHEETS.CLAIMS), function (c) { return same(c.order_id, orderId); });
  if (claims.length === 0) return { success: true, claimStatus: 'NO_CLAIM', message: 'Belum ada kode claim' };
  claims.sort(byDateDesc('created_at'));
  const c = claims[0];
  return { success: true, claimStatus: c.claim_status, expiresAt: c.expires_at, claimedAt: c.claimed_at, attemptCount: toNum(c.attempt_count, 0) };
}

// ───────────────────────────── 7. ADMIN & SETTINGS ─────────────────────────────

function requireOwner(params) { return params._admin.role === 'OWNER' ? null : fail('Hanya OWNER yang boleh melakukan ini'); }

function activeOwnerCount() {
  return getRowsAsObjects(getSheet(getConfig().SHEETS.ADMINS), function (a) { return a.role === 'OWNER' && isTrue(a.is_active); }).length;
}

function handleGetAdmins(params) {
  const denied = requireOwner(params); if (denied) return denied;
  return { success: true, admins: getRowsAsObjects(getSheet(getConfig().SHEETS.ADMINS)).map(safeAdmin) };
}

function handleCreateAdmin(params) {
  const denied = requireOwner(params); if (denied) return denied;
  const username = str(params.username), password = String(params.password || ''), role = str(params.role);
  if (!username || !password || !role) return fail('Username, password, dan role wajib diisi');
  if (ROLES.indexOf(role) === -1) return fail('Role tidak valid');
  if (password.length < getConfig().MIN_PASSWORD_LENGTH) return fail('Password minimal ' + getConfig().MIN_PASSWORD_LENGTH + ' karakter');
  const sheet = getSheet(getConfig().SHEETS.ADMINS);
  return withLock(function () {
    if (getRowsAsObjects(sheet, function (a) { return str(a.username).toLowerCase() === username.toLowerCase(); }).length) return fail('Username sudah dipakai');
    const a = { admin_id: generateId('ADM'), username: username, password_hash: hashPassword(password), role: role,
      is_active: true, created_at: new Date(), last_login: '' };
    insertRow(sheet, a);
    logActivity(params._admin.admin_id, 'CREATE_ADMIN', '', 'Buat admin ' + username);
    return { success: true, message: 'Admin berhasil dibuat', admin: safeAdmin(a) };
  });
}

function handleUpdateAdmin(params) {
  const denied = requireOwner(params); if (denied) return denied;
  const adminId = str(params.adminId);
  if (!adminId) return fail('Admin ID diperlukan');
  const sheet = getSheet(getConfig().SHEETS.ADMINS);
  const target = getRowsAsObjects(sheet, function (a) { return same(a.admin_id, adminId); })[0];
  if (!target) return fail('Admin tidak ditemukan');

  const updates = {};
  if (params.username !== undefined) {
    const u = str(params.username);
    if (!u) return fail('Username tidak boleh kosong');
    if (getRowsAsObjects(sheet, function (a) { return !same(a.admin_id, adminId) && str(a.username).toLowerCase() === u.toLowerCase(); }).length) return fail('Username sudah dipakai');
    updates.username = u;
  }
  if (params.role !== undefined) {
    if (ROLES.indexOf(str(params.role)) === -1) return fail('Role tidak valid');
    updates.role = str(params.role);
  }
  if (params.is_active !== undefined) updates.is_active = isTrue(params.is_active);
  if (params.newPassword) {
    if (String(params.newPassword).length < getConfig().MIN_PASSWORD_LENGTH) return fail('Password minimal ' + getConfig().MIN_PASSWORD_LENGTH + ' karakter');
    updates.password_hash = hashPassword(params.newPassword);
  }
  if (Object.keys(updates).length === 0) return fail('Tidak ada data yang diubah');

  const losesOwner = target.role === 'OWNER' && isTrue(target.is_active) &&
    ((updates.role && updates.role !== 'OWNER') || updates.is_active === false);
  if (losesOwner && activeOwnerCount() <= 1) return fail('Harus ada minimal satu OWNER aktif');

  updateRowById(sheet, 'admin_id', adminId, updates);
  if (updates.is_active === false) revokeSessions(adminId);
  logActivity(params._admin.admin_id, 'UPDATE_ADMIN', '', 'Ubah admin ' + target.username);
  return { success: true, message: 'Admin berhasil diperbarui' };
}

function revokeSessions(adminId) {
  const sheet = getSheet(getConfig().SHEETS.SESSIONS);
  getRowsAsObjects(sheet, function (s) { return same(s.admin_id, adminId) && !str(s.revoked_at); })
    .forEach(function (s) { updateRowById(sheet, 'session_id', s.session_id, { revoked_at: new Date() }); });
}

function handleDeleteAdmin(params) {
  const denied = requireOwner(params); if (denied) return denied;
  const adminId = str(params.adminId);
  if (!adminId) return fail('Admin ID diperlukan');
  if (same(params._admin.admin_id, adminId)) return fail('Tidak bisa menonaktifkan akun sendiri');
  const sheet = getSheet(getConfig().SHEETS.ADMINS);
  const target = getRowsAsObjects(sheet, function (a) { return same(a.admin_id, adminId); })[0];
  if (!target) return fail('Admin tidak ditemukan');
  if (target.role === 'OWNER' && isTrue(target.is_active) && activeOwnerCount() <= 1) return fail('Harus ada minimal satu OWNER aktif');
  updateRowById(sheet, 'admin_id', adminId, { is_active: false });
  revokeSessions(adminId);
  logActivity(params._admin.admin_id, 'DELETE_ADMIN', '', 'Nonaktifkan admin ' + target.username);
  return { success: true, message: 'Admin berhasil dinonaktifkan' };
}

function handleGetActivityLogs(params) {
  const names = {};
  getRowsAsObjects(getSheet(getConfig().SHEETS.ADMINS)).forEach(function (a) { names[str(a.admin_id)] = a.username; });
  const adminId = str(params.adminId);
  let logs = getRowsAsObjects(getSheet(getConfig().SHEETS.ACTIVITY_LOGS), function (l) { return !adminId || same(l.admin_id, adminId); });
  logs.sort(byDateDesc('timestamp'));
  const total = logs.length;
  const offset = Math.max(0, toNum(params.offset, 0)), limit = toNum(params.limit, 0);
  logs = logs.slice(offset, limit > 0 ? offset + limit : undefined)
    .map(function (l) { return Object.assign({}, l, { admin_username: names[str(l.admin_id)] || str(l.admin_id) }); });
  return { success: true, logs: logs, total: total };
}

function handleGetSettings() {
  const out = {};
  getRowsAsObjects(getSheet(getConfig().SHEETS.SETTINGS)).forEach(function (s) { 
    let value = s.setting_value;
    
    // Jika file ada di Drive, convert ke URL download
    if (typeof value === 'string' && value.startsWith('drive:')) {
      const fileId = value.slice(6);
      try {
        const file = DriveApp.getFileById(fileId);
        value = 'https://drive.google.com/uc?export=download&id=' + fileId;
      } catch (e) {
        Logger.log('File tidak ditemukan: ' + fileId);
        value = ''; // File hilang dari Drive
      }
    }
    
    out[s.setting_key] = value;
  });
  return { success: true, settings: out };
}

function handleUpdateSettings(params) {
  const denied = requireOwner(params); if (denied) return denied;
  const settings = params.settings;
  if (!settings || typeof settings !== 'object') return fail('Data pengaturan diperlukan');
  const sheet = getSheet(getConfig().SHEETS.SETTINGS);
  
  withLock(function () {
    Object.keys(settings).forEach(function (key) {
      let value = settings[key];
      
      // Untuk file besar (music, background, logo), simpan ke Drive dan simpan ID nya
      if (key === 'background_music_url' || key === 'custom_background' || key === 'custom_logo') {
        if (value && value.length > 50000 && value.startsWith('data:')) {
          // Upload ke Drive
          try {
            const fileId = uploadSettingFile(key, value, params._admin.username);
            value = 'drive:' + fileId; // Simpan reference ke Drive
          } catch (e) {
            Logger.log('Upload to Drive gagal: ' + e);
            // Fallback: tetap simpan sebagai base64 jika gagal
          }
        }
      }
      
      const row = { setting_key: key, setting_value: value, updated_at: new Date(), updated_by: params._admin.username };
      if (!updateRowById(sheet, 'setting_key', key, row)) insertRow(sheet, row);
    });
  });
  logActivity(params._admin.admin_id, 'UPDATE_SETTINGS', '', 'Ubah pengaturan website');
  return { success: true, message: 'Pengaturan berhasil disimpan' };
}

// Upload file setting (music, background, logo) ke Drive
function uploadSettingFile(type, dataUrl, username) {
  const comma = dataUrl.indexOf('base64,');
  if (comma === -1) return '';
  
  const base64Data = dataUrl.slice(comma + 7);
  const mimeType = dataUrl.slice(5, comma - 1);
  
  const bytes = Utilities.base64Decode(base64Data);
  const fileName = type + '_' + new Date().getTime() + getFileExtension(mimeType);
  const blob = Utilities.newBlob(bytes, mimeType, fileName);
  
  const folder = getDriveFolder();
  const file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  
  return file.getId();
}

function getFileExtension(mimeType) {
  const map = {
    'image/png': '.png',
    'image/jpeg': '.jpg',
    'image/jpg': '.jpg',
    'image/gif': '.gif',
    'image/webp': '.webp',
    'audio/mpeg': '.mp3',
    'audio/mp3': '.mp3',
    'audio/wav': '.wav',
    'audio/ogg': '.ogg'
  };
  return map[mimeType] || '';
}

function handleGetSettings() {
  const out = {};
  getRowsAsObjects(getSheet(getConfig().SHEETS.SETTINGS)).forEach(function (s) { 
    let value = s.setting_value;
    
    // Jika file ada di Drive, convert ke URL download
    if (typeof value === 'string' && value.startsWith('drive:')) {
      const fileId = value.slice(6);
      try {
        const file = DriveApp.getFileById(fileId);
        value = 'https://drive.google.com/uc?export=download&id=' + fileId;
      } catch (e) {
        Logger.log('File tidak ditemukan: ' + fileId);
        value = ''; // File hilang dari Drive
      }
    }
    
    out[s.setting_key] = value;
  });
  return { success: true, settings: out };
}

// ───────────────────────────── 8. ROUTER (doGet / doPost) ─────────────────────────────

// Route publik (untuk pelanggan). getOrderById/getFiles/getDownloadUrl memberi data lebih lengkap bila ada sesi admin valid.
const PUBLIC_ROUTES = ['login', 'logout', 'getOrdersByUserId', 'getOrderById', 'getFiles', 'getDownloadUrl',
  'validateClaim', 'getClaimStatus', 'getSettings'];

const ROUTES = {
  'login': handleLogin, 'logout': handleLogout, 'verify-session': handleVerifySession, 'changePassword': handleChangePassword,
  'getOrders': handleGetOrders, 'getOrderById': handleGetOrderById, 'getOrdersByUserId': handleGetOrdersByUserId,
  'createOrder': handleCreateOrder, 'updateOrder': handleUpdateOrder, 'deleteOrder': handleDeleteOrder,
  'uploadFile': handleUploadFile, 'getFiles': handleGetFiles, 'deleteFile': handleDeleteFile, 'getDownloadUrl': handleGetDownloadUrl,
  'generateClaimCode': handleGenerateClaimCode, 'validateClaim': handleValidateClaim, 'getClaimStatus': handleGetClaimStatus,
  'getAdmins': handleGetAdmins, 'createAdmin': handleCreateAdmin, 'updateAdmin': handleUpdateAdmin, 'deleteAdmin': handleDeleteAdmin,
  'getStatistics': handleGetStatistics, 'getRecentOrders': handleGetRecentOrders, 'getActivityLogs': handleGetActivityLogs,
  'getSettings': handleGetSettings, 'updateSettings': handleUpdateSettings
};

function routeRequest(params) {
  try {
    delete params._admin;
    const action = str(params.action);
    const handler = ROUTES[action];
    if (!handler) return fail('Action tidak dikenal: ' + action);

    if (PUBLIC_ROUTES.indexOf(action) === -1) {
      const admin = authenticate(params.sessionToken);
      if (!admin) return fail('Unauthorized', { statusCode: 401, reason: _authReason });
      params._admin = admin;
    } else if (params.sessionToken) {
      params._admin = authenticate(params.sessionToken) || undefined;
    }
    return handler(params);
  } catch (error) {
    Logger.log('Error [' + params.action + ']: ' + (error && error.stack || error));
    return fail('Server error: ' + (error && error.message || error));
  }
}

function respond(obj, callback) {
  const out = ContentService.createTextOutput();
  if (callback) {
    // Validasi nama callback supaya tidak bisa disisipi kode (XSS)
    if (!/^[A-Za-z_$][A-Za-z0-9_$.]{0,100}$/.test(callback)) {
      return out.setContent(JSON.stringify(fail('Callback tidak valid'))).setMimeType(ContentService.MimeType.JSON);
    }
    return out.setContent(callback + '(' + JSON.stringify(obj) + ');').setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return out.setContent(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function parseParam(v) {
  const s = String(v);
  if (/^\s*[\[{]/.test(s)) { try { return JSON.parse(s); } catch (e) { /* tetap string */ } }
  return s; // jangan JSON.parse angka: password "123456" / USER ID "00123" harus tetap string
}

// GET: JSONP (callback + action). Tanpa action -> cek status.
function doGet(e) {
  const p = (e && e.parameter) || {};
  if (!p.action) {
    return respond({ status: 'ok', message: 'MIKOWEEKS API is running', version: '2.0.0' }, p.callback);
  }
  if (p.action === 'uploadFile') return respond(fail('Upload file harus lewat POST'), p.callback);
  const params = {};
  Object.keys(p).forEach(function (k) { if (k !== 'callback') params[k] = parseParam(p[k]); });
  return respond(routeRequest(params), p.callback);
}

// POST: body JSON dikirim sebagai text/plain (menghindari preflight CORS)
function doPost(e) {
  try {
    const body = e && e.postData && e.postData.contents;
    if (!body) return respond(fail('Body kosong'));
    return respond(routeRequest(JSON.parse(body)));
  } catch (error) {
    Logger.log('doPost error: ' + error);
    return respond(fail('Request tidak valid: ' + error.message));
  }
}
