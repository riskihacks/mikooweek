/**
 * MIKOWEEKS Backend - Google Apps Script
 * Main entry point for Web App
 */

// Deploy as Web App with:
// - Execute as: Me
// - Who has access: Anyone

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'ok',
    message: 'MIKOWEEKS API is running',
    version: '1.0.0'
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    // CORS headers
    const output = handleRequest(e);
    return ContentService.createTextOutput(JSON.stringify(output))
      .setMimeType(ContentService.MimeType.JSON);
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
    
    // Session verification for protected routes
    const publicRoutes = ['login'];
    if (!publicRoutes.includes(action)) {
      const authHeader = e.parameter.Authorization || params.Authorization;
      if (!authHeader || !verifySessionToken(authHeader.replace('Bearer ', ''))) {
        return { success: false, message: 'Unauthorized', statusCode: 401 };
      }
    }
    
    // Route requests
    switch(action) {
      // Auth
      case 'login':
        return handleLogin(params);
      case 'logout':
        return handleLogout(params);
      case 'verify-session':
        return handleVerifySession(params);
      
      // Orders
      case 'getOrders':
        return handleGetOrders(params);
      case 'getOrderById':
        return handleGetOrderById(params);
      case 'getOrdersByUserId':
        return handleGetOrdersByUserId(params);
      case 'createOrder':
        return handleCreateOrder(params);
      case 'updateOrder':
        return handleUpdateOrder(params);
      case 'deleteOrder':
        return handleDeleteOrder(params);
      
      // Files
      case 'uploadFile':
        return handleUploadFile(params);
      case 'getFiles':
        return handleGetFiles(params);
      case 'deleteFile':
        return handleDeleteFile(params);
      case 'getDownloadUrl':
        return handleGetDownloadUrl(params);
      
      // Claims
      case 'generateClaimCode':
        return handleGenerateClaimCode(params);
      case 'validateClaim':
        return handleValidateClaim(params);
      case 'getClaimStatus':
        return handleGetClaimStatus(params);
      
      // Admin
      case 'getAdmins':
        return handleGetAdmins(params);
      case 'createAdmin':
        return handleCreateAdmin(params);
      case 'updateAdmin':
        return handleUpdateAdmin(params);
      case 'deleteAdmin':
        return handleDeleteAdmin(params);
      
      // Dashboard
      case 'getStatistics':
        return handleGetStatistics(params);
      case 'getRecentOrders':
        return handleGetRecentOrders(params);
      case 'getActivityLogs':
        return handleGetActivityLogs(params);
      
      // Settings
      case 'getSettings':
        return handleGetSettings(params);
      case 'updateSettings':
        return handleUpdateSettings(params);
      
      default:
        return { success: false, message: 'Unknown action: ' + action };
    }
  } catch (error) {
    Logger.log('Error in handleRequest: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}
