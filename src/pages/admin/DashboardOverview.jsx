import { useState, useEffect } from 'react'
import { Package, Clock, CheckCircle, XCircle, TrendingUp, Users, DollarSign, Edit2 } from 'lucide-react'
import { Card, LoadingSpinner, Badge, Button, Input } from '../../components/common'
import { apiService } from '../../services/api'
import { formatDateShort } from '../../utils/helpers'
import toast from 'react-hot-toast'

const DashboardOverview = () => {
  const [stats, setStats] = useState(null)
  const [recentOrders, setRecentOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [totalRevenue, setTotalRevenue] = useState('')
  const [editingRevenue, setEditingRevenue] = useState(false)
  const [savingRevenue, setSavingRevenue] = useState(false)

  useEffect(() => {
    fetchDashboardData()
    fetchRevenue()
    
    // Polling setiap 30 detik untuk sinkronisasi
    const interval = setInterval(fetchDashboardData, 30000)
    return () => clearInterval(interval)
  }, [])

  const fetchRevenue = async () => {
    try {
      const res = await apiService.getSettings()
      if (res.success && res.settings.total_revenue) {
        setTotalRevenue(res.settings.total_revenue)
      }
    } catch (error) {
      console.error('Error fetching revenue:', error)
    }
  }

  const saveRevenue = async () => {
    setSavingRevenue(true)
    try {
      const r = await apiService.updateSettings({ total_revenue: totalRevenue })
      if (r.success) {
        toast.success('Total pendapatan disimpan')
        setEditingRevenue(false)
      } else {
        toast.error('Gagal menyimpan')
      }
    } catch (error) {
      toast.error('Gagal menyimpan')
    } finally {
      setSavingRevenue(false)
    }
  }

  const fetchDashboardData = async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        apiService.getStatistics(),
        apiService.getRecentOrders(10),
      ])

      if (statsRes.data.success) {
        setStats(statsRes.data.stats)
      }

      if (ordersRes.data.success) {
        setRecentOrders(ordersRes.data.orders || [])
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const statCards = [
    {
      title: 'Total Pesanan',
      value: stats?.totalOrders || 0,
      icon: Package,
      color: 'bg-blue-500',
      textColor: 'text-blue-600',
      bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    },
    {
      title: 'Menunggu',
      value: stats?.waitingOrders || 0,
      icon: Clock,
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600',
      bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
    },
    {
      title: 'Diproses',
      value: stats?.processingOrders || 0,
      icon: TrendingUp,
      color: 'bg-purple-500',
      textColor: 'text-purple-600',
      bgColor: 'bg-purple-50 dark:bg-purple-900/20',
    },
    {
      title: 'Selesai',
      value: stats?.completedOrders || 0,
      icon: CheckCircle,
      color: 'bg-green-500',
      textColor: 'text-green-600',
      bgColor: 'bg-green-50 dark:bg-green-900/20',
    },
    {
      title: 'Dibatalkan',
      value: stats?.cancelledOrders || 0,
      icon: XCircle,
      color: 'bg-red-500',
      textColor: 'text-red-600',
      bgColor: 'bg-red-50 dark:bg-red-900/20',
    },
    {
      title: 'Total Klaim',
      value: stats?.totalClaims || 0,
      icon: Users,
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600',
      bgColor: 'bg-indigo-50 dark:bg-indigo-900/20',
    },
  ]

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="xl" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Dashboard Overview
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Selamat datang di dashboard admin MIKOWEEKS
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <Card key={index} className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                  {stat.title}
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3.5 rounded-2xl ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.textColor}`} />
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Total Pendapatan - Editable */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20">
              <DollarSign className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Total Pendapatan</h3>
              <p className="text-xs text-gray-500">Input manual - bisa diubah kapan saja</p>
            </div>
          </div>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => setEditingRevenue(!editingRevenue)}
          >
            <Edit2 className="w-4 h-4 mr-2" />
            {editingRevenue ? 'Batal' : 'Edit'}
          </Button>
        </div>
        
        {editingRevenue ? (
          <div className="flex gap-2">
            <Input
              type="text"
              value={totalRevenue}
              onChange={(e) => setTotalRevenue(e.target.value)}
              placeholder="Contoh: Rp 15.000.000"
              className="flex-1"
            />
            <Button onClick={saveRevenue} loading={savingRevenue} disabled={savingRevenue}>
              Simpan
            </Button>
          </div>
        ) : (
          <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400">
            {totalRevenue || 'Rp 0'}
          </p>
        )}
      </Card>

      {/* Recent Orders */}
      <Card className="p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Pesanan Terbaru
        </h2>
        
        {recentOrders.length === 0 ? (
          <p className="text-center text-gray-500 dark:text-gray-400 py-8">
            Belum ada pesanan
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-gray-200 dark:border-white/10">
                <tr>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Order ID
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Pelanggan
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Layanan
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700 dark:text-gray-300">
                    Tanggal
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr 
                    key={order.order_id}
                    className="border-b border-gray-100 dark:border-white/10 hover:bg-[#f4f7fb] dark:hover:bg-white/10 transition-colors"
                  >
                    <td className="py-3 px-4 text-sm font-medium text-gray-900 dark:text-white">
                      {order.order_id}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                      {order.customer_name}
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-700 dark:text-gray-300">
                      {order.service}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={order.order_status} size="sm">
                        {order.order_status}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                      {formatDateShort(order.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

export default DashboardOverview
