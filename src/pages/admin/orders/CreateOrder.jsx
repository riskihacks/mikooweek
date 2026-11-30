import { useState } from 'react'
import { Card, Input, Select, Textarea, Button } from '../../../components/common'
import { apiService } from '../../../services/api'
import { generateUserId } from '../../../utils/helpers'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const CreateOrder = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    customer_name: '',
    user_id: generateUserId(),
    whatsapp: '',
    service: '',
    notes: '',
    payment_status: 'UNPAID',
    order_status: 'MENUNGGU',
  })

  const serviceOptions = [
    { value: '', label: 'Pilih Layanan', disabled: true },
    { value: 'Laporan PKL', label: 'Laporan PKL' },
    { value: 'CV / Resume', label: 'CV / Resume' },
    { value: 'Skripsi / Makalah', label: 'Skripsi / Makalah' },
    { value: 'Proposal', label: 'Proposal' },
    { value: 'Presentasi PPT', label: 'Presentasi PPT' },
    { value: 'Jasa Pengetikan', label: 'Jasa Pengetikan' },
    { value: 'Desain Grafis', label: 'Desain Grafis' },
    { value: 'Lainnya', label: 'Lainnya' },
  ]

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.customer_name || !formData.whatsapp || !formData.service) {
      toast.error('Mohon lengkapi data wajib')
      return
    }

    setLoading(true)
    
    try {
      const response = await apiService.createOrder(formData)
      
      if (response.data.success) {
        toast.success('Pesanan berhasil dibuat!')
        navigate('/doni/admin/orders')
      } else {
        toast.error(response.data.message || 'Gagal membuat pesanan')
      }
    } catch (error) {
      console.error('Error creating order:', error)
      toast.error('Terjadi kesalahan saat membuat pesanan')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
        Tambah Pesanan Baru
      </h1>
      
      <Card className="p-6 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Nama Pelanggan"
            value={formData.customer_name}
            onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
            required
          />

          <Input
            label="USER ID"
            value={formData.user_id}
            disabled
            helperText="USER ID otomatis di-generate. Berikan kode ini kepada pelanggan."
          />

          <Input
            label="Nomor WhatsApp"
            type="tel"
            value={formData.whatsapp}
            onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
            placeholder="Contoh: 081234567890"
            required
          />

          <Select
            label="Jenis Layanan"
            options={serviceOptions}
            value={formData.service}
            onChange={(e) => setFormData({ ...formData, service: e.target.value })}
            required
          />

          <Textarea
            label="Catatan Pesanan"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            rows={4}
            placeholder="Deskripsi pesanan, detail pekerjaan, deadline, dll."
          />

          <Select
            label="Status Pembayaran"
            options={[
              { value: 'UNPAID', label: 'Belum Dibayar' },
              { value: 'PAID', label: 'Sudah Dibayar' },
            ]}
            value={formData.payment_status}
            onChange={(e) => setFormData({ ...formData, payment_status: e.target.value })}
          />

          <Select
            label="Status Pesanan"
            options={[
              { value: 'MENUNGGU', label: 'Menunggu' },
              { value: 'DIPROSES', label: 'Diproses' },
              { value: 'REVISI', label: 'Revisi' },
              { value: 'SELESAI', label: 'Selesai' },
            ]}
            value={formData.order_status}
            onChange={(e) => setFormData({ ...formData, order_status: e.target.value })}
          />

          <div className="flex gap-4">
            <Button
              type="submit"
              loading={loading}
              disabled={loading}
              className="flex-1"
            >
              Simpan Pesanan
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/doni/admin/orders')}
              disabled={loading}
            >
              Batal
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}

export default CreateOrder
