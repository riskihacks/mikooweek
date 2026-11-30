/**
 * Order Management Functions
 */

/**
 * Get all orders with optional filters
 */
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
    
    // Sort by created_at descending
    orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    // Pagination
    const start = offset || 0;
    const end = limit ? start + limit : orders.length;
    orders = orders.slice(start, end);
    
    return {
      success: true,
      orders: orders,
      total: orders.length
    };
  } catch (error) {
    Logger.log('Error in handleGetOrders: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get order by ID
 */
function handleGetOrderById(params) {
  try {
    const { orderId } = params;
    
    if (!orderId) {
      return { success: false, message: 'Order ID required' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(sheet, order => order.order_id === orderId);
    
    if (orders.length === 0) {
      return { success: false, message: 'Order not found' };
    }
    
    return {
      success: true,
      order: orders[0]
    };
  } catch (error) {
    Logger.log('Error in handleGetOrderById: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get orders by User ID (for customers)
 */
function handleGetOrdersByUserId(params) {
  try {
    const { userId } = params;
    
    if (!userId) {
      return { success: false, message: 'User ID required' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(sheet, order => order.user_id === userId);
    
    // Sort by created_at descending
    orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    return {
      success: true,
      orders: orders
    };
  } catch (error) {
    Logger.log('Error in handleGetOrdersByUserId: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Create new order
 */
function handleCreateOrder(params) {
  try {
    const { customer_name, user_id, whatsapp, service, notes, payment_status, order_status, sessionToken } = params;
    
    if (!customer_name || !user_id || !whatsapp || !service) {
      return { success: false, message: 'Missing required fields' };
    }
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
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
    
    // Log activity
    logActivity(admin.admin_id, 'CREATE_ORDER', orderId, `Created order for ${customer_name}`);
    
    return {
      success: true,
      message: 'Order created successfully',
      order: orderData
    };
  } catch (error) {
    Logger.log('Error in handleCreateOrder: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Update order
 */
function handleUpdateOrder(params) {
  try {
    const { orderId, sessionToken, ...updates } = params;
    
    if (!orderId) {
      return { success: false, message: 'Order ID required' };
    }
    
    // Get admin from session
    const admin = getAdminFromToken(sessionToken);
    if (!admin) {
      return { success: false, message: 'Invalid session' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    
    // Add updated timestamp
    updates.updated_at = new Date();
    
    const success = updateRowById(sheet, 'order_id', orderId, updates);
    
    if (!success) {
      return { success: false, message: 'Order not found' };
    }
    
    // Log activity
    logActivity(admin.admin_id, 'UPDATE_ORDER', orderId, `Updated order ${orderId}`);
    
    return {
      success: true,
      message: 'Order updated successfully'
    };
  } catch (error) {
    Logger.log('Error in handleUpdateOrder: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Delete order
 */
function handleDeleteOrder(params) {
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
    
    // Check permission - only OWNER can delete
    if (admin.role !== 'OWNER') {
      return { success: false, message: 'Only OWNER can delete orders' };
    }
    
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const success = deleteRowById(sheet, 'order_id', orderId);
    
    if (!success) {
      return { success: false, message: 'Order not found' };
    }
    
    // Log activity
    logActivity(admin.admin_id, 'DELETE_ORDER', orderId, `Deleted order ${orderId}`);
    
    return {
      success: true,
      message: 'Order deleted successfully'
    };
  } catch (error) {
    Logger.log('Error in handleDeleteOrder: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get statistics for dashboard
 */
function handleGetStatistics(params) {
  try {
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    const orders = getRowsAsObjects(sheet);
    
    const stats = {
      totalOrders: orders.length,
      waitingOrders: orders.filter(o => o.order_status === 'MENUNGGU').length,
      processingOrders: orders.filter(o => o.order_status === 'DIPROSES').length,
      completedOrders: orders.filter(o => o.order_status === 'SELESAI').length,
      cancelledOrders: orders.filter(o => o.order_status === 'DIBATALKAN').length,
      totalClaims: orders.filter(o => o.claim_status === 'CLAIMED').length,
      paidOrders: orders.filter(o => o.payment_status === 'PAID').length,
      unpaidOrders: orders.filter(o => o.payment_status === 'UNPAID').length
    };
    
    return {
      success: true,
      stats: stats
    };
  } catch (error) {
    Logger.log('Error in handleGetStatistics: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}

/**
 * Get recent orders for dashboard
 */
function handleGetRecentOrders(params) {
  try {
    const limit = params.limit || 10;
    const sheet = getSheet(getConfig().SHEETS.ORDERS);
    
    let orders = getRowsAsObjects(sheet);
    
    // Sort by created_at descending
    orders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    
    // Limit results
    orders = orders.slice(0, limit);
    
    return {
      success: true,
      orders: orders
    };
  } catch (error) {
    Logger.log('Error in handleGetRecentOrders: ' + error.toString());
    return { success: false, message: error.toString() };
  }
}
