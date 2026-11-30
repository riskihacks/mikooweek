// API Configuration - HARDCODED FOR DEVELOPMENT
export const API_BASE_URL = 'https://script.google.com/macros/s/AKfycbwG5FGHE86wx4OryedPgeeh8gES81SiavvQ1C1hYUsTt-lIW8cIvVVPax8V3m9yk7ui/exec'

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/login',
  LOGOUT: '/logout',
  VERIFY_SESSION: '/verify-session',
  
  // Orders
  GET_ORDERS: '/orders',
  GET_ORDER_BY_ID: '/orders/:id',
  GET_ORDERS_BY_USER: '/orders/user/:userId',
  CREATE_ORDER: '/orders/create',
  UPDATE_ORDER: '/orders/update',
  DELETE_ORDER: '/orders/delete',
  
  // Files
  UPLOAD_FILE: '/files/upload',
  GET_FILES: '/files/:orderId',
  DELETE_FILE: '/files/delete',
  DOWNLOAD_FILE: '/files/download',
  
  // Claims
  GENERATE_CLAIM_CODE: '/claims/generate',
  VALIDATE_CLAIM: '/claims/validate',
  GET_CLAIM_STATUS: '/claims/status/:orderId',
  
  // Admin
  GET_ADMINS: '/admins',
  CREATE_ADMIN: '/admins/create',
  UPDATE_ADMIN: '/admins/update',
  DELETE_ADMIN: '/admins/delete',
  GET_ACTIVITY_LOGS: '/logs',
  
  // Dashboard
  GET_STATISTICS: '/dashboard/stats',
  GET_RECENT_ORDERS: '/dashboard/recent',
  
  // Settings
  GET_SETTINGS: '/settings',
  UPDATE_SETTINGS: '/settings/update',
}

// Order Status
export const ORDER_STATUS = {
  WAITING: 'MENUNGGU',
  PROCESSING: 'DIPROSES',
  REVISION: 'REVISI',
  COMPLETED: 'SELESAI',
  CANCELLED: 'DIBATALKAN',
  READY_TO_CLAIM: 'SIAP DI-CLAIM',
}

// Payment Status
export const PAYMENT_STATUS = {
  PAID: 'PAID',
  UNPAID: 'UNPAID',
}

// Admin Roles
export const ADMIN_ROLES = {
  OWNER: 'OWNER',
  ADMIN: 'ADMIN',
  OPERATOR: 'OPERATOR',
}

// Claim Status
export const CLAIM_STATUS = {
  PENDING: 'PENDING',
  CLAIMED: 'CLAIMED',
  EXPIRED: 'EXPIRED',
}

// Max file size (in bytes) - 50MB
export const MAX_FILE_SIZE = 50 * 1024 * 1024

// Allowed file types (empty means all types allowed)
export const ALLOWED_FILE_TYPES = []

// Pagination
export const ITEMS_PER_PAGE = 20

// Session storage keys
export const STORAGE_KEYS = {
  SESSION_TOKEN: 'mikoweeks_session',
  THEME: 'mikoweeks_theme',
  ADMIN_DATA: 'mikoweeks_admin',
}
