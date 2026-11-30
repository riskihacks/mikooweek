import { Menu, Moon, Sun, ExternalLink } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../../context/ThemeContext'
import { useAuth } from '../../hooks/useAuth'

const titles = {
  dashboard: 'Dashboard', orders: 'Semua pesanan', create: 'Tambah pesanan', waiting: 'Pesanan menunggu',
  processing: 'Pesanan diproses', revision: 'Pesanan revisi', completed: 'Pesanan selesai',
  cancelled: 'Pesanan dibatalkan', claims: 'Claim', files: 'File', logs: 'Riwayat aktivitas',
  admins: 'Manajemen admin', settings: 'Pengaturan website',
}

const AdminHeader = ({ onMenuClick }) => {
  const { theme, toggleTheme } = useTheme()
  const { admin } = useAuth()
  const { pathname } = useLocation()
  const title = titles[pathname.split('/').filter(Boolean).pop()] || 'Admin'

  return (
    <header className="sticky top-0 z-30 bg-white/85 dark:bg-[#0b1220]/85 backdrop-blur-xl border-b border-gray-200 dark:border-white/10">
      <div className="flex items-center justify-between h-16 px-4 md:px-6">
        <div className="flex items-center gap-3">
          <button onClick={onMenuClick} aria-label="Buka menu" className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10">
            <Menu className="w-6 h-6" />
          </button>
          <h1 className="font-display text-xl md:text-2xl font-extrabold">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/" target="_blank" className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold hover:bg-gray-100 dark:hover:bg-white/10">
            <ExternalLink className="w-4 h-4" /> Lihat website
          </Link>
          <button onClick={toggleTheme} aria-label="Ganti tema" className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10">
            {theme === 'dark' ? <Sun className="w-5 h-5 text-accent" /> : <Moon className="w-5 h-5" />}
          </button>
          <span className="w-9 h-9 rounded-full bg-ink dark:bg-accent text-accent dark:text-ink font-bold flex items-center justify-center" title={admin?.username}>
            {admin?.username?.charAt(0).toUpperCase()}
          </span>
        </div>
      </div>
    </header>
  )
}

export default AdminHeader
