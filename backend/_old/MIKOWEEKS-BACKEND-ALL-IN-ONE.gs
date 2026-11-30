/**
 * ═══════════════════════════════════════════════════════════════════
 * MIKOWEEKS BACKEND - ALL IN ONE
 * ═══════════════════════════════════════════════════════════════════
 * 
 * Copy seluruh kode di file ini ke Google Apps Script
 * 
 * CARA PAKAI:
 * 1. Buka https://script.google.com
 * 2. New Project → Rename: "MIKOWEEKS Backend"
 * 3. Hapus kode default
 * 4. Copy-paste SEMUA kode ini (dari baris pertama sampai akhir)
 * 5. Save (Ctrl+S)
 * 6. Run function: setupDatabase() → Authorize → Allow
 * 7. Run function: createOwnerAccount()
 * 8. Deploy → New deployment → Web app → Anyone → Deploy
 * 9. Copy Web App URL ke frontend .env file
 * 
 * ═══════════════════════════════════════════════════════════════════
 */


// ═══════════════════════════════════════════════════════════════════
// 1. CONFIGURATION
// ═══════════════════════════════════════════════════════════════════

function getConfig() {
  return {
    // ✅ ID SUDAH DIISI (dari link yang Anda kirim)
    SPREADSHEET_ID: '1QcwCZThNEFgfnS-tMkQ5NciWYh1RfZZZLybhBxN-cKg',
    DRIVE_FOLDER_ID: '1FzinIpSg96nc2Oc9C0QMZyoyHt_XT40Q',
    
    SHEETS: {
      ORDERS: 'ORDERS',
      FILES: 'FILES',
      CLAIMS: 'CLAIMS',
      ADMINS: 'ADMINS',
      SESSIONS: 'SESSIONS',
      ACTIVITY_LOGS: 'ACTIVITY_LOGS',
      SETTINGS: 'SETTINGS'
    },
    
    SESSION_EXPIRY: 24 * 60 * 60 * 1000,
    CLAIM_CODE_EXPIRY: 7 * 24 * 60 * 60 * 1000,
    MAX_CLAIM_ATTEMPTS: 5,
    MAX_LOGIN_ATTEMPTS: 5,
    RATE_LIMIT_WINDOW: 15 * 60 * 1000
  };
}

function getSpreadsheet() {
  return SpreadsheetApp.openById(getConfig().SPREADSHEET_ID);
}

function getSheet(sheetName) {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) throw new Error('Sheet not found: ' + sheetName);
  return sheet;
}

function getDriveFolder() {
  return DriveApp.getFolderById(getConfig().DRIVE_FOLDER_ID);
}


// ═══════════════════════════════════════════════════════════════════
// 2. DATABASE UTILITIES
// ═══════════════════════════════════════════════════════════════════

function setupDatabase() {
  const ss = getSpreadsheet();
  const config = getConfig();
  
  createSheetIfNotExists(ss, config.SHEETS.ORDERS, [
    'order_id', 'user_id', 'customer_name', 'whatsapp', 'service',
    'notes', 'payment_status', 'order_status', 'assigned_admin',
    'created_at', 'updated_at', 'version', 'claim_status'
  ]);
  
  createSheetIfNotExists(ss, config.SHEETS.FILES, [
    'file_id', 'order_id', 'drive_file_id', 'file_name', 'mime_type',
    'file_size', 'version_number', 'is_active', 'uploaded_by',
    'uploaded_at', 'revision_note'
  ]);
  
  createSheetIfNotExists(ss, config.SHEETS.CLAIMS, [
    'claim_id', 'order_id', 'claim_code_hash', 'claim_status',
    'expires_at', 'claimed_at', 'attempt_count', 'created_at'
  ]);
  
  createSheetIfNotExists(ss, config.SHEETS.ADMINS, [
    'admin_id', 'username', 'password_hash', 'role',
    'is_active', 'created_at', 'last_login'
  ]);
  
  createSheetIfNotExists(ss, config.SHEETS.SESSIONS, [
    'session_id', 'admin_id', 'session_token', 'created_at',
    'last_activity', 'expires_at', 'revoked_at'
  ]);
  
  createSheetIfNotExists(ss, config.SHEETS.ACTIVITY_LOGS, [
    'log_id', 'admin_id', 'action', 'order_id',
    'description', 'timestamp', 'ip_address'
  ]);
  
  createSheetIfNotExists(ss, config.SHEETS.SETTINGS, [
    'setting_key', 'setting_value', 'updated_at', 'updated_by'
  ]);
  
  Logger.log('✅ Database setup complete! Created 7 sheets.');
  return { success: true, message: 'Database setup completed!' };
}

