/**
 * Format date to Indonesian locale
 */
export const formatDate = (dateString) => {
  if (!dateString) return '-'
  
  const date = new Date(dateString)
  const options = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }
  
  return date.toLocaleDateString('id-ID', options)
}

/**
 * Format date to short format
 */
export const formatDateShort = (dateString) => {
  if (!dateString) return '-'
  
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

/**
 * Format file size
 */
export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes'
  
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Generate random code
 */
export const generateCode = (length = 6) => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length))
  }
  
  return result
}

/**
 * Generate User ID
 */
export const generateUserId = () => {
  return Math.floor(10000 + Math.random() * 90000).toString()
}

/**
 * Generate Order ID
 */
export const generateOrderId = (number) => {
  return `ORD-${String(number).padStart(5, '0')}`
}

/**
 * Validate WhatsApp number
 */
export const validateWhatsApp = (number) => {
  // Remove all non-numeric characters
  const cleaned = number.replace(/\D/g, '')
  
  // Check if starts with 62 (Indonesia) or 0
  if (cleaned.startsWith('62')) {
    return cleaned.length >= 10 && cleaned.length <= 15
  } else if (cleaned.startsWith('0')) {
    return cleaned.length >= 10 && cleaned.length <= 13
  }
  
  return false
}

/**
 * Format WhatsApp number
 */
export const formatWhatsApp = (number) => {
  const cleaned = number.replace(/\D/g, '')
  
  if (cleaned.startsWith('0')) {
    return '62' + cleaned.substring(1)
  }
  
  return cleaned
}

/**
 * Get WhatsApp link
 */
export const getWhatsAppLink = (number, message = '') => {
  const formatted = formatWhatsApp(number)
  const encodedMessage = encodeURIComponent(message)
  return `https://wa.me/${formatted}${message ? `?text=${encodedMessage}` : ''}`
}

/**
 * Copy to clipboard
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (err) {
    // Fallback method
    const textArea = document.createElement('textarea')
    textArea.value = text
    textArea.style.position = 'fixed'
    textArea.style.left = '-999999px'
    document.body.appendChild(textArea)
    textArea.select()
    
    try {
      document.execCommand('copy')
      document.body.removeChild(textArea)
      return true
    } catch (err) {
      document.body.removeChild(textArea)
      return false
    }
  }
}

/**
 * Get status badge color
 */
export const getStatusColor = (status) => {
  const colors = {
    'MENUNGGU': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    'DIPROSES': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    'REVISI': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200',
    'SELESAI': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    'DIBATALKAN': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
    'SIAP DI-CLAIM': 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    'PAID': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    'UNPAID': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }
  
  return colors[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
}

/**
 * Debounce function
 */
export const debounce = (func, wait) => {
  let timeout
  
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Truncate text
 */
export const truncateText = (text, maxLength) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

/**
 * Validate email
 */
export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

/**
 * Get file extension
 */
export const getFileExtension = (filename) => {
  if (!filename) return ''
  return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2)
}

/**
 * Get file icon based on extension
 */
export const getFileIcon = (filename) => {
  const ext = getFileExtension(filename).toLowerCase()
  
  const iconMap = {
    // Documents
    'pdf': '📄',
    'doc': '📝',
    'docx': '📝',
    'txt': '📃',
    'rtf': '📃',
    
    // Spreadsheets
    'xls': '📊',
    'xlsx': '📊',
    'csv': '📊',
    
    // Presentations
    'ppt': '📽️',
    'pptx': '📽️',
    
    // Images
    'jpg': '🖼️',
    'jpeg': '🖼️',
    'png': '🖼️',
    'gif': '🖼️',
    'svg': '🖼️',
    
    // Archives
    'zip': '🗜️',
    'rar': '🗜️',
    '7z': '🗜️',
    
    // Code
    'js': '💻',
    'jsx': '💻',
    'ts': '💻',
    'tsx': '💻',
    'html': '🌐',
    'css': '🎨',
    'json': '📋',
  }
  
  return iconMap[ext] || '📎'
}
