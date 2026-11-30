import { useState, useEffect } from 'react'
import { Receipt, Upload, Trash2, Download, Search, Calendar } from 'lucide-react'
import { Card, Button, Input, LoadingSpinner, EmptyState } from '../../components/common'
import { apiService } from '../../services/api'
import toast from 'react-hot-toast'
import { formatDate } from '../../utils/helpers'

const PaymentProofs = () => {
  const [proofs, setProofs] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProof, setSelectedProof] = useState(null)

  useEffect(() => {
    fetchProofs()
  }, [])

  const fetchProofs = async () => {
    try {
      const r = await apiService.getSettings()
      if (r.success) {
        const proofsData = r.settings.payment_proofs ? JSON.parse(r.settings.payment_proofs) : []
        setProofs(proofsData.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)))
      }
    } catch (error) {
      console.error('Error fetching proofs:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveProofs = async (updatedProofs) => {
    try {
      const r = await apiService.updateSettings({
        payment_proofs: JSON.stringify(updatedProofs)
      })
      if (r.success) {
        setProofs(updatedProofs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt)))
        return true
      }
      return false
    } catch (error) {
      console.error('Error saving proofs:', error)
      return false
    }
  }

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('File harus berupa gambar')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Ukuran file maksimal 5MB')
      return
    }

    setUploading(true)
    try {
      const reader = new FileReader()
      reader.onload = async (evt) => {
        const base64 = evt.target.result

        const newProof = {
          id: Date.now().toString(),
          fileName: file.name,
          fileData: base64,
          orderId: '',
          customerName: '',
          amount: '',
          notes: '',
          uploadedAt: new Date().toISOString()
        }

        const updated = [newProof, ...proofs]
        if (await saveProofs(updated)) {
          toast.success('Bukti transfer berhasil diupload')
          e.target.value = '' // Reset input
        } else {
          toast.error('Gagal upload bukti transfer')
        }
      }
      reader.readAsDataURL(file)
    } catch (error) {
      toast.error('Gagal upload file')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus bukti transfer ini?')) return

    const updated = proofs.filter(proof => proof.id !== id)
    if (await saveProofs(updated)) {
      toast.success('Bukti transfer berhasil dihapus')
      if (selectedProof?.id === id) {
        setSelectedProof(null)
      }
    } else {
      toast.error('Gagal menghapus bukti transfer')
    }
  }

  const handleUpdateInfo = async (id, field, value) => {
    const updated = proofs.map(proof =>
      proof.id === id ? { ...proof, [field]: value } : proof
    )
    await saveProofs(updated)
  }

  const downloadImage = (proof) => {
    const link = document.createElement('a')
    link.href = proof.fileData
    link.download = proof.fileName
    link.click()
  }

  const filteredProofs = proofs.filter(proof =>
    proof.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    proof.orderId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    proof.customerName?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading) return <LoadingSpinner className="py-16" />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Receipt className="w-8 h-8" />
            Bukti Transfer
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Riwayat screenshot bukti pembayaran dari client
          </p>
        </div>
        <label>
          <input
            type="file"
            accept="image/*"
            onChange={handleUpload}
            className="hidden"
            disabled={uploading}
          />
          <Button disabled={uploading}>
            <Upload className="w-4 h-4 mr-2" />
            {uploading ? 'Uploading...' : 'Upload Bukti'}
          </Button>
        </label>
      </div>

      {/* Search */}
      {proofs.length > 0 && (
        <Card className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Cari berdasarkan nama file, Order ID, atau nama customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </Card>
      )}

      {filteredProofs.length === 0 ? (
        <EmptyState
          icon={Receipt}
          title={searchQuery ? 'Tidak ada hasil' : 'Belum ada bukti transfer'}
          description={searchQuery ? 'Coba kata kunci lain' : 'Upload bukti transfer pertama Anda'}
          action={
            !searchQuery && (
              <label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  className="hidden"
                  disabled={uploading}
                />
                <Button disabled={uploading}>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Bukti Transfer
                </Button>
              </label>
            )
          }
        />
      ) : (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* List */}
          <div className="space-y-3 max-h-[800px] overflow-y-auto">
            {filteredProofs.map((proof) => (
              <Card
                key={proof.id}
                className={`p-4 cursor-pointer transition-all ${
                  selectedProof?.id === proof.id
                    ? 'border-primary-500 border-2'
                    : 'hover:border-primary-300'
                }`}
                onClick={() => setSelectedProof(proof)}
              >
                <div className="flex gap-3">
                  <div className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 dark:bg-white/5 shrink-0">
                    <img
                      src={proof.fileData}
                      alt={proof.fileName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{proof.fileName}</p>
                    {proof.customerName && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
                        {proof.customerName}
                      </p>
                    )}
                    {proof.orderId && (
                      <p className="text-xs text-gray-500 truncate">
                        Order: {proof.orderId}
                      </p>
                    )}
                    {proof.amount && (
                      <p className="text-sm font-semibold text-primary-600 dark:text-accent mt-1">
                        {proof.amount}
                      </p>
                    )}
                    <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDate(proof.uploadedAt)}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Detail */}
          {selectedProof && (
            <Card className="p-6 space-y-4 sticky top-4 max-h-[800px] overflow-y-auto">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg">Detail Bukti Transfer</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => downloadImage(selectedProof)}
                    className="p-2 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 text-primary-600"
                    title="Download"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(selectedProof.id)}
                    className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-white/10">
                <img
                  src={selectedProof.fileData}
                  alt={selectedProof.fileName}
                  className="w-full"
                />
              </div>

              <div className="space-y-3">
                <Input
                  label="Order ID (opsional)"
                  value={selectedProof.orderId || ''}
                  onChange={(e) => handleUpdateInfo(selectedProof.id, 'orderId', e.target.value)}
                  placeholder="Contoh: ORD-00123"
                />
                <Input
                  label="Nama Customer (opsional)"
                  value={selectedProof.customerName || ''}
                  onChange={(e) => handleUpdateInfo(selectedProof.id, 'customerName', e.target.value)}
                  placeholder="Contoh: John Doe"
                />
                <Input
                  label="Jumlah Transfer (opsional)"
                  value={selectedProof.amount || ''}
                  onChange={(e) => handleUpdateInfo(selectedProof.id, 'amount', e.target.value)}
                  placeholder="Contoh: Rp 150.000"
                />
                <Input
                  label="Catatan (opsional)"
                  value={selectedProof.notes || ''}
                  onChange={(e) => handleUpdateInfo(selectedProof.id, 'notes', e.target.value)}
                  placeholder="Catatan tambahan"
                />
              </div>

              <div className="pt-3 border-t border-gray-200 dark:border-white/10 text-xs text-gray-500">
                <p>Diupload: {formatDate(selectedProof.uploadedAt)}</p>
                <p className="mt-1">File: {selectedProof.fileName}</p>
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Stats */}
      {proofs.length > 0 && (
        <Card className="p-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Total: <span className="font-bold text-gray-900 dark:text-white">{proofs.length}</span> bukti transfer tersimpan
          </p>
        </Card>
      )}
    </div>
  )
}

export default PaymentProofs
