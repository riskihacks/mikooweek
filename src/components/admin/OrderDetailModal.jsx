import { useState } from 'react'
import { Copy, KeyRound, MessageCircle, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Modal, Input, Select, Textarea, Button, Badge } from '../common'
import FilesPanel from './FilesPanel'
import { apiService } from '../../services/api'
import { copyToClipboard, getWhatsAppLink, formatDate } from '../../utils/helpers'
import { ORDER_STATUS_OPTIONS, PAYMENT_OPTIONS, SERVICE_OPTIONS, getCurrentAdmin } from './orderOptions'

const OrderDetailModal = ({ order, onClose, onChanged }) => {
  const isOwner = getCurrentAdmin().role === 'OWNER'
  const [form, setForm] = useState({
    customer_name: order.customer_name || '', whatsapp: String(order.whatsapp || ''), service: order.service || '',
    notes: order.notes || '', payment_status: order.payment_status, order_status: order.order_status,
  })
  const [saving, setSaving] = useState(false)
  const [claim, setClaim] = useState(null)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const canClaim = ['SELESAI', 'SIAP DI-CLAIM'].includes(order.order_status) && order.payment_status === 'PAID'

  const save = async () => {
    setSaving(true)
    try {
      const r = await apiService.updateOrder(order.order_id, form)
      if (r.success) { toast.success('Pesanan diperbarui'); onChanged(); onClose() } else toast.error(r.message || 'Gagal menyimpan')
    } catch (e) { toast.error(e.message) } finally { setSaving(false) }
  }

  const generate = async () => {
    const r = await apiService.generateClaimCode(order.order_id)
    if (r.success) {
      setClaim(r)
      if (r.warning) toast(r.warning, { icon: '⚠️' })
      onChanged()
    } else toast.error(r.message || 'Gagal membuat kode')
  }

  const waText = claim ? `Halo ${order.customer_name}, ${order.claim_status === 'CLAIMED' ? 'revisi' : 'pesanan'} ${order.service} sudah selesai.\n\nUSER ID: ${order.user_id}\nKode claim: ${claim.claimCode}\n\nCek di website, menu Cek Pesanan.` : ''

  const remove = async () => {
    if (!window.confirm(`Hapus pesanan ${order.order_id} secara permanen?`)) return
    const r = await apiService.deleteOrder(order.order_id)
    if (r.success) { toast.success('Pesanan dihapus'); onChanged(); onClose() } else toast.error(r.message || 'Gagal menghapus')
  }

  return (
    <Modal isOpen onClose={onClose} title={`${order.order_id} · USER ID ${order.user_id}`} size="lg">
      <div className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <Input label="Nama pelanggan" value={form.customer_name} onChange={set('customer_name')} />
          <Input label="WhatsApp" value={form.whatsapp} onChange={set('whatsapp')} />
          <Select label="Layanan" value={form.service} onChange={set('service')} options={SERVICE_OPTIONS.some((o) => o.value === form.service) ? SERVICE_OPTIONS : [{ value: form.service, label: form.service }, ...SERVICE_OPTIONS]} />
          <Select label="Status pesanan" value={form.order_status} onChange={set('order_status')} options={ORDER_STATUS_OPTIONS} />
          <Select label="Pembayaran" value={form.payment_status} onChange={set('payment_status')} options={PAYMENT_OPTIONS} />
          <div className="flex items-end gap-2 flex-wrap text-sm text-gray-500">
            <Badge variant={order.claim_status === 'CLAIMED' ? 'SELESAI' : 'default'} size="sm">Claim: {order.claim_status}</Badge>
            <span>Dibuat {formatDate(order.created_at)}</span>
          </div>
        </div>
        <Textarea label="Catatan (tampil ke pelanggan)" value={form.notes} onChange={set('notes')} rows={3} />
        <div className="flex flex-wrap gap-2">
          <Button onClick={save} loading={saving} disabled={saving}>Simpan perubahan</Button>
          <Button variant="outline" onClick={() => window.open(getWhatsAppLink(form.whatsapp), '_blank')}><MessageCircle className="w-4 h-4 mr-2" />Chat pelanggan</Button>
          {isOwner && <Button variant="danger" onClick={remove}><Trash2 className="w-4 h-4 mr-2" />Hapus</Button>}
        </div>

        <section className="space-y-3 pt-4 border-t border-gray-200 dark:border-white/10">
          <h3 className="font-bold text-lg">File hasil</h3>
          <FilesPanel orderId={order.order_id} />
        </section>

        <section className="space-y-3 pt-4 border-t border-gray-200 dark:border-white/10">
          <h3 className="font-bold text-lg">Kode claim</h3>
          {order.claim_status === 'CLAIMED' && !canClaim ? (
            <div className="text-sm space-y-1">
              <p className="text-green-700 dark:text-green-400">Pesanan sudah di-claim pelanggan.</p>
              <p className="text-gray-500">Kirim revisi: ubah status ke REVISI, upload file versi baru, ubah status ke SELESAI, lalu buat kode claim baru di sini.</p>
            </div>
          ) : !canClaim ? <p className="text-sm text-gray-500">Kode claim bisa dibuat setelah status SELESAI dan pembayaran PAID (simpan perubahan dulu).</p>
            : (
              <>
                <Button onClick={generate}><KeyRound className="w-4 h-4 mr-2" />{claim ? 'Buat ulang kode' : order.claim_status === 'CLAIMED' ? 'Buat kode claim baru (kirim revisi)' : 'Buat kode claim'}</Button>
                {claim && (
                  <div className="rounded-xl bg-primary-50 dark:bg-white/5 p-4 space-y-3">
                    <p className="text-sm">Kode claim (hanya tampil sekarang):</p>
                    <p className="font-display text-4xl font-extrabold tracking-[.25em]">{claim.claimCode}</p>
                    <div className="flex gap-2 flex-wrap">
                      <Button size="sm" variant="outline" onClick={async () => { await copyToClipboard(claim.claimCode); toast.success('Kode disalin') }}><Copy className="w-4 h-4 mr-2" />Salin kode</Button>
                      <Button size="sm" onClick={() => window.open(getWhatsAppLink(form.whatsapp, waText), '_blank')}><MessageCircle className="w-4 h-4 mr-2" />Kirim via WhatsApp</Button>
                    </div>
                  </div>
                )}
              </>
            )}
        </section>
      </div>
    </Modal>
  )
}
export default OrderDetailModal
