import { Link } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import {
  MessageCircle, Package, FileText, Contact, GraduationCap, ClipboardList,
  Presentation, Keyboard, Palette, Check, Clock, Download, KeyRound, ChevronDown,
} from 'lucide-react'
import { motion } from 'framer-motion'
import { useSiteSettings } from '../hooks/useSiteSettings'
import MainLayout from '../components/layout/MainLayout'
import { LoadingSpinner } from '../components/common'

// Lazy load heavy components
const BackgroundMusic = lazy(() => import('../components/layout/BackgroundMusic'))
const OrderCarousel = lazy(() => import('../components/layout/OrderCarousel'))


const services = [
  { icon: FileText, name: 'Laporan PKL', desc: 'Rapi sesuai format kampus atau sekolahmu.' },
  { icon: Contact, name: 'CV / Resume', desc: 'Satu halaman yang enak dibaca HRD.' },
  { icon: GraduationCap, name: 'Skripsi / Makalah', desc: 'Pengetikan, daftar isi, dan sitasi.' },
  { icon: ClipboardList, name: 'Proposal', desc: 'Proposal kegiatan, usaha, atau penelitian.' },
  { icon: Presentation, name: 'Presentasi PPT', desc: 'Slide bersih yang mudah dipresentasikan.' },
  { icon: Keyboard, name: 'Jasa Pengetikan', desc: 'Ketik ulang dari tulisan tangan atau scan.' },
  { icon: Palette, name: 'Desain Grafis', desc: 'Poster, banner, logo, dan sertifikat.' },
]

const steps = [
  { icon: MessageCircle, t: 'Pesan lewat WhatsApp', d: 'Ceritakan kebutuhanmu. Admin mencatat pesanan dan memberi USER ID.' },
  { icon: Clock, t: 'Pantau progres', d: 'Masukkan USER ID di halaman Cek Pesanan: Menunggu, Diproses, Selesai.' },
  { icon: KeyRound, t: 'Masukkan kode claim', d: 'Saat selesai, admin mengirim kode 6 karakter untuk verifikasi.' },
  { icon: Download, t: 'Unduh hasilnya', d: 'Klaim berhasil, file langsung bisa kamu download.' },
]

const faqs = [
  ['Bagaimana cara memesan?', 'Hubungi admin lewat WhatsApp, jelaskan kebutuhanmu, lalu lakukan pembayaran. Admin akan memasukkan pesanan ke sistem dan mengirim USER ID.'],
  ['Apa itu USER ID dan kode claim?', 'USER ID (5 digit) dipakai untuk cek status pesanan. Kode claim (6 karakter) dipakai untuk mengambil file. Keduanya dikirim lewat WhatsApp.'],
  ['Berapa lama pengerjaan?', 'Tergantung jenis pekerjaan. Waktunya disepakati dengan admin saat memesan, dan progresnya bisa kamu lihat di website.'],
  ['Apakah bisa revisi?', 'Bisa. Minta revisi lewat WhatsApp, file terbaru akan diperbarui di sistem dengan versinya.'],
]

