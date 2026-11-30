import { useState, useEffect } from 'react'
import { Card, Select, LoadingSpinner } from '../../components/common'
import FilesPanel from '../../components/admin/FilesPanel'
import { apiService } from '../../services/api'

const FileManagement = () => {
  const [orders, setOrders] = useState([])
  const [orderId, setOrderId] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiService.getOrders({}).then((r) => { if (r.success) setOrders(r.orders || []) }).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner className="py-16" />
  const options = [{ value: '', label: 'Pilih pesanan…' }, ...orders.map((o) => ({ value: o.order_id, label: `${o.order_id} · ${o.customer_name} · ${o.service}` }))]

  return (
    <Card className="p-6 space-y-5">
      <Select label="Pesanan" value={orderId} onChange={(e) => setOrderId(e.target.value)} options={options} />
      {orderId ? <FilesPanel orderId={orderId} /> : <p className="text-sm text-gray-500">Pilih pesanan untuk melihat dan mengupload file hasil kerja.</p>}
    </Card>
  )
}

export default FileManagement
