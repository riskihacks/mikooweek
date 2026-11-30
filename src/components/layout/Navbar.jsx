import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Menu, X, Moon, Sun, MessageCircle } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext'
import { motion, AnimatePresence } from 'framer-motion'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import Mark from './Mark'

const links = [
  { name: 'Layanan', path: '/', hash: '#layanan' },
  { name: 'Cara Kerja', path: '/', hash: '#tentang' },
  { name: 'Cek Pesanan', path: '/cek-pesanan', hash: '' },
  { name: 'FAQ', path: '/', hash: '#faq' },
]

const Navbar = () => {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const { waLink } = useSiteSettings()
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => setOpen(false), [location])

  const go = (hash) => {
    if (hash && location.pathname === '/')
      setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  return (
    <nav className="fixed top-3 inset-x-0 z-50 px-3">
      <div
        className={`mx-auto max-w-6xl rounded-2xl border transition-all ${
          scrolled
            ? 'bg-white/90 dark:bg-[#111a2e]/90 backdrop-blur-xl border-gray-200 dark:border-white/10 shadow-lg'
            : 'bg-white/60 dark:bg-white/5 backdrop-blur border-transparent'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-4">
          <Link to="/" className="flex items-center gap-3">
            <Mark size={48} />
            <span className="font-display font-extrabold text-xl">MIKOWEEKS</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.name}
                to={l.path}
                onClick={() => go(l.hash)}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10 hover:text-ink dark:hover:text-white transition-colors"
              >
                {l.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} aria-label="Ganti tema" className="p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
              {theme === 'dark' ? <Sun className="w-5 h-5 text-accent" /> : <Moon className="w-5 h-5" />}
            </button>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-ink dark:bg-accent text-white dark:text-ink text-sm font-bold hover:-translate-y-0.5 transition-transform"
            >
              <MessageCircle className="w-4 h-4" /> Pesan
            </a>
            <button onClick={() => setOpen(!open)} aria-label="Menu" className="md:hidden p-2.5 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10">
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden overflow-hidden">
              <div className="px-4 pb-4 space-y-1">
                {links.map((l) => (
                  <Link key={l.name} to={l.path} onClick={() => go(l.hash)} className="block px-4 py-3 rounded-xl font-semibold hover:bg-gray-100 dark:hover:bg-white/10">
                    {l.name}
                  </Link>
                ))}
                <a href={waLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 mt-2 px-4 py-3 rounded-xl bg-[#25d366] text-ink font-bold">
                  <MessageCircle className="w-5 h-5" /> Pesan via WhatsApp
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  )
}
export default Navbar
