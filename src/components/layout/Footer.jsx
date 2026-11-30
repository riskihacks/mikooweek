import { Link } from 'react-router-dom'
import { Instagram, Facebook, Mail, MessageCircle } from 'lucide-react'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import Mark from './Mark'

const Footer = () => {
  const { waLink } = useSiteSettings()
  return (
  <footer className="bg-ink text-gray-300 mt-10">
    <div className="container mx-auto px-4 py-14 max-w-6xl">
      <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4 max-w-sm">
          <div className="flex items-center gap-3">
            <Mark size={48} />
            <span className="font-display font-extrabold text-xl text-white">MIKOWEEKS</span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            Jasa dokumen dan desain untuk kebutuhan kuliah dan kerja. Pesanan bisa kamu pantau kapan saja lewat USER ID.
          </p>
          <div className="flex gap-2">
            {[Instagram, Facebook, Mail].map((Icon, i) => (
              <a key={i} href="#" onClick={(e) => e.preventDefault()} aria-label="Sosial media" className="w-10 h-10 rounded-xl bg-white/5 hover:bg-accent hover:text-ink flex items-center justify-center transition-colors">
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-white font-bold mb-4">Menu</h3>
          <ul className="space-y-2.5 text-sm">
            {[['Beranda', '/'], ['Layanan', '/#layanan'], ['Cek Pesanan', '/cek-pesanan'], ['FAQ', '/#faq']].map(([n, p]) => (
              <li key={n}><Link to={p} className="text-gray-400 hover:text-accent transition-colors">{n}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-white font-bold mb-4">Mau pesan?</h3>
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25d366] text-ink text-sm font-bold hover:-translate-y-0.5 transition-transform">
            <MessageCircle className="w-4 h-4" /> Chat WhatsApp
          </a>
        </div>
      </div>

      <div className="border-t border-white/10 mt-10 pt-6 flex flex-col md:flex-row justify-between gap-3 text-sm text-gray-500">
        <p>© {new Date().getFullYear()} MIKOWEEKS</p>
        <div className="flex gap-6">
          <Link to="/privacy" className="hover:text-accent">Kebijakan Privasi</Link>
          <Link to="/terms" className="hover:text-accent">Syarat Layanan</Link>
        </div>
      </div>
    </div>
  </footer>
  )
}
export default Footer
