/**
 * Claim Code Management Functions
 */

/**
 * Generate random claim code
 */
function generateClaimCode() {
  const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // Excluding confusing characters
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}

/**
 * Hash claim code
 */
function hashClaimCode(code) {
  return hashPassword(code); // Reuse password hashing function
}

/**
 * Generate claim code for order
 */
function handleGenerateClaimCode(params) {
  try {
    const { orderId, sessionToken } = params;
    
    if (!orderId) {
      return { success: false, message: 'Order ID required' };
    }
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
    // Check if order exists and is ready for claim
    const orderSheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(orderSheet, order => order.order_id === orderId);
    
    if (orders.length === 0) {
      return { success: false, message: 'Order not found' };
    }
    
    const order = orders[0];
    
    if (order.order_status !== 'SELESAI') {
      return { success: false, message: 'Order must be completed first' };
    }
    
    if (order.payment_status !== 'PAID') {
      return { success: false, message: 'Payment must be completed first' };
    }
    
    // Generate claim code
    const claimCode = generateClaimCode();
    const claimCodeHash = hashClaimCode(claimCode);
    
    const claimSheet = getSheet(getConfig().SHEETS.CLAIMS);
    
    // Check if claim already exists for this order
    const existingClaims = getRowsAsObjects(claimSheet, claim => claim.order_id === orderId);
    
    if (existingClaims.length > 0 && existingClaims[0].claim_status === 'CLAIMED') {
      return { success: false, message: 'Order already claimed' };
    }
    
    // Invalidate old claims if any
    existingClaims.forEach(claim => {
      updateRowById(claimSheet, 'claim_id', claim.claim_id, {
        claim_status: 'EXPIRED'
      });
    });
    
    // Create new claim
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
    
    // Update order status
    updateRowById(orderSheet, 'order_id', orderId, {
      order_status: 'SIAP DI-CLAIM'
    });
    
    // Log activity
    logActivity(admin.admin_id, 'GENERATE_CLAIM', orderId, `Generated claim code for order ${orderId}`);
    
    return {
      success: true,
      message: 'Claim code generated successfully',
      claimCode: claimCode, // Return plain code for admin to send to customer
      expiresAt: claimData.expires_at
    };
  } catch (error) {
    Logger.log('Error in handleGenerateClaimCode: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Validate claim code and process claim
 */
function handleValidateClaim(params) {
  try {
    const { orderId, claimCode } = params;
    
    if (!orderId || !claimCode) {
      return { success: false, message: 'Order ID and claim code required' };
    }
    
    const lock = LockService.getScriptLock();
    
    try {
      lock.waitLock(30000);
      
      const claimSheet = getSheet(getConfig().SHEETS.CLAIMS);
      const claims = getRowsAsObjects(claimSheet, claim => 
        claim.order_id === orderId && 
        claim.claim_status === 'PENDING'
      );
      
      if (claims.length === 0) {
        return { success: false, message: 'No valid claim found for this order' };
      }
      
      const claim = claims[0];
      
      // Check if expired
      if (new Date() > new Date(claim.expires_at)) {
        updateRowById(claimSheet, 'claim_id', claim.claim_id, {
          claim_status: 'EXPIRED'
        });
        return { success: false, message: 'Claim code has expired' };
      }
      
      // Check attempts
      if (claim.attempt_count >= getConfig().MAX_CLAIM_ATTEMPTS) {
        return { success: false, message: 'Maximum attempts exceeded' };
      }
      
      // Increment attempt count
      updateRowById(claimSheet, 'claim_id', claim.claim_id, {
        attempt_count: claim.attempt_count + 1
      });
      
      // Validate claim code
      const claimCodeHash = hashClaimCode(claimCode.toUpperCase());
      
      if (claimCodeHash !== claim.claim_code_hash) {
        return { 
          success: false, 
          message: 'Kode claim tidak valid',
          attemptsLeft: getConfig().MAX_CLAIM_ATTEMPTS - (claim.attempt_count + 1)
        };
      }
      
      // Mark claim as claimed
      updateRowById(claimSheet, 'claim_id', claim.claim_id, {
        claim_status: 'CLAIMED',
        claimed_at: new Date()
      });
      
      // Update order
      const orderSheet = getSheet(getConfig().SHEETS.ORDERS);
      updateRowById(orderSheet, 'order_id', orderId, {
        claim_status: 'CLAIMED'
      });
      
      // Get files for this order
      const fileSheet = getSheet(getConfig().SHEETS.FILES);
      const files = getRowsAsObjects(fileSheet, file => 
        file.order_id === orderId && file.is_active === true
      );
      
      return {
        success: true,
        message: 'Claim successful',
        files: files
      };
    } finally {
      lock.releaseLock();
    }
  } catch (error) {
    Logger.log('Error in handleValidateClaim: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get claim status for order
 */
function handleGetClaimStatus(params) {
  try {
    const { orderId } = params;
    
    if (!orderId) {
      return { success: false, message: 'Order ID required' };
    }
    
    const claimSheet = getSheet(getConfig().SHEETS.CLAIMS);
    const claims = getRowsAsObjects(claimSheet, claim => claim.order_id === orderId);
    
    // Sort by created_at descending to get latest
    claims.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    if (claims.length === 0) {
      return {
        success: true,
        claimStatus: 'NO_CLAIM',
        message: 'No claim code generated yet'
      };
    }
    
    const latestClaim = claims[0];
    
    return {
      success: true,
      claimStatus: latestClaim.claim_status,
      expiresAt: latestClaim.expires_at,
      claimedAt: latestClaim.claimed_at,
      attemptCount: latestClaim.attempt_count
    };
  } catch (error) {
    Logger.log('Error in handleGetClaimStatus: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}