function createSheetIfNotExists(ss, sheetName, headers) {
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
    Logger.log('Created sheet: ' + sheetName);
  }
  return sheet;
}

function generateId(prefix) {
  return prefix + '-' + new Date().getTime() + '-' + Math.floor(Math.random() * 1000);
}

function generateOrderId() {
  const sheet = getSheet(getConfig().SHEETS.ORDERS);
  return 'ORD-' + String(sheet.getLastRow()).padStart(5, '0');
}

function findRowByValue(sheet, column, value) {
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const colIndex = headers.indexOf(column);
  if (colIndex === -1) return -1;
  for (let i = 1; i < data.length; i++) {
    if (data[i][colIndex] === value) return i + 1;
  }
  return -1;
}

function getRowsAsObjects(sheet, filterFn) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  const rows = [];
  for (let i = 1; i < data.length; i++) {
    const obj = {};
    headers.forEach((header, index) => { obj[header] = data[i][index]; });
    if (!filterFn || filterFn(obj)) rows.push(obj);
  }
  return rows;
}

function updateRowById(sheet, idColumn, idValue, updates) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const rowNum = findRowByValue(sheet, idColumn, idValue);
    if (rowNum === -1) return false;
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    Object.keys(updates).forEach(key => {
      const colIndex = headers.indexOf(key);
      if (colIndex !== -1) sheet.getRange(rowNum, colIndex + 1).setValue(updates[key]);
    });
    const versionColIndex = headers.indexOf('version');
    if (versionColIndex !== -1) {
      const currentVersion = sheet.getRange(rowNum, versionColIndex + 1).getValue() || 0;
      sheet.getRange(rowNum, versionColIndex + 1).setValue(currentVersion + 1);
    }
    const updatedAtIndex = headers.indexOf('updated_at');
    if (updatedAtIndex !== -1) sheet.getRange(rowNum, updatedAtIndex + 1).setValue(new Date());
    return true;
  } finally {
    lock.releaseLock();
  }
}

function deleteRowById(sheet, idColumn, idValue) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const rowNum = findRowByValue(sheet, idColumn, idValue);
    if (rowNum === -1) return false;
    sheet.deleteRow(rowNum);
    return true;
  } finally {
    lock.releaseLock();
  }
}

function insertRow(sheet, data) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const values = headers.map(header => data[header] || '');
    sheet.appendRow(values);
    return true;
  } finally {
    lock.releaseLock();
  }
}


// ═══════════════════════════════════════════════════════════════════
// 3. AUTHENTICATION
// ═══════════════════════════════════════════════════════════════════

function createOwnerAccount() {
  const sheet = getSheet(getConfig().SHEETS.ADMINS);
  const admins = getRowsAsObjects(sheet);
  if (admins.length > 0) {
    Logger.log('❌ Admin already exists');
    return { success: false, message: 'Admin already exists' };
  }
  const ownerData = {
    admin_id: generateId('ADM'),
    username: 'owner',
    password_hash: hashPassword('owner123'),
    role: 'OWNER',
    is_active: true,
    created_at: new Date(),
    last_login: ''
  };
  insertRow(sheet, ownerData);
  Logger.log('✅ Owner account created!');
  Logger.log('Username: owner');
  Logger.log('Password: owner123');
  Logger.log('⚠️ CHANGE THIS PASSWORD AFTER FIRST LOGIN!');
  return { success: true, message: 'Owner account created', username: 'owner', defaultPassword: 'owner123' };
}

