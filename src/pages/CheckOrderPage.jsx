import { useState } from 'react'
import { Search, Package, Check, X, ShieldCheck, MessageCircle, KeyRound } from 'lucide-react'
import MainLayout from '../components/layout/MainLayout'
import { Card, Button, Badge, EmptyState, LoadingSpinner } from '../components/common'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { apiService } from '../services/api'
import { formatDateShort } from '../utils/helpers'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const STEPS = ['Menunggu', 'Diproses', 'Selesai']
const stepIndex = (s) =>
  ({ MENUNGGU: 0, DIPROSES: 1, REVISI: 1, SELESAI: 2, 'SIAP DI-CLAIM': 2 }[s] ?? -1)

const Stepper = ({ status }) => {
  const idx = stepIndex(status)
  if (status === 'DIBATALKAN')
    return (
      <div className="flex items-center gap-2 text-red-600 dark:text-red-400 font-semibold">
        <X className="w-5 h-5" /> Pesanan dibatalkan
      </div>
    )
  return (
    <div className="flex items-center">
      {STEPS.map((label, i) => (
        <div key={label} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center gap-1.5">
            <span
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
                i <= idx ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-white/10 text-gray-500'
              } ${i === idx && idx < 2 ? 'ring-4 ring-primary-600/20' : ''}`}
            >
              {i < idx || idx === 2 ? <Check className="w-4 h-4" /> : i + 1}
            </span>
            <span className={`text-xs font-semibold ${i <= idx ? '' : 'text-gray-500'}`}>
              {status === 'REVISI' && i === 1 ? 'Revisi' : label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <span className={`flex-1 h-0.5 mx-2 mb-5 rounded ${i < idx ? 'bg-primary-600' : 'bg-gray-200 dark:bg-white/10'}`} />
          )}
        </div>
      ))}
    </div>
  )
}

const CheckOrderPage = () => {
  const { waLink } = useSiteSettings()
  const [userId, setUserId] = useState('')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const navigate = useNavigate()

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!userId.trim()) {
      toast.error('Masukkan USER ID Anda')
      return
    }
    setLoading(true)
    setSearched(true)
    try {
      const response = await apiService.getOrdersByUserId(userId.trim())
      if (response.data.success) {
        setOrders(response.data.orders || [])
        if (response.data.orders.length === 0) toast.error('Tidak ada pesanan ditemukan dengan USER ID tersebut')
      } else {
        toast.error(response.data.message || 'Gagal mengambil data pesanan')
        setOrders([])
      }
    } catch (error) {
      console.error('Error fetching orders:', error)
      setOrders([])
    } finally {
      setLoading(false)
    }
  }

  const canClaim = (order) =>
    (order.order_status === 'SELESAI' || order.order_status === 'SIAP DI-CLAIM') &&
    order.payment_status === 'PAID' &&
    order.claim_status !== 'CLAIMED'

  return (
    <MainLayout>
      {/* Header dengan latar pegunungan */}
      <section className="relative overflow-hidden -mt-24 pt-24">
        <img src="/mountain-bg.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover object-bottom" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/40 to-[#f4f7fb] dark:from-[#0b1220]/80 dark:via-[#0b1220]/60 dark:to-[#0b1220]" />
        <div className="relative container mx-auto max-w-3xl px-4 pt-12 pb-10 md:pt-20 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold">Cek status pesanan</h1>
          <p className="mt-4 text-lg text-gray-700 dark:text-gray-300">
            Masukkan USER ID dari admin untuk melihat sampai mana pesananmu dikerjakan.
          </p>

          <form onSubmit={handleSearch} className="mt-8 flex flex-col sm:flex-row gap-2 p-2 rounded-2xl bg-white dark:bg-[#111a2e] border border-gray-200 dark:border-white/10 shadow-xl">
            <input
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
              disabled={loading}
              inputMode="numeric"
              placeholder="Contoh: 92894"
              aria-label="USER ID"
              className="flex-1 px-4 py-3 text-lg font-display font-bold tracking-wide bg-transparent rounded-xl outline-none placeholder:font-sans placeholder:font-normal placeholder:text-gray-400 focus-visible:ring-2 focus-visible:ring-primary-500"
            />
            <Button type="submit" size="lg" loading={loading} disabled={loading}>
              <Search className="w-5 h-5 mr-2" /> Cari pesanan
            </Button>
          </form>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">USER ID adalah kode 5 digit yang kamu terima lewat WhatsApp.</p>
        </div>
      </section>

      <section className="container mx-auto max-w-3xl px-4 pb-20">
        {loading && <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>}

        {!loading && searched && orders.length === 0 && (
          <EmptyState
            icon={Package}
            title="Pesanan tidak ditemukan"
            description="Pastikan USER ID yang kamu masukkan benar, atau hubungi admin."
            action={<Button variant="outline" onClick={() => window.open(waLink, '_blank')}>Hubungi admin</Button>}
          />
        )}

        {!loading && orders.length > 0 && (
          <div className="space-y-5">
            <h2 className="text-2xl font-extrabold">{orders.length} pesanan ditemukan</h2>
            {orders.map((order) => (
              <Card key={order.order_id} className="p-6 space-y-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{order.order_id}</p>
                    <h3 className="text-2xl font-extrabold">{order.service}</h3>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                      {order.customer_name} · {formatDateShort(order.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant={order.order_status}>{order.order_status}</Badge>
                    <Badge variant={order.payment_status} size="sm">{order.payment_status}</Badge>
                  </div>
                </div>

                <Stepper status={order.order_status} />

                {order.notes && (
                  <p className="text-sm rounded-xl bg-[#f4f7fb] dark:bg-white/5 p-4">
                    <span className="font-semibold">Catatan admin: </span>
                    <span className="text-gray-600 dark:text-gray-400">{order.notes}</span>
                  </p>
                )}

                {order.order_status === 'REVISI' ? (
                  <p className="rounded-xl bg-accent/20 p-4 text-sm font-semibold">
                    Revisi sedang dikerjakan. Setelah selesai, admin akan mengirim kode claim baru lewat WhatsApp.
                  </p>
                ) : order.claim_status === 'CLAIMED' ? (
                  <div className="space-y-2">
                    <Button variant="success" disabled className="w-full"><ShieldCheck className="w-5 h-5 mr-2" /> Sudah di-claim</Button>
                    <a href={waLink} target="_blank" rel="noopener noreferrer" className="block text-center text-sm font-bold text-primary-600 dark:text-accent hover:underline">
                      Butuh revisi? Hubungi admin
                    </a>
                  </div>
                ) : canClaim(order) ? (
                  <Button onClick={() => navigate(`/claim/${order.order_id}`)} className="w-full">
                    <KeyRound className="w-5 h-5 mr-2" /> Claim pesanan
                  </Button>
                ) : (
                  <Button variant="secondary" disabled className="w-full">Belum bisa di-claim</Button>
                )}
              </Card>
            ))}
          </div>
        )}

        {!searched && (
          <Card className="p-6 md:p-8">
            <h2 className="text-xl font-extrabold mb-4">Sebelum mulai</h2>
            <ul className="space-y-3 text-gray-700 dark:text-gray-300">
              {[
                'USER ID diberikan admin lewat WhatsApp setelah kamu memesan.',
                'Pesanan bisa di-claim setelah statusnya Selesai dan pembayaran lunas.',
                'Kode claim 6 karakter dikirim admin lewat WhatsApp.',
              ].map((t) => (
                <li key={t} className="flex gap-3"><Check className="w-5 h-5 mt-0.5 shrink-0 text-primary-600" />{t}</li>
              ))}
            </ul>
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 font-bold text-primary-600 dark:text-accent hover:underline">
              <MessageCircle className="w-5 h-5" /> Belum punya USER ID? Chat admin
            </a>
          </Card>
        )}
      </section>
    </MainLayout>
  )
}

export default CheckOrderPage
