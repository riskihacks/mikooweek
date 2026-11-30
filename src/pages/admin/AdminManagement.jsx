import { useState, useEffect, useCallback } from 'react'
import { UserPlus, KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { Card, Button, Input, Select, Modal, Badge, LoadingSpinner } from '../../components/common'
import { apiService } from '../../services/api'
import { formatDateShort } from '../../utils/helpers'
import { getCurrentAdmin } from '../../components/admin/orderOptions'

const ROLE_OPTIONS = ['OWNER', 'ADMIN', 'OPERATOR'].map((v) => ({ value: v, label: v }))

const AdminManagement = () => {
  const me = getCurrentAdmin()
  const isOwner = me.role === 'OWNER'
  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(isOwner)
  const [modal, setModal] = useState(null) // 'create' | {admin}
  const [form, setForm] = useState({ username: '', password: '', role: 'ADMIN' })
  const [pw, setPw] = useState({ oldPassword: '', newPassword: '' })
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!isOwner) return
    const r = await apiService.getAdmins()
    if (r.success) setAdmins(r.admins || []); else toast.error(r.message)
    setLoading(false)
  }, [isOwner])
  useEffect(() => { load() }, [load])

  const run = async (fn, okMsg, after) => {
    setBusy(true)
    try {
      const r = await fn()
      if (r.success) { toast.success(okMsg); after?.(); load() } else toast.error(r.message || 'Gagal')
    } catch (e) { toast.error(e.message) } finally { setBusy(false) }
  }

  const create = () => run(() => apiService.createAdmin(form), 'Admin dibuat', () => { setModal(null); setForm({ username: '', password: '', role: 'ADMIN' }) })
  const toggle = (a) => run(() => apiService.updateAdmin(a.admin_id, { is_active: !a.is_active }), a.is_active ? 'Admin dinonaktifkan' : 'Admin diaktifkan')
  const changeRole = (a, role) => run(() => apiService.updateAdmin(a.admin_id, { role }), 'Role diperbarui')
  const resetPw = () => run(() => apiService.updateAdmin(modal.admin.admin_id, { newPassword: form.password }), 'Password diganti', () => setModal(null))
  const changeMine = () => run(() => apiService.changePassword(pw.oldPassword, pw.newPassword), 'Password berhasil diganti', () => setPw({ oldPassword: '', newPassword: '' }))

  return (
    <div className="space-y-6">
      <Card className="p-6 space-y-4 max-w-xl">
        <h2 className="text-xl font-extrabold">Ganti password saya</h2>
        <Input label="Password lama" type="password" value={pw.oldPassword} onChange={(e) => setPw({ ...pw, oldPassword: e.target.value })} />
        <Input label="Password baru (min. 6 karakter)" type="password" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
        <Button onClick={changeMine} loading={busy} disabled={busy || !pw.oldPassword || pw.newPassword.length < 6}>Simpan password</Button>
      </Card>

      {!isOwner ? <p className="text-sm text-gray-500">Manajemen admin hanya untuk OWNER.</p> : loading ? <LoadingSpinner className="py-10" /> : (
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-white/10">
            <h2 className="text-xl font-extrabold">Daftar admin</h2>
            <Button size="sm" onClick={() => setModal('create')}><UserPlus className="w-4 h-4 mr-2" />Tambah admin</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-white/5 text-left text-gray-500">
                <tr>{['Username', 'Role', 'Status', 'Login terakhir', ''].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-white/10">
                {admins.map((a) => (
                  <tr key={a.admin_id}>
                    <td className="px-4 py-3 font-semibold">{a.username}{a.admin_id === me.admin_id && <span className="ml-2 text-xs text-gray-500">(kamu)</span>}</td>
                    <td className="px-4 py-3">
                      <select value={a.role} disabled={a.admin_id === me.admin_id || busy} onChange={(e) => changeRole(a, e.target.value)} aria-label="Role"
                        className="px-2 py-1 rounded-lg bg-white dark:bg-[#111a2e] border border-gray-200 dark:border-white/10">
                        {ROLE_OPTIONS.map((o) => <option key={o.value}>{o.value}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3"><Badge variant={a.is_active ? 'PAID' : 'UNPAID'} size="sm">{a.is_active ? 'Aktif' : 'Nonaktif'}</Badge></td>
                    <td className="px-4 py-3 text-gray-500">{a.last_login ? formatDateShort(a.last_login) : '-'}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                      <Button size="sm" variant="outline" onClick={() => { setForm({ ...form, password: '' }); setModal({ admin: a }) }}><KeyRound className="w-4 h-4" /></Button>
                      {a.admin_id !== me.admin_id && <Button size="sm" variant="outline" onClick={() => toggle(a)} disabled={busy}>{a.is_active ? 'Nonaktifkan' : 'Aktifkan'}</Button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal isOpen={modal === 'create'} onClose={() => setModal(null)} title="Tambah admin">
        <div className="space-y-4">
          <Input label="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <Input label="Password (min. 6 karakter)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Select label="Role" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} options={ROLE_OPTIONS} />
          <Button onClick={create} loading={busy} disabled={busy || !form.username || form.password.length < 6} className="w-full">Buat admin</Button>
        </div>
      </Modal>

      <Modal isOpen={!!modal?.admin} onClose={() => setModal(null)} title={`Reset password ${modal?.admin?.username || ''}`}>
        <div className="space-y-4">
          <Input label="Password baru (min. 6 karakter)" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <Button onClick={resetPw} loading={busy} disabled={busy || form.password.length < 6} className="w-full">Simpan</Button>
        </div>
      </Modal>
    </div>
  )
}

export default AdminManagement
