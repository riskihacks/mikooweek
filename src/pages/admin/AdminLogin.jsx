import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, User, Moon, Sun } from 'lucide-react'
import { Button } from '../../components/common'
import { useAuth } from '../../hooks/useAuth'
import { useTheme } from '../../context/ThemeContext'
import toast from 'react-hot-toast'
import Mark from '../../components/layout/Mark'

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({
    username: '',
    password: '',
  })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!credentials.username || !credentials.password) {
      toast.error('Username dan password harus diisi')
      return
    }

    setLoading(true)
    
    try {
      const success = await login(credentials)
      
      if (success) {
        navigate('/doni/admin/dashboard')
      }
    } catch (error) {
      console.error('Login error:', error)
      toast.error('Terjadi kesalahan saat login')
    } finally {
      setLoading(false)
    }
  }

  const field = 'pl-11 w-full px-4 py-3 rounded-xl bg-[#f4f7fb] dark:bg-white/5 border border-gray-200 dark:border-white/10 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-colors'

  return (
    <div className="min-h-screen grid lg:grid-cols-[1.1fr_1fr] bg-white dark:bg-[#0b1220]">
      <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden">
        <img src="/mountain-bg.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-white/70 via-transparent to-ink/60" />
        <div className="relative flex items-center gap-3">
          <Mark size={56} />
          <span className="font-display font-extrabold text-2xl">MIKOWEEKS</span>
        </div>
        <p className="relative font-display text-4xl font-extrabold text-white max-w-sm leading-tight">
          Semua pesanan, satu tempat.
        </p>
      </div>

      <div className="relative flex items-center justify-center px-6 py-12">
        <button onClick={toggleTheme} className="absolute top-4 right-4 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10" aria-label="Ganti tema">
          {theme === 'dark' ? <Sun className="w-5 h-5 text-accent" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className="w-full max-w-sm">
          <div className="lg:hidden mb-8"><Mark size={64} /></div>
          <h1 className="text-3xl font-extrabold">Masuk ke panel admin</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Khusus admin MIKOWEEKS.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <label className="block">
              <span className="block text-sm font-semibold mb-2">Username</span>
              <span className="relative block">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input type="text" value={credentials.username} onChange={(e) => setCredentials({ ...credentials, username: e.target.value })} className={field} placeholder="Masukkan username" disabled={loading} autoComplete="username" />
              </span>
            </label>
            <label className="block">
              <span className="block text-sm font-semibold mb-2">Password</span>
              <span className="relative block">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input type="password" value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} className={field} placeholder="Masukkan password" disabled={loading} autoComplete="current-password" />
              </span>
            </label>
            <Button type="submit" className="w-full" size="lg" loading={loading} disabled={loading}>Masuk</Button>
          </form>

          <p className="mt-6 text-sm text-gray-500 dark:text-gray-400">Lupa password? Hubungi owner.</p>
          <button onClick={() => navigate('/')} className="mt-6 text-sm font-semibold text-primary-600 dark:text-accent hover:underline">
            Kembali ke beranda
          </button>
        </div>
      </div>
    </div>
  )
}

export default AdminLogin
