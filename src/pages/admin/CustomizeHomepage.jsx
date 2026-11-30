import { useState, useEffect } from 'react'
import { Image, Type, RotateCcw, Upload, X } from 'lucide-react'
import { Card, Button, Input, Textarea, LoadingSpinner } from '../../components/common'
import { apiService } from '../../services/api'
import toast from 'react-hot-toast'
import { clearSiteSettingsCache } from '../../hooks/useSiteSettings'

const DEFAULT_TEXTS = {
  hero_title: 'Dokumen beres,\nprogres terlihat.',
  hero_subtitle: 'Pesan laporan, CV, skripsi, atau desain lewat WhatsApp. Pantau pengerjaannya langsung di website dengan USER ID, lalu download hasilnya.',
  services_title: 'Yang bisa kami kerjakan',
  services_subtitle: 'Dari tugas kuliah sampai berkas melamar kerja.',
  steps_title: 'Empat langkah dari pesan sampai file',
  faq_title: 'Pertanyaan umum',
  cta_title: 'Ada dokumen yang perlu dikerjakan?',
  cta_subtitle: 'Konsultasi dulu gratis lewat WhatsApp.'
}

const CustomizeHomepage = () => {
  const [texts, setTexts] = useState(DEFAULT_TEXTS)
  const [bgImage, setBgImage] = useState('')
  const [logo, setLogo] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingBg, setUploadingBg] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const r = await apiService.getSettings()
      if (r.success) {
        const s = r.settings
        setTexts({
          hero_title: s.hero_title || DEFAULT_TEXTS.hero_title,
          hero_subtitle: s.hero_subtitle || DEFAULT_TEXTS.hero_subtitle,
          services_title: s.services_title || DEFAULT_TEXTS.services_title,
          services_subtitle: s.services_subtitle || DEFAULT_TEXTS.services_subtitle,
          steps_title: s.steps_title || DEFAULT_TEXTS.steps_title,
          faq_title: s.faq_title || DEFAULT_TEXTS.faq_title,
          cta_title: s.cta_title || DEFAULT_TEXTS.cta_title,
          cta_subtitle: s.cta_subtitle || DEFAULT_TEXTS.cta_subtitle
        })
        setBgImage(s.custom_background || '')
        setLogo(s.custom_logo || '')
      }
    } catch (error) {
      console.error('Error fetching settings:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveTexts = async () => {
    setSaving(true)
    try {
      const r = await apiService.updateSettings(texts)
      if (r.success) {
        clearSiteSettingsCache()
        toast.success('Teks beranda berhasil disimpan')
      } else {
        toast.error('Gagal menyimpan')
      }
    } catch (error) {
      toast.error('Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  const resetTexts = () => {
    if (!confirm('Reset semua teks ke default?')) return
    setTexts(DEFAULT_TEXTS)
    toast.success('Teks direset ke default (klik Simpan untuk menyimpan)')
  }

  const handleBgUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    if (!file.type.startsWith('image/')) {
      toast.error('File harus format gambar')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran gambar maksimal 5MB')
      return
    }

    setUploadingBg(true)
    try {
      const reader = new FileReader()
      reader.onload = async (evt) => {
        const base64 = evt.target.result
        const r = await apiService.updateSettings({ custom_background: base64 })
        if (r.success) {
          setBgImage(base64)
          clearSiteSettingsCache()
          toast.success('Background berhasil diupload')
        } else {
          toast.error('Gagal upload background')
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      toast.error('Gagal upload background')
    } finally {
      setUploadingBg(false)
    }
  }

  const handleLogoUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    if (!file.type.startsWith('image/')) {
      toast.error('File harus format gambar')
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran logo maksimal 2MB')
      return
    }

    setUploadingLogo(true)
    try {
      const reader = new FileReader()
      reader.onload = async (evt) => {
        const base64 = evt.target.result
        const r = await apiService.updateSettings({ custom_logo: base64 })
        if (r.success) {
          setLogo(base64)
          clearSiteSettingsCache()
          toast.success('Logo berhasil diupload')
        } else {
          toast.error('Gagal upload logo')
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      toast.error('Gagal upload logo')
    } finally {
      setUploadingLogo(false)
    }
  }

  const resetBg = async () => {
    if (!confirm('Reset background ke default?')) return
    const r = await apiService.updateSettings({ custom_background: '' })
    if (r.success) {
      setBgImage('')
      clearSiteSettingsCache()
      toast.success('Background direset ke default')
    }
  }

  const resetLogo = async () => {
    if (!confirm('Reset logo ke default?')) return
    const r = await apiService.updateSettings({ custom_logo: '' })
    if (r.success) {
      setLogo('')
      clearSiteSettingsCache()
      toast.success('Logo direset ke default')
    }
  }

  if (loading) return <LoadingSpinner className="py-16" />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Customize Beranda</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">
          Ubah tampilan, teks, background, dan logo beranda
        </p>
      </div>

      {/* Background & Logo */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Background */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Image className="w-5 h-5" />
              Custom Background
            </h3>
            {bgImage && (
              <Button size="sm" variant="outline" onClick={resetBg}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            )}
          </div>

          {bgImage ? (
            <div className="space-y-3">
              <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-white/10">
                <img src={bgImage} alt="Custom background" className="w-full h-40 object-cover" />
              </div>
              <label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleBgUpload}
                  className="hidden"
                  disabled={uploadingBg}
                />
                <Button variant="outline" className="w-full" disabled={uploadingBg}>
                  <Upload className="w-4 h-4 mr-2" />
                  {uploadingBg ? 'Uploading...' : 'Ganti Background'}
                </Button>
              </label>
            </div>
          ) : (
            <label>
              <input
                type="file"
                accept="image/*"
                onChange={handleBgUpload}
                className="hidden"
                disabled={uploadingBg}
              />
              <div className="border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl p-8 text-center hover:border-primary-500 transition-colors cursor-pointer">
                {uploadingBg ? (
                  <LoadingSpinner />
                ) : (
                  <>
                    <Upload className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <p className="font-semibold">Upload Background</p>
                    <p className="text-sm text-gray-500 mt-1">Max 5MB</p>
                  </>
                )}
              </div>
            </label>
          )}
        </Card>

        {/* Logo */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Image className="w-5 h-5" />
              Custom Logo
            </h3>
            {logo && (
              <Button size="sm" variant="outline" onClick={resetLogo}>
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            )}
          </div>

          {logo ? (
            <div className="space-y-3">
              <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-white/10 bg-white dark:bg-black/20 p-4 flex items-center justify-center">
                <img src={logo} alt="Custom logo" className="max-h-32 object-contain" />
              </div>
              <label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  disabled={uploadingLogo}
                />
                <Button variant="outline" className="w-full" disabled={uploadingLogo}>
                  <Upload className="w-4 h-4 mr-2" />
                  {uploadingLogo ? 'Uploading...' : 'Ganti Logo'}
                </Button>
              </label>
            </div>
          ) : (
            <label>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
                disabled={uploadingLogo}
              />
              <div className="border-2 border-dashed border-gray-300 dark:border-white/10 rounded-xl p-8 text-center hover:border-primary-500 transition-colors cursor-pointer">
                {uploadingLogo ? (
                  <LoadingSpinner />
                ) : (
                  <>
                    <Upload className="w-12 h-12 mx-auto mb-3 text-gray-400" />
                    <p className="font-semibold">Upload Logo</p>
                    <p className="text-sm text-gray-500 mt-1">Max 2MB</p>
                  </>
                )}
              </div>
            </label>
          )}
        </Card>
      </div>

      {/* Custom Text */}
      <Card className="p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Type className="w-5 h-5" />
            Custom Teks Beranda
          </h3>
          <Button size="sm" variant="outline" onClick={resetTexts}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Reset Semua Teks
          </Button>
        </div>

        <div className="space-y-4">
          <Textarea
            label="Hero - Judul Utama"
            value={texts.hero_title}
            onChange={(e) => setTexts({ ...texts, hero_title: e.target.value })}
            rows={2}
            helperText="Gunakan \n untuk baris baru"
          />
          
          <Textarea
            label="Hero - Subtitle"
            value={texts.hero_subtitle}
            onChange={(e) => setTexts({ ...texts, hero_subtitle: e.target.value })}
            rows={3}
          />
          
          <Input
            label="Section Layanan - Judul"
            value={texts.services_title}
            onChange={(e) => setTexts({ ...texts, services_title: e.target.value })}
          />
          
          <Input
            label="Section Layanan - Subtitle"
            value={texts.services_subtitle}
            onChange={(e) => setTexts({ ...texts, services_subtitle: e.target.value })}
          />
          
          <Input
            label="Section Cara Kerja - Judul"
            value={texts.steps_title}
            onChange={(e) => setTexts({ ...texts, steps_title: e.target.value })}
          />
          
          <Input
            label="Section FAQ - Judul"
            value={texts.faq_title}
            onChange={(e) => setTexts({ ...texts, faq_title: e.target.value })}
          />
          
          <Input
            label="Section CTA - Judul"
            value={texts.cta_title}
            onChange={(e) => setTexts({ ...texts, cta_title: e.target.value })}
          />
          
          <Input
            label="Section CTA - Subtitle"
            value={texts.cta_subtitle}
            onChange={(e) => setTexts({ ...texts, cta_subtitle: e.target.value })}
          />
        </div>

        <Button onClick={saveTexts} loading={saving} disabled={saving} className="w-full md:w-auto">
          Simpan Semua Teks
        </Button>
      </Card>
    </div>
  )
}

export default CustomizeHomepage
