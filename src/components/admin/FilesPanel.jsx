import { useState, useEffect, useRef } from 'react'
import { Upload, Trash2, Download, FileText } from 'lucide-react'
import toast from 'react-hot-toast'
import { Button, LoadingSpinner, Input } from '../common'
import { apiService } from '../../services/api'
import { formatFileSize, formatDateShort } from '../../utils/helpers'
import { fileToBase64 } from './orderOptions'

const MAX_MB = 30

const FilesPanel = ({ orderId, onChanged }) => {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [note, setNote] = useState('')
  const inputRef = useRef(null)

  const load = async () => {
    setLoading(true)
    try {
      const r = await apiService.getFiles(orderId)
      setFiles(r.success ? r.files || [] : [])
    } catch { setFiles([]) } finally { setLoading(false) }
  }
  useEffect(() => { if (orderId) load() }, [orderId])

  const upload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (file.size > MAX_MB * 1024 * 1024) return toast.error(`Maksimal ${MAX_MB} MB per file`)
    setUploading(true)
    try {
      const data = await fileToBase64(file)
      const r = await apiService.uploadFile(orderId, file.name, data, file.type, note)
      if (r.success) { toast.success('File berhasil diupload'); setNote(''); await load(); onChanged?.() }
      else toast.error(r.message || 'Upload gagal')
    } catch (err) { toast.error(err.message || 'Upload gagal') } finally { setUploading(false) }
  }

  const remove = async (f) => {
    if (!window.confirm(`Hapus file "${f.file_name}"?`)) return
    const r = await apiService.deleteFile(f.file_id)
    if (r.success) { toast.success('File dihapus'); load() } else toast.error(r.message || 'Gagal menghapus')
  }

  const download = async (f) => {
    const r = await apiService.getDownloadUrl(f.file_id)
    if (r.success) window.open(r.downloadUrl, '_blank'); else toast.error(r.message || 'Gagal')
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
        <Input containerClassName="flex-1" label="Catatan versi (opsional)" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Mis. revisi bab 3" />
        <input ref={inputRef} type="file" className="hidden" onChange={upload} />
        <Button onClick={() => inputRef.current?.click()} loading={uploading} disabled={uploading}>
          <Upload className="w-4 h-4 mr-2" /> Upload file
        </Button>
      </div>
      {loading ? <LoadingSpinner className="py-6" /> : files.length === 0 ? (
        <p className="text-sm text-gray-500 py-4 text-center">Belum ada file.</p>
      ) : (
        <ul className="divide-y divide-gray-200 dark:divide-white/10 rounded-xl border border-gray-200 dark:border-white/10">
          {files.map((f) => (
            <li key={f.file_id} className="flex items-center gap-3 p-3">
              <FileText className="w-5 h-5 text-primary-600 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{f.file_name}</p>
                <p className="text-xs text-gray-500">v{f.version_number} · {formatFileSize(Number(f.file_size))} · {formatDateShort(f.uploaded_at)}{f.revision_note ? ` · ${f.revision_note}` : ''}</p>
              </div>
              <button onClick={() => download(f)} aria-label="Download" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-white/10"><Download className="w-4 h-4" /></button>
              <button onClick={() => remove(f)} aria-label="Hapus" className="p-2 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"><Trash2 className="w-4 h-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
export default FilesPanel
