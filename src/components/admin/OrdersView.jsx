import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Search, Plus, Package } from 'lucide-react'
import toast from 'react-hot-toast'
import { Card, Badge, Button, LoadingSpinner, EmptyState } from '../common'
import OrderDetailModal from './OrderDetailModal'
import { apiService } from '../../services/api'
import { formatDateShort } from '../../utils/helpers'
import { ORDER_STATUS_OPTIONS } from './orderOptions'

const selectCls = 'px-3 py-2 rounded-xl bg-white dark:bg-[#111a2e] border border-gray-200 dark:border-white/10 text-sm font-semibold'

const OrdersView = ({ title, status: fixedStatus, onlyClaimable = false }) => {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [payment, setPayment] = useState('')
  const [selected, setSelected] = useState(null)

  const load = useCallback(async () => {
    try {
      const r = await apiService.getOrders({ status: fixedStatus || statusFilter, paymentStatus: payment, search })
      if (r.success) setOrders(r.orders || []); else toast.error(r.message || 'Gagal memuat pesanan')
    } catch (e) { toast.error(e.message || 'Gagal memuat pesanan') } finally { setLoading(false) }
  }, [fixedStatus, statusFilter, payment, search])

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t) }, [load])

  const quickStatus = async (o, value) => {
    const r = await apiService.updateOrder(o.order_id, { order_status: value })
    if (r.success) { toast.success('Status diperbarui'); load() } else toast.error(r.message || 'Gagal')
  }

  const rows = onlyClaimable ? orders.filter((o) => o.claim_status !== 'CLAIMED') : orders

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-gray-600 dark:text-gray-400">{rows.length} pesanan</p>
        <Link to="/doni/admin/orders/create"><Button size="sm"><Plus className="w-4 h-4 mr-1" />Tambah pesanan</Button></Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama, ID, USER ID, layanan" aria-label="Cari pesanan"
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-[#111a2e] border border-gray-200 dark:border-white/10 text-sm" />
        </div>
        {!fixedStatus && (
          <select className={selectCls} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} aria-label="Filter status">
            <option value="">Semua status</option>
            {ORDER_STATUS_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )}
        <select className={selectCls} value={payment} onChange={(e) => setPayment(e.target.value)} aria-label="Filter pembayaran">
          <option value="">Semua pembayaran</option>
          <option value="PAID">PAID</option>
          <option value="UNPAID">UNPAID</option>
        </select>
      </div>

      {loading ? <LoadingSpinner className="py-16" /> : rows.length === 0 ? (
        <Card><EmptyState icon={Package} title="Tidak ada pesanan" description="Belum ada pesanan yang cocok dengan filter ini." /></Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-white/5 text-left text-gray-500">
                <tr>{['Pesanan', 'USER ID', 'Status', 'Bayar', 'Claim', 'Dibuat', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-white/10">
                {rows.map((o) => (
                  <tr key={o.order_id} className="hover:bg-gray-50 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{o.customer_name}</p>
                      <p className="text-xs text-gray-500">{o.order_id} · {o.service}</p>
                    </td>
                    <td className="px-4 py-3 font-display font-bold">{o.user_id}</td>
                    <td className="px-4 py-3">
                      <select value={o.order_status} onChange={(e) => quickStatus(o, e.target.value)} aria-label="Ubah status" className={`${selectCls} !py-1`}>
                        {ORDER_STATUS_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3"><Badge variant={o.payment_status} size="sm">{o.payment_status}</Badge></td>
                    <td className="px-4 py-3 text-xs">{o.claim_status}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-gray-500">{formatDateShort(o.created_at)}</td>
                    <td className="px-4 py-3 text-right"><Button size="sm" variant="outline" onClick={() => setSelected(o)}>Detail</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {selected && <OrderDetailModal order={selected} onClose={() => setSelected(null)} onChanged={load} />}
    </div>
  )
}
export default OrdersView
