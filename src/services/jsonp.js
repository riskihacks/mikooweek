/**
 * JSONP helper untuk bypass CORS dengan Google Apps Script
 */

export const jsonpRequest = (url, params = {}) => {
  return new Promise((resolve, reject) => {
    if (!url) {
      reject(new Error('API URL kosong. Cek API_BASE_URL di src/config/api.js'))
      return
    }

    const callbackName = `jsonp_callback_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`
    const script = document.createElement('script')
    let timeout

    const cleanup = () => {
      clearTimeout(timeout)
      delete window[callbackName]
      script.remove()
    }

    window[callbackName] = (data) => {
      cleanup()
      resolve(data)
    }

    const queryParams = new URLSearchParams({ callback: callbackName })
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null) return
      queryParams.set(key, typeof value === 'object' ? JSON.stringify(value) : value)
    })

    // PENTING: pakai URL Apps Script, bukan URL halaman saat ini
    const separator = url.includes('?') ? '&' : '?'
    script.src = `${url}${separator}${queryParams.toString()}`

    script.onerror = () => {
      cleanup()
      reject(new Error('JSONP request failed'))
    }

    timeout = setTimeout(() => {
      cleanup()
      reject(new Error('JSONP request timeout'))
    }, 30000)

    document.body.appendChild(script)
  })
}