const LandingPage = () => {
  const { waLink: WA } = useSiteSettings()
  return (
  <>
    <Suspense fallback={null}>
      <BackgroundMusic />
    </Suspense>
    <MainLayout>
    {/* Hero */}
    <section className="relative overflow-hidden -mt-24 pt-24">
      <img src="/mountain-bg.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover object-bottom" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-white/75 via-white/30 to-[#f4f7fb] dark:from-[#0b1220]/80 dark:via-[#0b1220]/55 dark:to-[#0b1220]" />
      <div className="relative container mx-auto max-w-6xl px-4 py-14 md:py-24 grid lg:grid-cols-[1.1fr_.9fr] gap-14 items-center">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-7">
          <h1 className="text-5xl md:text-7xl font-extrabold leading-[1.02]">
            Dokumen beres,<br />
            <span className="relative inline-block">
              <span className="absolute inset-x-0 bottom-1 h-4 md:h-5 bg-accent -z-10 -rotate-1" />
              progres terlihat.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-700 dark:text-gray-200 max-w-xl">
            Pesan laporan, CV, skripsi, atau desain lewat WhatsApp. Pantau pengerjaannya langsung di website dengan USER ID, lalu download hasilnya.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <a href={WA} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-ink dark:bg-accent text-white dark:text-ink font-bold text-lg shadow-[5px_5px_0_#ffc93c] dark:shadow-[5px_5px_0_#2f6bff] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[3px_3px_0_#ffc93c] transition-all">
              <MessageCircle className="w-5 h-5" /> Pesan sekarang
            </a>
            <Link to="/cek-pesanan" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl border-2 border-ink/20 bg-white/50 dark:bg-white/5 dark:border-white/20 font-bold text-lg hover:border-ink dark:hover:border-white transition-colors">
              <Package className="w-5 h-5" /> Cek pesanan
            </Link>
          </div>
        </motion.div>

        {/* Tracking card: shows what the site does */}
        <motion.div initial={{ opacity: 0, y: 30, rotate: 2 }} animate={{ opacity: 1, y: 0, rotate: -1.5 }} transition={{ duration: 0.7, delay: 0.2 }} className="relative">
          <div className="rounded-3xl bg-white dark:bg-[#111a2e] border border-gray-200 dark:border-white/10 shadow-2xl p-6 md:p-7 space-y-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">USER ID</p>
                <p className="font-display text-3xl font-extrabold tracking-wide">48213</p>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-accent/30 text-sm font-bold">Diproses</span>
            </div>
            <div>
              <p className="font-semibold">Laporan PKL, 42 halaman</p>
              <div className="mt-4 h-3 rounded-full bg-gray-100 dark:bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-primary-600 animate-fill" style={{ width: '62%' }} />
              </div>
              <div className="mt-2 flex justify-between text-xs font-semibold text-gray-500 dark:text-gray-400">
                <span>Menunggu</span><span>Diproses</span><span>Selesai</span>
              </div>
            </div>
            <ul className="space-y-2.5 text-sm">
              {['Pembayaran diterima', 'Draft bab 1 sampai 3 selesai', 'Format dan daftar isi dikerjakan'].map((x) => (
                <li key={x} className="flex items-center gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-primary-600 text-white flex items-center justify-center"><Check className="w-3 h-3" /></span>{x}
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>

    {/* Order Carousel with Lazy Loading */}
    <Suspense fallback={<div className="py-16 flex justify-center"><LoadingSpinner /></div>}>
      <OrderCarousel />
    </Suspense>

    {/* Layanan */}
    <section id="layanan" className="py-20">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="max-w-xl mb-12">
          <h2 className="text-3xl md:text-5xl font-extrabold">Yang bisa kami kerjakan</h2>
          <p className="mt-4 text-gray-600 dark:text-gray-400 text-lg">Dari tugas kuliah sampai berkas melamar kerja.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map(({ icon: Icon, name, desc }, i) => (
            <div key={name} className={`group rounded-3xl p-6 border transition-colors ${i === 0 ? 'lg:col-span-2 bg-ink text-white border-ink' : 'bg-white dark:bg-[#111a2e] border-gray-200 dark:border-white/10 hover:border-primary-500'}`}>
              <span className={`inline-flex w-12 h-12 rounded-2xl items-center justify-center mb-5 ${i === 0 ? 'bg-accent text-ink' : 'bg-primary-50 dark:bg-white/10 text-primary-600 dark:text-accent'}`}>
                <Icon className="w-6 h-6" />
              </span>
              <h3 className="text-xl font-bold">{name}</h3>
              <p className={`mt-1.5 ${i === 0 ? 'text-gray-300' : 'text-gray-600 dark:text-gray-400'}`}>{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Cara kerja */}
    <section id="tentang" className="py-20 bg-white dark:bg-[#0e172a] border-y border-gray-200 dark:border-white/10">
      <div className="container mx-auto max-w-6xl px-4">
        <h2 className="text-3xl md:text-5xl font-extrabold max-w-xl mb-14">Empat langkah dari pesan sampai file</h2>
        <ol className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map(({ icon: Icon, t, d }, i) => (
            <li key={t} className="relative">
              {i < steps.length - 1 && <span aria-hidden className="hidden lg:block absolute top-7 left-16 right-[-2rem] border-t-2 border-dashed border-gray-300 dark:border-white/20" />}
              <span className="relative inline-flex w-14 h-14 rounded-2xl bg-accent text-ink items-center justify-center mb-5 shadow-[3px_3px_0_#0b1f3a] dark:shadow-[3px_3px_0_#2f6bff]">
                <Icon className="w-6 h-6" />
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-ink text-white text-xs font-bold flex items-center justify-center">{i + 1}</span>
              </span>
              <h3 className="text-lg font-bold">{t}</h3>
              <p className="mt-1.5 text-gray-600 dark:text-gray-400">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* FAQ */}
    <section id="faq" className="py-20">
      <div className="container mx-auto max-w-3xl px-4">
        <h2 className="text-3xl md:text-5xl font-extrabold mb-10">Pertanyaan umum</h2>
        <div className="space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="group rounded-2xl bg-white dark:bg-[#111a2e] border border-gray-200 dark:border-white/10 p-5 open:border-primary-500 transition-colors">
              <summary className="flex items-center justify-between gap-4 cursor-pointer list-none font-bold text-lg">
                {q}
                <ChevronDown className="w-5 h-5 shrink-0 text-primary-600 group-open:rotate-180 transition-transform" />
              </summary>
              <p className="mt-3 text-gray-600 dark:text-gray-400 leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>

    {/* CTA */}
    <section className="px-4 pb-20">
      <div className="container mx-auto max-w-6xl rounded-[2rem] bg-ink text-white px-6 py-14 md:py-20 text-center relative overflow-hidden">
        <div aria-hidden className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-accent/20 blur-2xl" />
        <h2 className="relative text-3xl md:text-5xl font-extrabold">Ada dokumen yang perlu dikerjakan?</h2>
        <p className="relative mt-4 text-gray-300 text-lg">Konsultasi dulu gratis lewat WhatsApp.</p>
        <div className="relative mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <a href={WA} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-[#25d366] text-ink font-bold text-lg hover:-translate-y-0.5 transition-transform">
            <MessageCircle className="w-5 h-5" /> Chat via WhatsApp
          </a>
          <Link to="/cek-pesanan" className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-white/10 hover:bg-white/20 font-bold text-lg transition-colors">
            <Package className="w-5 h-5" /> Cek pesanan
          </Link>
        </div>
      </div>
    </section>
  </MainLayout>
  </>
  )
}

export default LandingPage
