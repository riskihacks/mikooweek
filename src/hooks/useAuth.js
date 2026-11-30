import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiService } from '../services/api'
import { STORAGE_KEYS } from '../config/api'
import toast from 'react-hot-toast'

export const useAuth = () => {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    const sessionToken = localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN)
    const adminData = localStorage.getItem(STORAGE_KEYS.ADMIN_DATA)

    if (!sessionToken || !adminData) {
      setLoading(false)
      return
    }

    try {
      // Verify session with backend
      const response = await apiService.verifySession()
      
      if (response.success) {
        setAdmin(JSON.parse(adminData))
      } else if (response.statusCode === 401) {
        logout()
      } else {
        setAdmin(JSON.parse(adminData))
      }
    } catch (error) {
      // gangguan jaringan: tetap pakai data login yang tersimpan
      setAdmin(JSON.parse(adminData))
    } finally {
      setLoading(false)
    }
  }

  const login = async (credentials) => {
    try {
      const response = await apiService.login(credentials)
      
      if (response.success) {
        const { sessionToken, admin: adminData } = response
        
        localStorage.setItem(STORAGE_KEYS.SESSION_TOKEN, sessionToken)
        localStorage.setItem(STORAGE_KEYS.ADMIN_DATA, JSON.stringify(adminData))
        
        setAdmin(adminData)
        toast.success(`Selamat datang, ${adminData.username}!`)
        
        navigate('/doni/admin/dashboard')
        return true
      } else {
        toast.error(response.message || 'Login gagal')
        return false
      }
    } catch (error) {
      toast.error(error.message || 'Login gagal. Periksa username dan password Anda.')
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem(STORAGE_KEYS.SESSION_TOKEN)
    localStorage.removeItem(STORAGE_KEYS.ADMIN_DATA)
    setAdmin(null)
    navigate('/doni/admin/login')
    toast.success('Anda telah logout')
  }

  const hasPermission = (requiredRole) => {
    if (!admin) return false
    
    const roleHierarchy = {
      'OWNER': 3,
      'ADMIN': 2,
      'OPERATOR': 1,
    }
    
    return roleHierarchy[admin.role] >= roleHierarchy[requiredRole]
  }

  return {
    admin,
    loading,
    isAuthenticated: !!admin,
    login,
    logout,
    hasPermission,
  }
}
