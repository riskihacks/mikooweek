/**
 * Admin Management Functions
 */

/**
 * Get all admins (OWNER only)
 */
function handleGetAdmins(params) {
  try {
    const { sessionToken } = params;
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
    // Check permission
    if (admin.role !== 'OWNER') {
      return { success: false, message: 'Only OWNER can view admins' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.ADMINS);
    let admins = getRowsAsObjects(sheet);
    
    // Remove password hashes from response
    admins = admins.map(a => ({
      admin_id: a.admin_id,
      username: a.username,
      role: a.role,
      is_active: a.is_active,
      created_at: a.created_at,
      last_login: a.last_login
    }));
    
    return {
      success: true,
      admins: admins
    };
  } catch (error) {
    Logger.log('Error in handleGetAdmins: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Create new admin (OWNER only)
 */
function handleCreateAdmin(params) {
  try {
    const { username, password, role, sessionToken } = params;
    
    if (!username || !password || !role) {
      return { success: false, message: 'Missing required fields' };
    }
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
    // Check permission
    if (admin.role !== 'OWNER') {
      return { success: false, message: 'Only OWNER can create admins' };
    }
    
    // Validate role
    if (!['OWNER', 'ADMIN', 'OPERATOR'].includes(role)) {
      return { success: false, message: 'Invalid role' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.ADMINS);
    
    // Check if username already exists
    const existing = getRowsAsObjects(sheet, a => a.username === username);
    if (existing.length > 0) {
      return { success: false, message: 'Username already exists' };
    }
    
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
    
    // Log activity
    logActivity(admin.admin_id, 'CREATE_ADMIN', '', `Created admin: ${username}`);
    
    return {
      success: true,
      message: 'Admin created successfully',
      admin: {
        admin_id: adminData.admin_id,
        username: username,
        role: role
      }
    };
  } catch (error) {
    Logger.log('Error in handleCreateAdmin: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Update admin (OWNER only)
 */
function handleUpdateAdmin(params) {
  try {
    const { adminId, sessionToken, ...updates } = params;
    
    if (!adminId) {
      return { success: false, message: 'Admin ID required' };
    }
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
    // Check permission
    if (admin.role !== 'OWNER') {
      return { success: false, message: 'Only OWNER can update admins' };
    }
    
    // Don't allow updating password through this endpoint
    if (updates.password) {
      delete updates.password;
    }
    
    // Hash new password if provided
    if (updates.newPassword) {
      updates.password_hash = hashPassword(updates.newPassword);
      delete updates.newPassword;
    }
    
    const sheet = getSheet(getConfig().SHEETS.ADMINS);
    const success = updateRowById(sheet, 'admin_id', adminId, updates);
    
    if (!success) {
      return { success: false, message: 'Admin not found' };
    }
    
    // Log activity
    logActivity(admin.admin_id, 'UPDATE_ADMIN', '', `Updated admin: ${adminId}`);
    
    return {
      success: true,
      message: 'Admin updated successfully'
    };
  } catch (error) {
    Logger.log('Error in handleUpdateAdmin: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Delete admin (OWNER only)
 */
function handleDeleteAdmin(params) {
  try {
    const { adminId, sessionToken } = params;
    
    if (!adminId) {
      return { success: false, message: 'Admin ID required' };
    }
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
    // Check permission
    if (admin.role !== 'OWNER') {
      return { success: false, message: 'Only OWNER can delete admins' };
    }
    
    // Don't allow deleting self
    if (admin.admin_id === adminId) {
      return { success: false, message: 'Cannot delete yourself' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.ADMINS);
    
    // Soft delete - just mark as inactive
    const success = updateRowById(sheet, 'admin_id', adminId, { is_active: false });
    
    if (!success) {
      return { success: false, message: 'Admin not found' };
    }
    
    // Revoke all sessions
    const sessionSheet = getSheet(getConfig().SHEETS.SESSIONS);
    const sessions = getRowsAsObjects(sessionSheet, s => s.admin_id === adminId);
    sessions.forEach(session => {
      updateRowById(sessionSheet, 'session_id', session.session_id, {
        revoked_at: new Date()
      });
    });
    
    // Log activity
    logActivity(admin.admin_id, 'DELETE_ADMIN', '', `Deleted admin: ${adminId}`);
    
    return {
      success: true,
      message: 'Admin deleted successfully'
    };
  } catch (error) {
    Logger.log('Error in handleDeleteAdmin: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get activity logs
 */
function handleGetActivityLogs(params) {
  try {
    const { limit, offset, adminId } = params;
    
    const sheet = getSheet(getConfig().SHEETS.ACTIVITY_LOGS);
    
    let logs = getRowsAsObjects(sheet, log => {
      if (adminId && log.admin_id !== adminId) return false;
      return true;
    });
    
    // Sort by timestamp descending
    logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Pagination
    const start = offset || 0;
    const end = limit ? start + limit : logs.length;
    logs = logs.slice(start, end);
    
    return {
      success: true,
      logs: logs,
      total: logs.length
    };
  } catch (error) {
    Logger.log('Error in handleGetActivityLogs: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get settings
 */
function handleGetSettings(params) {
  try {
    const sheet = getSheet(getConfig().SHEETS.SETTINGS);
    const settings = getRowsAsObjects(sheet);
    
    // Convert to key-value object
    const settingsObj = {};
    settings.forEach(setting => {
      settingsObj[setting.setting_key] = setting.setting_value;
    });
    
    return {
      success: true,
      settings: settingsObj
    };
  } catch (error) {
    Logger.log('Error in handleGetSettings: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Update settings (OWNER only)
 */
function handleUpdateSettings(params) {
  try {
    const { settings, sessionToken } = params;
    
    if (!settings) {
      return { success: false, message: 'Settings required' };
    }
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
    // Check permission
    if (admin.role !== 'OWNER') {
      return { success: false, message: 'Only OWNER can update settings' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.SETTINGS);
    
    // Update or insert each setting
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
    
    // Log activity
    logActivity(admin.admin_id, 'UPDATE_SETTINGS', '', 'Updated website settings');
    
    return {
      success: true,
      message: 'Settings updated successfully'
    };
  } catch (error) {
    Logger.log('Error in handleUpdateSettings: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}
