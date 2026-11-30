import { useState, useEffect } from 'react'
import { apiService } from '../services/api'

let cache = null

const toWaLink = (raw, text = '') => {
  let n = String(raw || '').replace(/\D/g, '')
  if (n.startsWith('0')) n = '62' + n.slice(1)
  const baseUrl = n ? `https://wa.me/${n}` : 'https://wa.me/'
  if (text) {
    return `${baseUrl}?text=${encodeURIComponent(text)}`
  }
  return baseUrl
}

export const useSiteSettings = () => {
  const [settings, setSettings] = useState(cache || {})
  useEffect(() => {
    if (cache) return
    apiService.getSettings().then((r) => {
      if (r.success) { cache = r.settings; setSettings(r.settings) }
    }).catch(() => {})
  }, [])
  
  const waText = settings.whatsapp_text || 'HAI KAK, PENGEN ORDER DONG!'
  
  return { 
    settings, 
    waLink: toWaLink(settings.whatsapp, waText),
    waLinkNoText: toWaLink(settings.whatsapp),
    waText 
  }
}

export const clearSiteSettingsCache = () => { cache = null }
