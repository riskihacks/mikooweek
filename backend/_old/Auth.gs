/**
 * Authentication & Authorization
 */

/**
 * Create first OWNER account - Run this once after database setup
 */
function createOwnerAccount() {
  const sheet = getSheet(getConfig().SHEETS.ADMINS);
  
  // Check if owner already exists
  const admins = getRowsAsObjects(sheet);
  if (admins.length > 0) {
    return { success: false, message: 'Admin already exists' };
  }
  
  const ownerData = {
    admin_id: generateId('ADM'),
    username: 'owner',
    password_hash: hashPassword('owner123'), // CHANGE THIS PASSWORD!
    role: 'OWNER',
    is_active: true,
    created_at: new Date(),
    last_login: ''
  };
  
  insertRow(sheet, ownerData);
  
  Logger.log('Owner account created! Username: owner, Password: owner123');
  Logger.log('IMPORTANT: Change the password immediately!');
  
  return { 
    success: true, 
    message: 'Owner account created',
    username: 'owner',
    defaultPassword: 'owner123'
  };
}

/**
 * Hash password using SHA-256
 */
function hashPassword(password) {
  const rawHash = Utilities.computeDigest(
    Utilities.DigestAlgorithm.SHA_256,
    password,
    Utilities.Charset.UTF_8
  );
  
  return rawHash.map(byte => {
    const v = (byte < 0) ? 256 + byte : byte;
    return ('0' + v.toString(16)).slice(-2);
  }).join('');
}

/**
 * Generate session token
 */
function generateSessionToken() {
  return Utilities.getUuid();
}

/**
 * Handle login
 */
function handleLogin(params) {
  const { username, password } = params;
  
  if (!username || !password) {
    return { success: false, message: 'Username dan password harus diisi' };
  }
  
  const sheet = getSheet(getConfig().SHEETS.ADMINS);
  const passwordHash = hashPassword(password);
  
  const admins = getRowsAsObjects(sheet, admin => 
    admin.username === username && 
    admin.password_hash === passwordHash &&
    admin.is_active === true
  );
  
  if (admins.length === 0) {
    return { success: false, message: 'Username atau password salah' };
  }
  
  const admin = admins[0];
  
  // Create session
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
  
  // Update last login
  updateRowById(sheet, 'admin_id', admin.admin_id, {
    last_login: new Date()
  });
  
  // Log activity
  logActivity(admin.admin_id, 'LOGIN', '', 'Admin logged in');
  
  return {
    success: true,
    sessionToken: sessionToken,
    admin: {
      admin_id: admin.admin_id,
      username: admin.username,
      role: admin.role
    }
  };
}

/**
 * Handle logout
 */
function handleLogout(params) {
  const sessionToken = params.sessionToken;
  
  if (!sessionToken) {
    return { success: false, message: 'No session token' };
  }
  
  const sheet = getSheet(getConfig().SHEETS.SESSIONS);
  updateRowById(sheet, 'session_token', sessionToken, {
    revoked_at: new Date()
  });
  
  return { success: true, message: 'Logged out successfully' };
}

/**
 * Verify session token
 */
function verifySessionToken(sessionToken) {
  if (!sessionToken) return false;
  
  const sheet = getSheet(getConfig().SHEETS.SESSIONS);
  const sessions = getRowsAsObjects(sheet, session =>
    session.session_token === sessionToken &&
    !session.revoked_at &&
    new Date(session.expires_at) > new Date()
  );
  
  if (sessions.length === 0) {
    return false;
  }
  
  // Update last activity
  updateRowById(sheet, 'session_token', sessionToken, {
    last_activity: new Date()
  });
  
  return true;
}

/**
 * Handle verify session
 */
function handleVerifySession(params) {
  const sessionToken = params.sessionToken;
  
  if (verifySessionToken(sessionToken)) {
    return { success: true, message: 'Session valid' };
  }
  
  return { success: false, message: 'Invalid session' };
}

/**
 * Get admin from session token
 */
function getAdminFromToken(sessionToken) {
  const sessionSheet = getSheet(getConfig().SHEETS.SESSIONS);
  const sessions = getRowsAsObjects(sessionSheet, session =>
    session.session_token === sessionToken &&
    !session.revoked_at &&
    new Date(session.expires_at) > new Date()
  );
  
  if (sessions.length === 0) return null;
  
  const adminSheet = getSheet(getConfig().SHEETS.ADMINS);
  const admins = getRowsAsObjects(adminSheet, admin =>
    admin.admin_id === sessions[0].admin_id
  );
  
  return admins.length > 0 ? admins[0] : null;
}

/**
 * Log activity
 */
function logActivity(adminId, action, orderId, description) {
  const sheet = getSheet(getConfig().SHEETS.ACTIVITY_LOGS);
  
  const logData = {
    log_id: generateId('LOG'),
    admin_id: adminId,
    action: action,
    order_id: orderId || '',
    description: description,
    timestamp: new Date(),
    ip_address: ''
  };
  
  insertRow(sheet, logData);
}
