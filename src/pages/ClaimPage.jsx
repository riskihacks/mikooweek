import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { CheckCircle, Download, AlertCircle } from 'lucide-react'
import MainLayout from '../components/layout/MainLayout'
import { Card, Input, Button, LoadingSpinner, Badge } from '../components/common'
import { apiService } from '../services/api'
import { formatDate, getFileIcon, formatFileSize } from '../utils/helpers'
import toast from 'react-hot-toast'

const ClaimPage = () => {
  const { orderId } = useParams()
  const navigate = useNavigate()
  
  const [order, setOrder] = useState(null)
  const [claimCode, setClaimCode] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [claimed, setClaimed] = useState(false)
  const [files, setFiles] = useState([])

  useEffect(() => {
    fetchOrderDetails()
  }, [orderId])

  const fetchOrderDetails = async () => {
    setLoading(true)
    try {
      const response = await apiService.getOrderById(orderId)
      
      if (response.data.success) {
        const orderData = response.data.order
        setOrder(orderData)
        
        // Check if already claimed
        if (orderData.claim_status === 'CLAIMED') {
          setClaimed(true)
          fetchFiles()
        }
      } else {
        toast.error('Pesanan tidak ditemukan')
        navigate('/cek-pesanan')
      }
    } catch (error) {
      console.error('Error fetching order:', error)
      toast.error('Gagal memuat data pesanan')
      navigate('/cek-pesanan')
    } finally {
      setLoading(false)
    }
  }

  const fetchFiles = async () => {
    try {
      const response = await apiService.getFiles(orderId)
      
      if (response.data.success) {
        setFiles(response.data.files || [])
      }
    } catch (error) {
      console.error('Error fetching files:', error)
    }
  }

  const handleClaimSubmit = async (e) => {
    e.preventDefault()
    
    if (!claimCode.trim()) {
      toast.error('Masukkan kode claim')
      return
    }

    setSubmitting(true)
    
    try {
      const response = await apiService.validateClaim(orderId, claimCode.trim())
      
      if (response.data.success) {
        setClaimed(true)
        setFiles(response.data.files || [])
        toast.success('Klaim berhasil! Anda dapat mengunduh file sekarang.')
      } else {
        toast.error(response.data.message || 'Kode claim tidak valid. Coba lagi atau hubungi admin.')
        setClaimCode('')
      }
    } catch (error) {
      console.error('Error validating claim:', error)
      toast.error('Gagal validasi kode. Coba lagi.')
      setClaimCode('')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDownload = async (file) => {
    try {
      toast.loading('Mempersiapkan download...')
      
      const response = await apiService.getDownloadUrl(file.file_id)
      
      toast.dismiss()
      
      if (response.data.success && response.data.downloadUrl) {
        window.open(response.data.downloadUrl, '_blank')
        toast.success('File berhasil diunduh!')
      } else {
        toast.error('Gagal mendapatkan link download')
      }
    } catch (error) {
      toast.dismiss()
      console.error('Error downloading file:', error)
      toast.error('Gagal mengunduh file')
    }
  }

  const handleDownloadAll = async () => {
    if (files.length === 0) return
    
    toast.loading('Mengunduh semua file...')
    
    for (const file of files) {
      await handleDownload(file)
      // Small delay between downloads
      await new Promise(resolve => setTimeout(resolve, 500))
    }
    
    toast.dismiss()
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <LoadingSpinner size="xl" />
        </div>
      </MainLayout>
    )
  }

  if (!order) {
    return (
      <MainLayout>
        <div className="min-h-screen flex items-center justify-center">
          <Card className="p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Pesanan Tidak Ditemukan
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Pesanan dengan ID tersebut tidak ditemukan
            </p>
            <Button onClick={() => navigate('/cek-pesanan')}>
              Kembali ke Cek Pesanan
            </Button>
          </Card>
        </div>
      </MainLayout>
    )
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-[#f4f7fb] dark:bg-[#0b1220] py-12">
        <div className="container mx-auto px-4 max-w-3xl">
          {!claimed ? (
            /* Claim Form */
            <>
              <div className="text-center mb-8">
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
                  Claim Pesanan
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Masukkan kode claim yang dikirim admin melalui WhatsApp
                </p>
              </div>

              {/* Order Info */}
              <Card className="p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Detail Pesanan
                </h2>
                <div className="space-y-2 text-gray-700 dark:text-gray-300">
                  <div className="flex justify-between">
                    <span className="font-medium">Order ID:</span>
                    <span>{order.order_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Layanan:</span>
                    <span>{order.service}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Status:</span>
                    <Badge variant={order.order_status}>{order.order_status}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Tanggal:</span>
                    <span>{formatDate(order.created_at)}</span>
                  </div>
                </div>
              </Card>

              {/* Claim Code Form */}
              <Card className="p-6">
                <form onSubmit={handleClaimSubmit} className="space-y-4">
                  <Input
                    label="Kode Claim"
                    placeholder="Contoh: 907JK7"
                    value={claimCode}
                    onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
                    disabled={submitting}
                    maxLength={6}
                    className="text-center text-2xl tracking-widest font-mono"
                    helperText="Masukkan kode 6 karakter yang diberikan admin"
                  />
                  
                  <Button
                    type="submit"
                    className="w-full"
                    loading={submitting}
                    disabled={submitting || claimCode.length !== 6}
                  >
                    Validasi Kode Claim
                  </Button>
                </form>
              </Card>

              {/* Info */}
              <Card className="mt-6 p-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-800 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 dark:text-blue-300 text-xl">ℹ️</span>
                    </div>
                  </div>
                  <div>
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                      Informasi Kode Claim
                    </h3>
                    <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
                      <li>Kode claim dikirim oleh admin melalui WhatsApp</li>
                      <li>Kode terdiri dari 6 karakter (huruf dan angka)</li>
                      <li>Kode bisa digunakan berkali-kali jika salah input</li>
                      <li>Hubungi admin jika tidak menerima kode atau kode tidak valid</li>
                    </ul>
                  </div>
                </div>
              </Card>
            </>
          ) : (
            /* Success & Download */
            <>
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 dark:bg-green-900 rounded-full mb-4">
                  <CheckCircle className="w-12 h-12 text-green-600 dark:text-green-400" />
                </div>
                <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
                  YEY! Pesanan Berhasil Di-Claim
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                  Terima kasih telah menggunakan layanan MIKOWEEKS
                </p>
              </div>

              {/* Order Summary */}
              <Card className="p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  Detail Pesanan
                </h2>
                <div className="space-y-2 text-gray-700 dark:text-gray-300">
                  <div className="flex justify-between">
                    <span className="font-medium">Order ID:</span>
                    <span>{order.order_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Nama:</span>
                    <span>{order.customer_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Layanan:</span>
                    <span>{order.service}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium">Status:</span>
                    <Badge variant="success">CLAIMED</Badge>
                  </div>
                </div>
              </Card>

              {/* Files */}
              <Card className="p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    File Tersedia ({files.length})
                  </h2>
                  {files.length > 1 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownloadAll}
                    >
                      Download Semua
                    </Button>
                  )}
                </div>

                {files.length === 0 ? (
                  <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                    Belum ada file yang tersedia
                  </p>
                ) : (
                  <div className="space-y-3">
                    {files.map((file, idx) => (
                      <div
                        key={file.file_id}
                        className="flex items-center justify-between p-4 bg-[#f4f7fb] dark:bg-white/10 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                      >
                        <div className="flex items-center gap-3 flex-grow min-w-0">
                          <span className="text-2xl flex-shrink-0">
                            {getFileIcon(file.file_name)}
                          </span>
                          <div className="min-w-0 flex-grow">
                            <p className="font-medium text-gray-900 dark:text-white truncate">
                              {file.file_name}
                              {files.length > 1 && idx === 0 && <span className="ml-2 px-2 py-0.5 rounded-md bg-accent text-ink text-xs font-bold">Terbaru</span>}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                              v{file.version_number} · {formatFileSize(file.file_size)}{file.revision_note ? ` · ${file.revision_note}` : ''}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleDownload(file)}
                          className="flex-shrink-0 ml-4"
                        >
                          <Download className="w-4 h-4 mr-1" />
                          Download
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  variant="outline"
                  onClick={() => navigate('/cek-pesanan')}
                  className="flex-1"
                >
                  Cek Pesanan Lain
                </Button>
                <Button
                  variant="primary"
                  onClick={() => navigate('/')}
                  className="flex-1"
                >
                  Kembali ke Beranda
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default ClaimPage
