/**
 * Configuration
 * IMPORTANT: Update these values after setup
 */

function getConfig() {
  return {
    // Spreadsheet ID - Get from URL after creating spreadsheet
    SPREADSHEET_ID: 'YOUR_SPREADSHEET_ID_HERE',
    
    // Google Drive Folder ID for file uploads
    DRIVE_FOLDER_ID: 'YOUR_DRIVE_FOLDER_ID_HERE',
    
    // Sheet names
    SHEETS: {
      ORDERS: 'ORDERS',
      FILES: 'FILES',
      CLAIMS: 'CLAIMS',
      ADMINS: 'ADMINS',
      SESSIONS: 'SESSIONS',
      ACTIVITY_LOGS: 'ACTIVITY_LOGS',
      SETTINGS: 'SETTINGS'
    },
    
    // Session expiry (in milliseconds) - 24 hours
    SESSION_EXPIRY: 24 * 60 * 60 * 1000,
    
    // Claim code expiry (in milliseconds) - 7 days
    CLAIM_CODE_EXPIRY: 7 * 24 * 60 * 60 * 1000,
    
    // Max claim attempts
    MAX_CLAIM_ATTEMPTS: 5,
    
    // Max login attempts
    MAX_LOGIN_ATTEMPTS: 5,
    
    // Rate limit window (in milliseconds) - 15 minutes
    RATE_LIMIT_WINDOW: 15 * 60 * 1000
  };
}

/**
 * Get spreadsheet instance
 */
function getSpreadsheet() {
  const config = getConfig();
  return SpreadsheetApp.openById(config.SPREADSHEET_ID);
}

/**
 * Get sheet by name
 */
function getSheet(sheetName) {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(sheetName);
  
  if (!sheet) {
    throw new Error('Sheet not found: ' + sheetName);
  }
  
  return sheet;
}

/**
 * Get Drive folder
 */
function getDriveFolder() {
  const config = getConfig();
  return DriveApp.getFolderById(config.DRIVE_FOLDER_ID);
}
