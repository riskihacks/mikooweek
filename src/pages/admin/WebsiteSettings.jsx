import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import { Eye } from 'lucide-react'
import { Card, Input, Button, LoadingSpinner, Textarea } from '../../components/common'
import { apiService } from '../../services/api'
import { clearSiteSettingsCache } from '../../hooks/useSiteSettings'
import { getCurrentAdmin } from '../../components/admin/orderOptions'
import MusicUploader from '../../components/admin/MusicUploader'

const FIELDS = [
  { key: 'whatsapp', label: 'Nomor WhatsApp admin', help: 'Dipakai semua tombol "Pesan". Contoh: 081234567890 atau 6281234567890', ph: '081234567890' },
  { key: 'instagram', label: 'Link Instagram', help: 'Opsional', ph: 'https://instagram.com/…' },
  { key: 'facebook', label: 'Link Facebook', help: 'Opsional', ph: 'https://facebook.com/…' },
  { key: 'email', label: 'Email', help: 'Opsional', ph: 'halo@contoh.com' },
]

const DEFAULT_WA_TEXT = 'HAI KAK, PENGEN ORDER DONG!'

// Preview WhatsApp text formatting
const formatWhatsAppPreview = (text) => {
  if (!text) return ''
  return text
    .replace(/\*(.*?)\*/g, '<strong>$1</strong>') // *tebal*
    .replace(/_(.*?)_/g, '<em>$1</em>') // _miring_
    .replace(/~(.*?)~/g, '<del>$1</del>') // ~coret~
    .replace(/```(.*?)```/g, '<code>$1</code>') // ```code```
}

const WebsiteSettings = () => {
  const isOwner = getCurrentAdmin().role === 'OWNER'
  const [values, setValues] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    apiService.getSettings().then((r) => { 
      if (r.success) {
        const settings = r.settings || {}
        // Set default WhatsApp text if not exists
        if (!settings.whatsapp_text) {
          settings.whatsapp_text = DEFAULT_WA_TEXT
        }
        setValues(settings)
      }
    }).finally(() => setLoading(false))
  }, [])

  const save = async () => {
    setSaving(true)
    try {
      const payload = {}
      FIELDS.forEach((f) => { payload[f.key] = values[f.key] || '' })
      // Tambahkan custom WhatsApp text
      payload.whatsapp_text = values.whatsapp_text || DEFAULT_WA_TEXT
      
      const r = await apiService.updateSettings(payload)
      if (r.success) { clearSiteSettingsCache(); toast.success('Pengaturan disimpan') } else toast.error(r.message || 'Gagal menyimpan')
    } catch (e) { toast.error(e.message) } finally { setSaving(false) }
  }

  const resetWhatsAppText = () => {
    setValues({ ...values, whatsapp_text: DEFAULT_WA_TEXT })
    toast.success('Teks WhatsApp direset ke default')
  }

  if (loading) return <LoadingSpinner className="py-16" />

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-5 max-w-xl">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Kontak & Sosial Media</h2>
        {!isOwner && <p className="text-sm text-gray-500">Hanya OWNER yang bisa mengubah pengaturan.</p>}
        {FIELDS.map((f) => (
          <Input key={f.key} label={f.label} helperText={f.help} placeholder={f.ph} disabled={!isOwner}
            value={values[f.key] || ''} onChange={(e) => setValues({ ...values, [f.key]: e.target.value })} />
        ))}
        {isOwner && <Button onClick={save} loading={saving} disabled={saving}>Simpan pengaturan</Button>}
      </Card>

      <Card className="p-6 space-y-5 max-w-2xl">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Custom Teks WhatsApp</h2>
          <p className="text-sm text-gray-500 mt-1">Teks yang otomatis muncul saat client klik tombol "Chat via WhatsApp"</p>
        </div>

        {!isOwner && <p className="text-sm text-gray-500">Hanya OWNER yang bisa mengubah pengaturan.</p>}

        <Textarea
          label="Teks WhatsApp"
          value={values.whatsapp_text || DEFAULT_WA_TEXT}
          onChange={(e) => setValues({ ...values, whatsapp_text: e.target.value })}
          disabled={!isOwner}
          rows={4}
          helperText="Gunakan format WhatsApp: *tebal*, _miring_, ~coret~, ```kode```"
        />

        {isOwner && (
          <div className="flex gap-2 flex-wrap">
            <Button 
              variant="outline" 
              onClick={() => setShowPreview(!showPreview)}
            >
              <Eye className="w-4 h-4 mr-2" />
              {showPreview ? 'Sembunyikan' : 'Lihat'} Preview
            </Button>
            <Button variant="secondary" onClick={resetWhatsAppText}>
              Reset ke Default
            </Button>
          </div>
        )}

        {showPreview && (
          <div className="rounded-xl bg-[#dcf8c6] dark:bg-green-900/30 p-4 border-l-4 border-green-500">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 font-semibold">Preview Format WhatsApp:</p>
            <div 
              className="text-gray-900 dark:text-white whitespace-pre-wrap break-words"
              dangerouslySetInnerHTML={{ __html: formatWhatsAppPreview(values.whatsapp_text || DEFAULT_WA_TEXT) }}
            />
          </div>
        )}

        <div className="rounded-xl bg-blue-50 dark:bg-blue-900/20 p-4 text-sm">
          <p className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Format WhatsApp:</p>
          <ul className="space-y-1 text-blue-800 dark:text-blue-200">
            <li>• <code className="bg-white dark:bg-black/30 px-1 rounded">*teks*</code> = <strong>tebal</strong></li>
            <li>• <code className="bg-white dark:bg-black/30 px-1 rounded">_teks_</code> = <em>miring</em></li>
            <li>• <code className="bg-white dark:bg-black/30 px-1 rounded">~teks~</code> = <del>coret</del></li>
            <li>• <code className="bg-white dark:bg-black/30 px-1 rounded">```teks```</code> = <code>monospace</code></li>
          </ul>
        </div>

        {isOwner && <Button onClick={save} loading={saving} disabled={saving}>Simpan pengaturan</Button>}
      </Card>

      {/* Background Music */}
      {isOwner && <MusicUploader />}
    </div>
  )
}

export default WebsiteSettings
