import { useState, useEffect } from 'react'
import { Music, Upload, X, Volume2, VolumeX } from 'lucide-react'
import { Card, Button, LoadingSpinner } from '../common'
import { apiService } from '../../services/api'
import toast from 'react-hot-toast'

const MusicUploader = () => {
  const [music, setMusic] = useState(null)
  const [musicName, setMusicName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [enabled, setEnabled] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchMusicSettings()
  }, [])

  const fetchMusicSettings = async () => {
    try {
      const r = await apiService.getSettings()
      if (r.success) {
        setMusic(r.settings.background_music_url || null)
        setMusicName(r.settings.background_music_name || '')
        setEnabled(r.settings.background_music_enabled === 'true')
      }
    } catch (error) {
      console.error('Error fetching music settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    if (!file.type.startsWith('audio/')) {
      toast.error('File harus format audio (MP3, WAV, dll)')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 10MB')
      return
    }

    setUploading(true)
    try {
      const reader = new FileReader()
      reader.onload = async (evt) => {
        const base64 = evt.target.result
        const r = await apiService.updateSettings({
          background_music_url: base64,
          background_music_name: file.name,
          background_music_enabled: 'true'
        })
        if (r.success) {
          setMusic(base64)
          setMusicName(file.name)
          setEnabled(true)
          toast.success('Music berhasil diupload dan diaktifkan')
        } else {
          toast.error('Gagal upload music')
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      toast.error('Gagal upload music')
    } finally {
      setUploading(false)
    }
  }

  const toggleMusic = async () => {
    const newState = !enabled
    const r = await apiService.updateSettings({
      background_music_enabled: String(newState)
    })
    if (r.success) {
      setEnabled(newState)
      toast.success(`Music ${newState ? 'diaktifkan' : 'dinonaktifkan'}`)
    }
  }

  const removeMusic = async () => {
    if (!confirm('Hapus background music?')) return
    const r = await apiService.updateSettings({
      background_music_url: '',
      background_music_name: '',
      background_music_enabled: 'false'
    })
    if (r.success) {
      setMusic(null)
      setMusicName('')
      setEnabled(false)
      toast.success('Music dihapus')
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <Card className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Music className="w-5 h-5" />
            Background Music Beranda
          </h3>
          <p className="text-sm text-gray-500 mt-1">Music akan autoplay saat visitor buka beranda</p>
        </div>
        {music && (
          <Button
            size="sm"
            variant={enabled ? 'primary' : 'outline'}
            onClick={toggleMusic}
          >
            {enabled ? <Volume2 className="w-4 h-4 mr-2" /> : <VolumeX className="w-4 h-4 mr-2" />}
            {enabled ? 'ON' : 'OFF'}
          </Button>
        )}
      </div>

      {music ? (
        <div className="space-y-3">
          <div className="rounded-xl bg-[#f4f7fb] dark:bg-white/5 p-4">
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
              File: <span className="font-semibold text-gray-900 dark:text-white">{musicName}</span>
            </p>
            <audio src={music} controls className="w-full" />
          </div>
          
          <div className="flex gap-2">
            <label className="flex-1">
              <input
                type="file"
                accept="audio/*"
                onChange={handleUpload}
                className="hidden"
                disabled={uploading}
              />
              <Button variant="outline" className="w-full" disabled={uploading}>
                <Upload className="w-4 h-4 mr-2" />
                {uploading ? 'Uploading...' : 'Ganti Music'}
              </Button>
            </label>
            <Button variant="danger" onClick={removeMusic}>
              <X className="w-4 h-4 mr-2" />
              Hapus
            </Button>
          </div>
        </div>
      ) : (
        <div>
          <label className="block">
            <input
              type="file"
              accept="audio/*"
              onChange={handleUpload}
              className="hidden"
              disabled={uploading}
            />
            <div className="border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl p-8 text-center hover:border-primary-500 transition-colors cursor-pointer">
              {uploading ? (
                <LoadingSpinner />
              ) : (
                <>
                  <Upload className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                  <p className="font-semibold text-gray-900 dark:text-white mb-1">
                    Upload Music (MP3)
                  </p>
                  <p className="text-sm text-gray-500">
                    Klik untuk pilih file atau drag & drop (Max 10MB)
                  </p>
                </>
              )}
            </div>
          </label>
        </div>
      )}

      <div className="rounded-xl bg-blue-50 dark:bg-blue-900/20 p-4 text-sm">
        <p className="font-semibold text-blue-900 dark:text-blue-100 mb-1">Info:</p>
        <ul className="space-y-1 text-blue-800 dark:text-blue-200 text-sm">
          <li>• Format: MP3, WAV, OGG</li>
          <li>• Ukuran maksimal: 10MB</li>
          <li>• Music akan autoplay saat beranda dibuka (dengan volume rendah)</li>
          <li>• Visitor bisa pause/play sendiri</li>
        </ul>
      </div>
    </Card>
  )
}

export default MusicUploader
