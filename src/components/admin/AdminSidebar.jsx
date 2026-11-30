import { Link, useLocation } from 'react-router-dom'
import { 
  LayoutDashboard, 
  Package, 
  Plus, 
  Clock, 
  Loader, 
  RefreshCw, 
  CheckCircle, 
  XCircle,
  Key,
  FileText,
  Activity,
  Users,
  Settings,
  LogOut,
  Palette,
  StickyNote,
  Receipt
} from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Mark from '../layout/Mark'

const AdminSidebar = ({ isOpen, onClose }) => {
  const location = useLocation()
  const { logout, admin } = useAuth()

  const menuItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/doni/admin/dashboard',
    },
    {
      title: 'Semua Pesanan',
      icon: Package,
      path: '/doni/admin/orders',
    },
    {
      title: 'Tambah Pesanan',
      icon: Plus,
      path: '/doni/admin/orders/create',
    },
    {
      title: 'Pesanan Menunggu',
      icon: Clock,
      path: '/doni/admin/orders/waiting',
    },
    {
      title: 'Pesanan Diproses',
      icon: Loader,
      path: '/doni/admin/orders/processing',
    },
    {
      title: 'Pesanan Revisi',
      icon: RefreshCw,
      path: '/doni/admin/orders/revision',
    },
    {
      title: 'Pesanan Selesai',
      icon: CheckCircle,
      path: '/doni/admin/orders/completed',
    },
    {
      title: 'Pesanan Dibatalkan',
      icon: XCircle,
      path: '/doni/admin/orders/cancelled',
    },
    {
      title: 'Claim Management',
      icon: Key,
      path: '/doni/admin/claims',
    },
    {
      title: 'File Management',
      icon: FileText,
      path: '/doni/admin/files',
    },
    {
      title: 'Riwayat Aktivitas',
      icon: Activity,
      path: '/doni/admin/logs',
    },
    {
      title: 'Manajemen Admin',
      icon: Users,
      path: '/doni/admin/admins',
      ownerOnly: true,
    },
    {
      title: 'Pengaturan Website',
      icon: Settings,
      path: '/doni/admin/settings',
      ownerOnly: true,
    },
    {
      title: 'Customize Beranda',
      icon: Palette,
      path: '/doni/admin/customize',
      ownerOnly: true,
    },
    {
      title: 'Catatan',
      icon: StickyNote,
      path: '/doni/admin/notes',
    },
    {
      title: 'Bukti Transfer',
      icon: Receipt,
      path: '/doni/admin/payment-proofs',
    },
  ]

  const isActive = (path) => {
    return location.pathname === path
  }

  const handleLogout = () => {
    if (window.confirm('Apakah Anda yakin ingin logout?')) {
      logout()
    }
  }

  // Filter menu berdasarkan role
  const filteredMenuItems = menuItems.filter(item => {
    if (item.ownerOnly) {
      return admin?.role === 'OWNER'
    }
    return true
  })

  const groups = [
    { label: null, items: filteredMenuItems.slice(0, 3) },
    { label: 'Status pesanan', items: filteredMenuItems.slice(3, 8) },
    { label: 'Sistem', items: filteredMenuItems.slice(8) },
  ]

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} />}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 w-72 h-screen bg-ink text-gray-300 transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 border-b border-white/10">
          <Link to="/" className="flex items-center gap-3">
            <Mark size={44} />
            <div>
              <p className="font-display font-extrabold text-lg text-white leading-tight">MIKOWEEKS</p>
              <p className="text-xs text-gray-400">Panel admin</p>
            </div>
          </Link>
          <div className="mt-4 flex items-center gap-3 p-3 rounded-2xl bg-white/5">
            <span className="w-9 h-9 rounded-full bg-accent text-ink font-bold flex items-center justify-center">
              {admin?.username?.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{admin?.username}</p>
              <p className="text-xs text-gray-400">{admin?.role}</p>
            </div>
          </div>
        </div>

        <nav className="flex-grow overflow-y-auto p-3 space-y-5">
          {groups.map((g, gi) => (
            <div key={gi} className="space-y-1">
              {g.label && <p className="px-3 pb-1 text-xs font-semibold text-gray-500">{g.label}</p>}
              {g.items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive(item.path) ? 'bg-accent text-ink' : 'hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5 shrink-0" />
                  <span>{item.title}</span>
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10">
          <button onClick={handleLogout} className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-semibold text-red-300 hover:bg-red-500/15 transition-colors">
            <LogOut className="w-5 h-5" /> Keluar
          </button>
        </div>
      </aside>
    </>
  )
}

export default AdminSidebar
