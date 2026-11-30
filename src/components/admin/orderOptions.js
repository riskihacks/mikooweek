export const ORDER_STATUS_OPTIONS = ['MENUNGGU', 'DIPROSES', 'REVISI', 'SELESAI', 'SIAP DI-CLAIM', 'DIBATALKAN'].map((v) => ({ value: v, label: v }))
export const PAYMENT_OPTIONS = [{ value: 'UNPAID', label: 'UNPAID' }, { value: 'PAID', label: 'PAID' }]
export const SERVICE_OPTIONS = ['Laporan PKL', 'CV / Resume', 'Skripsi / Makalah', 'Proposal', 'Presentasi PPT', 'Jasa Pengetikan', 'Desain Grafis', 'Lainnya'].map((v) => ({ value: v, label: v }))
export const getCurrentAdmin = () => {
  try { return JSON.parse(localStorage.getItem('mikoweeks_admin')) || {} } catch { return {} }
}
export const fileToBase64 = (file) => new Promise((resolve, reject) => {
  const r = new FileReader()
  r.onload = () => resolve(String(r.result).split(',')[1])
  r.onerror = () => reject(new Error('Gagal membaca file'))
  r.readAsDataURL(file)
})
