import { Info } from 'lucide-react'
import OrdersView from '../../components/admin/OrdersView'

const ClaimManagement = () => (
  <div className="space-y-4">
    <p className="flex gap-2 items-start text-sm rounded-xl bg-primary-50 dark:bg-white/5 p-4">
      <Info className="w-5 h-5 shrink-0 text-primary-600" />
      Pesanan yang sudah selesai dan belum di-claim. Buka Detail, pastikan status SELESAI dan pembayaran PAID, lalu klik "Buat kode claim" dan kirim ke pelanggan.
    </p>
    <OrdersView title="Claim" status="SELESAI" onlyClaimable />
  </div>
)

export default ClaimManagement