function hashPassword(password) {
  const rawHash = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, password, Utilities.Charset.UTF_8);
  return rawHash.map(byte => {
    const v = (byte < 0) ? 256 + byte : byte;
    return ('0' + v.toString(16)).slice(-2);
  }).join('');
}

function generateSessionToken() {
  return Utilities.getUuid();
}

function handleLogin(params) {
  const { username, password } = params;
  if (!username || !password) return { success: false, message: 'Username dan password harus diisi' };
  const sheet = getSheet(getConfig().SHEETS.ADMINS);
  const passwordHash = hashPassword(password);
  const admins = getRowsAsObjects(sheet, admin => admin.username === username && admin.password_hash === passwordHash && admin.is_active === true);
  if (admins.length === 0) return { success: false, message: 'Username atau password salah' };
  const admin = admins[0];
  const sessionToken = generateSessionToken();
  const sessionData = {
    session_id: generateId('SES'),
    admin_id: admin.admin_id,
    session_token: sessionToken,
    created_at: new Date(),
    last_activity: new Date(),
    expires_at: new Date(Date.now() + getConfig().SESSION_EXPIRY),
    revoked_at: ''
  };
  const sessionSheet = getSheet(getConfig().SHEETS.SESSIONS);
  insertRow(sessionSheet, sessionData);
  updateRowById(sheet, 'admin_id', admin.admin_id, { last_login: new Date() });
  logActivity(admin.admin_id, 'LOGIN', '', 'Admin logged in');
  return {
    success: true,
    sessionToken: sessionToken,
    admin: { admin_id: admin.admin_id, username: admin.username, role: admin.role }
  };
}

function handleLogout(params) {
  const sessionToken = params.sessionToken;
  if (!sessionToken) return { success: false, message: 'No session token' };
  const sheet = getSheet(getConfig().SHEETS.SESSIONS);
  updateRowById(sheet, 'session_token', sessionToken, { revoked_at: new Date() });
  return { success: true, message: 'Logged out successfully' };
}

function verifySessionToken(sessionToken) {
  if (!sessionToken) return false;
  const sheet = getSheet(getConfig().SHEETS.SESSIONS);
  const sessions = getRowsAsObjects(sheet, session => session.session_token === sessionToken && !session.revoked_at && new Date(session.expires_at) > new Date());
  if (sessions.length === 0) return false;
  updateRowById(sheet, 'session_token', sessionToken, { last_activity: new Date() });
  return true;
}

function handleVerifySession(params) {
  if (verifySessionToken(params.sessionToken)) return { success: true, message: 'Session valid' };
  return { success: false, message: 'Invalid session' };
}

function getAdminFromToken(sessionToken) {
  const sessionSheet = getSheet(getConfig().SHEETS.SESSIONS);
  const sessions = getRowsAsObjects(sessionSheet, session => session.session_token === sessionToken && !session.revoked_at && new Date(session.expires_at) > new Date());
  if (sessions.length === 0) return null;
  const adminSheet = getSheet(getConfig().SHEETS.ADMINS);
  const admins = getRowsAsObjects(adminSheet, admin => admin.admin_id === sessions[0].admin_id);
  return admins.length > 0 ? admins[0] : null;
}

function logActivity(adminId, action, orderId, description) {
  const sheet = getSheet(getConfig().SHEETS.ACTIVITY_LOGS);
  insertRow(sheet, {
    log_id: generateId('LOG'),
    admin_id: adminId,
    action: action,
    order_id: orderId || '',
    description: description,
    timestamp: new Date(),
    ip_address: ''
  });
}


// ═══════════════════════════════════════════════════════════════════
// 4. ORDER MANAGEMENT
// ═══════════════════════════════════════════════════════════════════

