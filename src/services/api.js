import { API_BASE_URL, STORAGE_KEYS } from '../config/api'
import { jsonpRequest } from './jsonp'
import toast from 'react-hot-toast'

// Backend Google Apps Script:
// - Utama: POST (body JSON dikirim sebagai text/plain supaya tidak kena preflight CORS)
// - Cadangan: JSONP lewat GET (tidak untuk upload file)
const wrap = (data) => ({ ...data, data }) // dukung response.success DAN response.data.success

const postGAS = async (payload) => {
  const res = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload),
    redirect: 'follow',
  })
  return res.json()
}

const isExpired = (data, action) => {
  // Daftar actions yang butuh auth (hanya panggil forceLogout untuk ini)
  const authRequiredActions = [
    'getOrders', 'createOrder', 'updateOrder', 'deleteOrder',
    'uploadFile', 'deleteFile', 'generateClaimCode',
    'getAdmins', 'createAdmin', 'updateAdmin', 'deleteAdmin',
    'getStatistics', 'getRecentOrders', 'getActivityLogs',
    'updateSettings', 'changePassword'
  ]
  
  return data && 
         data.statusCode === 401 && 
         action !== 'login' && 
         action !== 'verify-session' &&
         authRequiredActions.includes(action)
}

const forceLogout = (data) => {
  console.error('Sesi ditolak server:', data.reason)
  
  // Cek apakah user di halaman admin
  const isAdminPage = window.location.pathname.startsWith('/doni/admin')
  
  // Hanya redirect kalau memang di halaman admin
  if (isAdminPage) {
    toast.error(`Sesi ditolak server: ${data.reason || 'tidak diketahui'}. Silakan login ulang.`, { duration: 5000 })
    setTimeout(() => {
      localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN)
      localStorage.removeItem(STORAGE_KEYS.ADMIN_DATA)
      if (!window.location.pathname.endsWith('/login')) {
        window.location.href = '/doni/admin/login'
      }
    }, 2500)
  } else {
    // Kalau di halaman public, cuma clear localStorage tanpa redirect
    localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.ADMIN_DATA)
  }
}

const callGAS = async (action, params = {}) => {
  const sessionToken = localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN)
  const payload = { action, ...params, ...(sessionToken ? { sessionToken } : {}) }

  const send = async () => {
    try {
      return await postGAS(payload)
    } catch (postError) {
      if (action === 'uploadFile') throw postError
      console.warn('POST gagal, mencoba JSONP:', postError)
      return jsonpRequest(API_BASE_URL, payload)
    }
  }

  try {
    let data = await send()
    if (isExpired(data, action)) {
      await new Promise((r) => setTimeout(r, 1200)) // coba sekali lagi sebelum menyerah
      data = await send()
      if (isExpired(data, action)) forceLogout(data)
    }
    return wrap(data)
  } catch (error) {
    console.error('API Error:', action, error)
    throw { success: false, message: 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.' }
  }
}

// API methods
export const apiService = {
  // Auth
  login: (credentials) => callGAS('login', credentials),
  logout: () => callGAS('logout'),
  verifySession: () => callGAS('verify-session'),
  changePassword: (oldPassword, newPassword) => callGAS('changePassword', { oldPassword, newPassword }),
  
  // Orders
  getOrders: (params) => callGAS('getOrders', params),
  getOrderById: (orderId) => callGAS('getOrderById', { orderId }),
  getOrdersByUserId: (userId) => callGAS('getOrdersByUserId', { userId }),
  createOrder: (orderData) => callGAS('createOrder', orderData),
  updateOrder: (orderId, orderData) => callGAS('updateOrder', { orderId, ...orderData }),
  deleteOrder: (orderId) => callGAS('deleteOrder', { orderId }),
  
  // Files
  uploadFile: (orderId, fileName, fileData, mimeType, revisionNote) => callGAS('uploadFile', {
    revisionNote,
    orderId,
    fileName,
    fileData,
    mimeType
  }),
  getFiles: (orderId) => callGAS('getFiles', { orderId }),
  deleteFile: (fileId) => callGAS('deleteFile', { fileId }),
  getDownloadUrl: (fileId) => callGAS('getDownloadUrl', { fileId }),
  
  // Claims
  generateClaimCode: (orderId) => callGAS('generateClaimCode', { orderId }),
  validateClaim: (orderId, claimCode) => callGAS('validateClaim', { orderId, claimCode }),
  getClaimStatus: (orderId) => callGAS('getClaimStatus', { orderId }),
  
  // Admin
  getAdmins: () => callGAS('getAdmins'),
  createAdmin: (adminData) => callGAS('createAdmin', adminData),
  updateAdmin: (adminId, adminData) => callGAS('updateAdmin', { adminId, ...adminData }),
  deleteAdmin: (adminId) => callGAS('deleteAdmin', { adminId }),
  
  // Dashboard
  getStatistics: () => callGAS('getStatistics'),
  getRecentOrders: (limit) => callGAS('getRecentOrders', { limit }),
  getActivityLogs: (params) => callGAS('getActivityLogs', params),
  
  // Settings
  getSettings: () => callGAS('getSettings'),
  updateSettings: (settings) => callGAS('updateSettings', { settings }),
}

export default apiService
