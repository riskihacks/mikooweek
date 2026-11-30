/**
 * Database initialization and utilities
 */

/**
 * Setup database - Run this once to create all sheets
 */
function setupDatabase() {
  const ss = getSpreadsheet();
  const config = getConfig();
  
  // Create ORDERS sheet
  createSheetIfNotExists(ss, config.SHEETS.ORDERS, [
    'order_id', 'user_id', 'customer_name', 'whatsapp', 'service',
    'notes', 'payment_status', 'order_status', 'assigned_admin',
    'created_at', 'updated_at', 'version', 'claim_status'
  ]);
  
  // Create FILES sheet
  createSheetIfNotExists(ss, config.SHEETS.FILES, [
    'file_id', 'order_id', 'drive_file_id', 'file_name', 'mime_type',
    'file_size', 'version_number', 'is_active', 'uploaded_by',
    'uploaded_at', 'revision_note'
  ]);
  
  // Create CLAIMS sheet
  createSheetIfNotExists(ss, config.SHEETS.CLAIMS, [
    'claim_id', 'order_id', 'claim_code_hash', 'claim_status',
    'expires_at', 'claimed_at', 'attempt_count', 'created_at'
  ]);
  
  // Create ADMINS sheet
  createSheetIfNotExists(ss, config.SHEETS.ADMINS, [
    'admin_id', 'username', 'password_hash', 'role',
    'is_active', 'created_at', 'last_login'
  ]);
  
  // Create SESSIONS sheet
  createSheetIfNotExists(ss, config.SHEETS.SESSIONS, [
    'session_id', 'admin_id', 'session_token', 'created_at',
    'last_activity', 'expires_at', 'revoked_at'
  ]);
  
  // Create ACTIVITY_LOGS sheet
  createSheetIfNotExists(ss, config.SHEETS.ACTIVITY_LOGS, [
    'log_id', 'admin_id', 'action', 'order_id',
    'description', 'timestamp', 'ip_address'
  ]);
  
  // Create SETTINGS sheet
  createSheetIfNotExists(ss, config.SHEETS.SETTINGS, [
    'setting_key', 'setting_value', 'updated_at', 'updated_by'
  ]);
  
  Logger.log('Database setup completed!');
  return { success: true, message: 'Database setup completed!' };
}

/**
 * Create sheet if it doesn't exist
 */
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

/**
 * Generate unique ID
 */
function generateId(prefix) {
  const timestamp = new Date().getTime();
  const random = Math.floor(Math.random() * 1000);
  return prefix + '-' + timestamp + '-' + random;
}

/**
 * Generate Order ID
 */
function generateOrderId() {
  const sheet = getSheet(getConfig().SHEETS.ORDERS);
  const lastRow = sheet.getLastRow();
  const orderNumber = lastRow; // Simple increment
  return 'ORD-' + String(orderNumber).padStart(5, '0');
}

/**
 * Find row by column value
 */
function findRowByValue(sheet, column, value) {
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const colIndex = headers.indexOf(column);
  
  if (colIndex === -1) {
    return -1;
  }
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][colIndex] === value) {
      return i + 1; // Return 1-indexed row number
    }
  }
  
  return -1;
}

/**
 * Get all rows as objects
 */
function getRowsAsObjects(sheet, filterFn) {
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  const headers = data[0];
  const rows = [];
  
  for (let i = 1; i < data.length; i++) {
    const obj = {};
    headers.forEach((header, index) => {
      obj[header] = data[i][index];
    });
    
    if (!filterFn || filterFn(obj)) {
      rows.push(obj);
    }
  }
  
  return rows;
}

/**
 * Update row by ID
 */
function updateRowById(sheet, idColumn, idValue, updates) {
  const lock = LockService.getScriptLock();
  
  try {
    lock.waitLock(30000); // Wait up to 30 seconds
    
    const rowNum = findRowByValue(sheet, idColumn, idValue);
    if (rowNum === -1) {
      return false;
    }
    
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    
    Object.keys(updates).forEach(key => {
      const colIndex = headers.indexOf(key);
      if (colIndex !== -1) {
        sheet.getRange(rowNum, colIndex + 1).setValue(updates[key]);
      }
    });
    
    // Update version for optimistic concurrency
    const versionColIndex = headers.indexOf('version');
    if (versionColIndex !== -1) {
      const currentVersion = sheet.getRange(rowNum, versionColIndex + 1).getValue() || 0;
      sheet.getRange(rowNum, versionColIndex + 1).setValue(currentVersion + 1);
    }
    
    // Update timestamp
    const updatedAtIndex = headers.indexOf('updated_at');
    if (updatedAtIndex !== -1) {
      sheet.getRange(rowNum, updatedAtIndex + 1).setValue(new Date());
    }
    
    return true;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Delete row by ID
 */
function deleteRowById(sheet, idColumn, idValue) {
  const lock = LockService.getScriptLock();
  
  try {
    lock.waitLock(30000);
    
    const rowNum = findRowByValue(sheet, idColumn, idValue);
    if (rowNum === -1) {
      return false;
    }
    
    sheet.deleteRow(rowNum);
    return true;
  } finally {
    lock.releaseLock();
  }
}

/**
 * Insert new row
 */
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