function handleGetOrders(params) {
  try {
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const { status, paymentStatus, limit, offset } = params;
    let orders = getRowsAsObjects(sheet, order => {
      let match = true;
      if (status && order.order_status !== status) match = false;
      if (paymentStatus && order.payment_status !== paymentStatus) match = false;
      return match;
    });
    orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const start = offset || 0;
    const end = limit ? start + limit : orders.length;
    orders = orders.slice(start, end);
    return { success: true, orders: orders, total: orders.length };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleGetOrderById(params) {
  try {
    const { orderId } = params;
    if (!orderId) return { success: false, message: 'Order ID required' };
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(sheet, order => order.order_id === orderId);
    if (orders.length === 0) return { success: false, message: 'Order not found' };
    return { success: true, order: orders[0] };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleGetOrdersByUserId(params) {
  try {
    const { userId } = params;
    if (!userId) return { success: false, message: 'User ID required' };
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(sheet, order => order.user_id === userId);
    orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return { success: true, orders: orders };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleCreateOrder(params) {
  try {
    const { customer_name, user_id, whatsapp, service, notes, payment_status, order_status, sessionToken } = params;
    if (!customer_name || !user_id || !whatsapp || !service) return { success: false, message: 'Missing required fields' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const orderId = generateOrderId();
    const orderData = {
      order_id: orderId,
      user_id: user_id,
      customer_name: customer_name,
      whatsapp: whatsapp,
      service: service,
      notes: notes || '',
      payment_status: payment_status || 'UNPAID',
      order_status: order_status || 'MENUNGGU',
      assigned_admin: admin.username,
      created_at: new Date(),
      updated_at: new Date(),
      version: 0,
      claim_status: 'PENDING'
    };
    insertRow(sheet, orderData);
    logActivity(admin.admin_id, 'CREATE_ORDER', orderId, `Created order for ${customer_name}`);
    return { success: true, message: 'Order created successfully', order: orderData };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleUpdateOrder(params) {
  try {
    const { orderId, sessionToken, ...updates } = params;
    if (!orderId) return { success: false, message: 'Order ID required' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    updates.updated_at = new Date();
    const success = updateRowById(sheet, 'order_id', orderId, updates);
    if (!success) return { success: false, message: 'Order not found' };
    logActivity(admin.admin_id, 'UPDATE_ORDER', orderId, `Updated order ${orderId}`);
    return { success: true, message: 'Order updated successfully' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleDeleteOrder(params) {
  try {
    const { orderId, sessionToken } = params;
    if (!orderId) return { success: false, message: 'Order ID required' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    if (admin.role !== 'OWNER') return { success: false, message: 'Only OWNER can delete orders' };
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const success = deleteRowById(sheet, 'order_id', orderId);
    if (!success) return { success: false, message: 'Order not found' };
    logActivity(admin.admin_id, 'DELETE_ORDER', orderId, `Deleted order ${orderId}`);
    return { success: true, message: 'Order deleted successfully' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleGetStatistics(params) {
  try {
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(sheet);
    return {
      success: true,
      stats: {
        totalOrders: orders.length,
        waitingOrders: orders.filter(o => o.order_status === 'MENUNGGU').length,
        processingOrders: orders.filter(o => o.order_status === 'DIPROSES').length,
        completedOrders: orders.filter(o => o.order_status === 'SELESAI').length,
        cancelledOrders: orders.filter(o => o.order_status === 'DIBATALKAN').length,
        totalClaims: orders.filter(o => o.claim_status === 'CLAIMED').length,
        paidOrders: orders.filter(o => o.payment_status === 'PAID').length,
        unpaidOrders: orders.filter(o => o.payment_status === 'UNPAID').length
      }
    };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleGetRecentOrders(params) {
  try {
    const limit = params.limit || 10;
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    let orders = getRowsAsObjects(sheet);
    orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    orders = orders.slice(0, limit);
    return { success: true, orders: orders };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}


// ═══════════════════════════════════════════════════════════════════
// 5. FILE MANAGEMENT
// ═══════════════════════════════════════════════════════════════════

function handleUploadFile(params) {
  try {
    const { orderId, fileName, fileData, mimeType, sessionToken } = params;
    if (!orderId || !fileName || !fileData) return { success: false, message: 'Missing required fields' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    const blob = Utilities.newBlob(Utilities.base64Decode(fileData), mimeType || 'application/octet-stream', fileName);
    const folder = getDriveFolder();
    const driveFile = folder.createFile(blob);
    const fileSheet = getSheet(getConfig().SHEETS.FILES);
    const existingFiles = getRowsAsObjects(fileSheet, file => file.order_id === orderId);
    const versionNumber = existingFiles.length + 1;
    const fileMetadata = {
      file_id: generateId('FILE'),
      order_id: orderId,
      drive_file_id: driveFile.getId(),
      file_name: fileName,
      mime_type: mimeType || driveFile.getMimeType(),
      file_size: driveFile.getSize(),
      version_number: versionNumber,
      is_active: true,
      uploaded_by: admin.username,
      uploaded_at: new Date(),
      revision_note: ''
    };
    insertRow(fileSheet, fileMetadata);
    logActivity(admin.admin_id, 'UPLOAD_FILE', orderId, `Uploaded file: ${fileName}`);
    return { success: true, message: 'File uploaded successfully', file: { file_id: fileMetadata.file_id, file_name: fileName, file_size: fileMetadata.file_size } };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleGetFiles(params) {
  try {
    const { orderId } = params;
    if (!orderId) return { success: false, message: 'Order ID required' };
    const sheet = getSheet(getConfig().SHEETS.FILES);
    const files = getRowsAsObjects(sheet, file => file.order_id === orderId && file.is_active === true);
    files.sort((a, b) => b.version_number - a.version_number);
    return { success: true, files: files };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleDeleteFile(params) {
  try {
    const { fileId, sessionToken } = params;
    if (!fileId) return { success: false, message: 'File ID required' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    const sheet = getSheet(getConfig().SHEETS.FILES);
    const files = getRowsAsObjects(sheet, file => file.file_id === fileId);
    if (files.length === 0) return { success: false, message: 'File not found' };
    const file = files[0];
    updateRowById(sheet, 'file_id', fileId, { is_active: false });
    logActivity(admin.admin_id, 'DELETE_FILE', file.order_id, `Deleted file: ${file.file_name}`);
    return { success: true, message: 'File deleted successfully' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleGetDownloadUrl(params) {
  try {
    const { fileId } = params;
    if (!fileId) return { success: false, message: 'File ID required' };
    const sheet = getSheet(getConfig().SHEETS.FILES);
    const files = getRowsAsObjects(sheet, file => file.file_id === fileId);
    if (files.length === 0) return { success: false, message: 'File not found' };
    const file = files[0];
    const orderSheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(orderSheet, order => order.order_id === file.order_id);
    if (orders.length === 0 || orders[0].claim_status !== 'CLAIMED') return { success: false, message: 'Order not yet claimed' };
    try {
      const driveFile = DriveApp.getFileById(file.drive_file_id);
      const downloadUrl = `https://drive.google.com/uc?export=download&id=${file.drive_file_id}`;
      return { success: true, downloadUrl: downloadUrl, fileName: file.file_name };
    } catch (e) {
      return { success: false, message: 'File not accessible' };
    }
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}


// ═══════════════════════════════════════════════════════════════════
// 6. CLAIM CODE SYSTEM
// ═══════════════════════════════════════════════════════════════════

function generateClaimCode() {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += characters.charAt(Math.floor(Math.random() * characters.length));
  return code;
}

function hashClaimCode(code) {
  return hashPassword(code);
}

function handleGenerateClaimCode(params) {
  try {
    const { orderId, sessionToken } = params;
    if (!orderId) return { success: false, message: 'Order ID required' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    const orderSheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(orderSheet, order => order.order_id === orderId);
    if (orders.length === 0) return { success: false, message: 'Order not found' };
    const order = orders[0];
    if (order.order_status !== 'SELESAI') return { success: false, message: 'Order must be completed first' };
    if (order.payment_status !== 'PAID') return { success: false, message: 'Payment must be completed first' };
    const claimCode = generateClaimCode();
    const claimCodeHash = hashClaimCode(claimCode);
    const claimSheet = getSheet(getConfig().SHEETS.CLAIMS);
    const existingClaims = getRowsAsObjects(claimSheet, claim => claim.order_id === orderId);
    if (existingClaims.length > 0 && existingClaims[0].claim_status === 'CLAIMED') return { success: false, message: 'Order already claimed' };
    existingClaims.forEach(claim => {
      updateRowById(claimSheet, 'claim_id', claim.claim_id, { claim_status: 'EXPIRED' });
    });
    const claimData = {
      claim_id: generateId('CLAIM'),
      order_id: orderId,
      claim_code_hash: claimCodeHash,
      claim_status: 'PENDING',
      expires_at: new Date(Date.now() + getConfig().CLAIM_CODE_EXPIRY),
      claimed_at: '',
      attempt_count: 0,
      created_at: new Date()
    };
    insertRow(claimSheet, claimData);
    updateRowById(orderSheet, 'order_id', orderId, { order_status: 'SIAP DI-CLAIM' });
    logActivity(admin.admin_id, 'GENERATE_CLAIM', orderId, `Generated claim code for order ${orderId}`);
    return { success: true, message: 'Claim code generated successfully', claimCode: claimCode, expiresAt: claimData.expires_at };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleValidateClaim(params) {
  try {
    const { orderId, claimCode } = params;
    if (!orderId || !claimCode) return { success: false, message: 'Order ID and claim code required' };
    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(30000);
      const claimSheet = getSheet(getConfig().SHEETS.CLAIMS);
      const claims = getRowsAsObjects(claimSheet, claim => claim.order_id === orderId && claim.claim_status === 'PENDING');
      if (claims.length === 0) return { success: false, message: 'No valid claim found for this order' };
      const claim = claims[0];
      if (new Date() > new Date(claim.expires_at)) {
        updateRowById(claimSheet, 'claim_id', claim.claim_id, { claim_status: 'EXPIRED' });
        return { success: false, message: 'Claim code has expired' };
      }
      if (claim.attempt_count >= getConfig().MAX_CLAIM_ATTEMPTS) return { success: false, message: 'Maximum attempts exceeded' };
      updateRowById(claimSheet, 'claim_id', claim.claim_id, { attempt_count: claim.attempt_count + 1 });
      const claimCodeHash = hashClaimCode(claimCode.toUpperCase());
      if (claimCodeHash !== claim.claim_code_hash) {
        return { success: false, message: 'Kode claim tidak valid', attemptsLeft: getConfig().MAX_CLAIM_ATTEMPTS - (claim.attempt_count + 1) };
      }
      updateRowById(claimSheet, 'claim_id', claim.claim_id, { claim_status: 'CLAIMED', claimed_at: new Date() });
      const orderSheet = getSheet(getConfig().SHEETS.ORDERS);
      updateRowById(orderSheet, 'order_id', orderId, { claim_status: 'CLAIMED' });
      const fileSheet = getSheet(getConfig().SHEETS.FILES);
      const files = getRowsAsObjects(fileSheet, file => file.order_id === orderId && file.is_active === true);
      return { success: true, message: 'Claim successful', files: files };
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleGetClaimStatus(params) {
  try {
    const { orderId } = params;
    if (!orderId) return { success: false, message: 'Order ID required' };
    const claimSheet = getSheet(getConfig().SHEETS.CLAIMS);
    const claims = getRowsAsObjects(claimSheet, claim => claim.order_id === orderId);
    claims.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    if (claims.length === 0) return { success: true, claimStatus: 'NO_CLAIM', message: 'No claim code generated yet' };
    const latestClaim = claims[0];
    return { success: true, claimStatus: latestClaim.claim_status, expiresAt: latestClaim.expires_at, claimedAt: latestClaim.claimed_at, attemptCount: latestClaim.attempt_count };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}


// ═══════════════════════════════════════════════════════════════════
// 7. ADMIN MANAGEMENT
// ═══════════════════════════════════════════════════════════════════

function handleGetAdmins(params) {
  try {
    const { sessionToken } = params;
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    if (admin.role !== 'OWNER') return { success: false, message: 'Only OWNER can view admins' };
    const sheet = getSheet(getConfig().SHEETS.ADMINS);
    let admins = getRowsAsObjects(sheet);
    admins = admins.map(a => ({ admin_id: a.admin_id, username: a.username, role: a.role, is_active: a.is_active, created_at: a.created_at, last_login: a.last_login }));
    return { success: true, admins: admins };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleCreateAdmin(params) {
  try {
    const { username, password, role, sessionToken } = params;
    if (!username || !password || !role) return { success: false, message: 'Missing required fields' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    if (admin.role !== 'OWNER') return { success: false, message: 'Only OWNER can create admins' };
    if (!['OWNER', 'ADMIN', 'OPERATOR'].includes(role)) return { success: false, message: 'Invalid role' };
    const sheet = getSheet(getConfig().SHEETS.ADMINS);
    const existing = getRowsAsObjects(sheet, a => a.username === username);
    if (existing.length > 0) return { success: false, message: 'Username already exists' };
    const adminData = {
      admin_id: generateId('ADM'),
      username: username,
      password_hash: hashPassword(password),
      role: role,
      is_active: true,
      created_at: new Date(),
      last_login: ''
    };
    insertRow(sheet, adminData);
    logActivity(admin.admin_id, 'CREATE_ADMIN', '', `Created admin: ${username}`);
    return { success: true, message: 'Admin created successfully', admin: { admin_id: adminData.admin_id, username: username, role: role } };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleUpdateAdmin(params) {
  try {
    const { adminId, sessionToken, ...updates } = params;
    if (!adminId) return { success: false, message: 'Admin ID required' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    if (admin.role !== 'OWNER') return { success: false, message: 'Only OWNER can update admins' };
    if (updates.password) delete updates.password;
    if (updates.newPassword) {
      updates.password_hash = hashPassword(updates.newPassword);
      delete updates.newPassword;
    }
    const sheet = getSheet(getConfig().SHEETS.ADMINS);
    const success = updateRowById(sheet, 'admin_id', adminId, updates);
    if (!success) return { success: false, message: 'Admin not found' };
    logActivity(admin.admin_id, 'UPDATE_ADMIN', '', `Updated admin: ${adminId}`);
    return { success: true, message: 'Admin updated successfully' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleDeleteAdmin(params) {
  try {
    const { adminId, sessionToken } = params;
    if (!adminId) return { success: false, message: 'Admin ID required' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    if (admin.role !== 'OWNER') return { success: false, message: 'Only OWNER can delete admins' };
    if (admin.admin_id === adminId) return { success: false, message: 'Cannot delete yourself' };
    const sheet = getSheet(getConfig().SHEETS.ADMINS);
    const success = updateRowById(sheet, 'admin_id', adminId, { is_active: false });
    if (!success) return { success: false, message: 'Admin not found' };
    const sessionSheet = getSheet(getConfig().SHEETS.SESSIONS);
    const sessions = getRowsAsObjects(sessionSheet, s => s.admin_id === adminId);
    sessions.forEach(session => {
      updateRowById(sessionSheet, 'session_id', session.session_id, { revoked_at: new Date() });
    });
    logActivity(admin.admin_id, 'DELETE_ADMIN', '', `Deleted admin: ${adminId}`);
    return { success: true, message: 'Admin deleted successfully' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleGetActivityLogs(params) {
  try {
    const { limit, offset, adminId } = params;
    const sheet = getSheet(getConfig().SHEETS.ACTIVITY_LOGS);
    let logs = getRowsAsObjects(sheet, log => {
      if (adminId && log.admin_id !== adminId) return false;
      return true;
    });
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const start = offset || 0;
    const end = limit ? start + limit : logs.length;
    logs = logs.slice(start, end);
    return { success: true, logs: logs, total: logs.length };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleGetSettings(params) {
  try {
    const sheet = getSheet(getConfig().SHEETS.SETTINGS);
    const settings = getRowsAsObjects(sheet);
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.setting_key] = setting.setting_value;
    });
    return { success: true, settings: settingsObj };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

function handleUpdateSettings(params) {
  try {
    const { settings, sessionToken } = params;
    if (!settings) return { success: false, message: 'Settings required' };
    const admin = getAdminFromToken(sessionToken);
    if (!admin) return { success: false, message: 'Invalid session' };
    if (admin.role !== 'OWNER') return { success: false, message: 'Only OWNER can update settings' };
    const sheet = getSheet(getConfig().SHEETS.SETTINGS);
    Object.keys(settings).forEach(key => {
      const existing = getRowsAsObjects(sheet, s => s.setting_key === key);
      if (existing.length > 0) {
        updateRowById(sheet, 'setting_key', key, {
          setting_value: settings[key],
          updated_at: new Date(),
          updated_by: admin.username
        });
      } else {
        insertRow(sheet, {
          setting_key: key,
          setting_value: settings[key],
          updated_at: new Date(),
          updated_by: admin.username
        });
      }
    });
    logActivity(admin.admin_id, 'UPDATE_SETTINGS', '', 'Updated website settings');
    return { success: true, message: 'Settings updated successfully' };
  } catch (error) {
    return { success: false, message: error.toString() };
  }
}


// ═══════════════════════════════════════════════════════════════════
// 8. WEB APP ENTRY POINT (ROUTER)
// ═══════════════════════════════════════════════════════════════════

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'ok',
    message: 'MIKOWEEKS API is running',
    version: '1.0.0'
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const output = handleRequest(e);
    return ContentService.createTextOutput(JSON.stringify(output)).setMimeType(ContentService.MimeType.JSON);
  } catch (error) {
    Logger.log('Error in doPost: ' + error.toString());
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Internal server error: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function handleRequest(e) {
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action || e.parameter.action;
    const publicRoutes = ['login', 'getOrdersByUserId', 'validateClaim', 'getClaimStatus', 'getDownloadUrl'];
    if (!publicRoutes.includes(action)) {
      const authHeader = e.parameter.Authorization || params.Authorization;
      if (!authHeader || !verifySessionToken(authHeader.replace('Bearer ', ''))) {
        return { success: false, message: 'Unauthorized', statusCode: 401 };
      }
    }
    switch(action) {
      case 'login': return handleLogin(params);
      case 'logout': return handleLogout(params);
      case 'verify-session': return handleVerifySession(params);
      case 'getOrders': return handleGetOrders(params);
      case 'getOrderById': return handleGetOrderById(params);
      case 'getOrdersByUserId': return handleGetOrdersByUserId(params);
      case 'createOrder': return handleCreateOrder(params);
      case 'updateOrder': return handleUpdateOrder(params);
      case 'deleteOrder': return handleDeleteOrder(params);
      case 'uploadFile': return handleUploadFile(params);
      case 'getFiles': return handleGetFiles(params);
      case 'deleteFile': return handleDeleteFile(params);
      case 'getDownloadUrl': return handleGetDownloadUrl(params);
      case 'generateClaimCode': return handleGenerateClaimCode(params);
      case 'validateClaim': return handleValidateClaim(params);
      case 'getClaimStatus': return handleGetClaimStatus(params);
      case 'getAdmins': return handleGetAdmins(params);
      case 'createAdmin': return handleCreateAdmin(params);
      case 'updateAdmin': return handleUpdateAdmin(params);
      case 'deleteAdmin': return handleDeleteAdmin(params);
      case 'getStatistics': return handleGetStatistics(params);
      case 'getRecentOrders': return handleGetRecentOrders(params);
      case 'getActivityLogs': return handleGetActivityLogs(params);
      case 'getSettings': return handleGetSettings(params);
      case 'updateSettings': return handleUpdateSettings(params);
      default:
        return { success: false, message: 'Unknown action: ' + action };
    }
  } catch (error) {
    Logger.log('Error in handleRequest: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}
