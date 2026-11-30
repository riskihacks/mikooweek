import { Navigate } from 'react-router-dom'
import { STORAGE_KEYS } from '../../config/api'

const ProtectedRoute = ({ children }) => {
  const sessionToken = localStorage.getItem(STORAGE_KEYS.SESSION_TOKEN)
  const adminData = localStorage.getItem(STORAGE_KEYS.ADMIN_DATA)

  if (!sessionToken || !adminData) {
    return <Navigate to="/doni/admin/login" replace />
  }

  return children
}

export default ProtectedRoute
