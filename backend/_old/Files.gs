/**
 * File Management Functions
 */

/**
 * Upload file to Google Drive
 */
function handleUploadFile(params) {
  try {
    const { orderId, fileName, fileData, mimeType, sessionToken } = params;
    
    if (!orderId || !fileName || !fileData) {
      return { success: false, message: 'Missing required fields' };
    }
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
    // Decode base64 file data
    const blob = Utilities.newBlob(
      Utilities.base64Decode(fileData),
      mimeType || 'application/octet-stream',
      fileName
    );
    
    // Upload to Drive
    const folder = getDriveFolder();
    const driveFile = folder.createFile(blob);
    
    // Get version number for this order
    const fileSheet = getSheet(getConfig().SHEETS.FILES);
    const existingFiles = getRowsAsObjects(fileSheet, file => file.order_id === orderId);
    const versionNumber = existingFiles.length + 1;
    
    // Save file metadata to sheet
    const fileData = {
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
    
    insertRow(fileSheet, fileData);
    
    // Log activity
    logActivity(admin.admin_id, 'UPLOAD_FILE', orderId, `Uploaded file: ${fileName}`);
    
    return {
      success: true,
      message: 'File uploaded successfully',
      file: {
        file_id: fileData.file_id,
        file_name: fileName,
        file_size: fileData.file_size
      }
    };
  } catch (error) {
    Logger.log('Error in handleUploadFile: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get files for an order
 */
function handleGetFiles(params) {
  try {
    const { orderId } = params;
    
    if (!orderId) {
      return { success: false, message: 'Order ID required' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.FILES);
    const files = getRowsAsObjects(sheet, file => 
      file.order_id === orderId && file.is_active === true
    );
    
    // Sort by version_number descending
    files.sort((a, b) => b.version_number - a.version_number);
    
    return {
      success: true,
      files: files
    };
  } catch (error) {
    Logger.log('Error in handleGetFiles: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Delete file
 */
function handleDeleteFile(params) {
  try {
    const { fileId, sessionToken } = params;
    
    if (!fileId) {
      return { success: false, message: 'File ID required' };
    }
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.FILES);
    const files = getRowsAsObjects(sheet, file => file.file_id === fileId);
    
    if (files.length === 0) {
      return { success: false, message: 'File not found' };
    }
    
    const file = files[0];
    
    // Mark as inactive instead of deleting
    updateRowById(sheet, 'file_id', fileId, { is_active: false });
    
    // Optionally delete from Drive (commented out for safety)
    // try {
    //   const driveFile = DriveApp.getFileById(file.drive_file_id);
    //   driveFile.setTrashed(true);
    // } catch (e) {
    //   Logger.log('Could not delete Drive file: ' + e.toString());
    // }
    
    // Log activity
    logActivity(admin.admin_id, 'DELETE_FILE', file.order_id, `Deleted file: ${file.file_name}`);
    
    return {
      success: true,
      message: 'File deleted successfully'
    };
  } catch (error) {
    Logger.log('Error in handleDeleteFile: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get download URL for file
 */
function handleGetDownloadUrl(params) {
  try {
    const { fileId } = params;
    
    if (!fileId) {
      return { success: false, message: 'File ID required' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.FILES);
    const files = getRowsAsObjects(sheet, file => file.file_id === fileId);
    
    if (files.length === 0) {
      return { success: false, message: 'File not found' };
    }
    
    const file = files[0];
    
    // Check if order has been claimed
    const orderSheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(orderSheet, order => order.order_id === file.order_id);
    
    if (orders.length === 0 || orders[0].claim_status !== 'CLAIMED') {
      return { success: false, message: 'Order not yet claimed' };
    }
    
    // Get Drive file
    try {
      const driveFile = DriveApp.getFileById(file.drive_file_id);
      
      // Generate download link
      const downloadUrl = `https://drive.google.com/uc?export=download&id=${file.drive_file_id}`;
      
      return {
        success: true,
        downloadUrl: downloadUrl,
        fileName: file.file_name
      };
    } catch (e) {
      Logger.log('Error accessing Drive file: ' + e.toString());
      return { success: false, message: 'File not accessible' };
    }
  } catch (error) {
    Logger.log('Error in handleGetDownloadUrl: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}
