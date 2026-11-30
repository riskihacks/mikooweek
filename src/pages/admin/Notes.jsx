import { useState, useEffect } from 'react'
import { StickyNote, Plus, Edit2, Trash2, Save, X } from 'lucide-react'
import { Card, Button, Input, Textarea, LoadingSpinner, EmptyState } from '../../components/common'
import { apiService } from '../../services/api'
import toast from 'react-hot-toast'
import { formatDate } from '../../utils/helpers'

const Notes = () => {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [creating, setCreating] = useState(false)
  const [formData, setFormData] = useState({ title: '', content: '' })

  useEffect(() => {
    fetchNotes()
  }, [])

  const fetchNotes = async () => {
    try {
      const r = await apiService.getSettings()
      if (r.success) {
        const notesData = r.settings.admin_notes ? JSON.parse(r.settings.admin_notes) : []
        setNotes(notesData)
      }
    } catch (error) {
      console.error('Error fetching notes:', error)
    } finally {
      setLoading(false)
    }
  }

  const saveNotes = async (updatedNotes) => {
    try {
      const r = await apiService.updateSettings({
        admin_notes: JSON.stringify(updatedNotes)
      })
      if (r.success) {
        setNotes(updatedNotes)
        return true
      }
      return false
    } catch (error) {
      console.error('Error saving notes:', error)
      return false
    }
  }

  const handleCreate = async () => {
    if (!formData.title.trim()) {
      toast.error('Judul catatan tidak boleh kosong')
      return
    }

    const newNote = {
      id: Date.now().toString(),
      title: formData.title,
      content: formData.content,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    const updated = [newNote, ...notes]
    if (await saveNotes(updated)) {
      toast.success('Catatan berhasil dibuat')
      setFormData({ title: '', content: '' })
      setCreating(false)
    } else {
      toast.error('Gagal membuat catatan')
    }
  }

  const handleUpdate = async () => {
    if (!formData.title.trim()) {
      toast.error('Judul catatan tidak boleh kosong')
      return
    }

    const updated = notes.map(note =>
      note.id === editing
        ? { ...note, title: formData.title, content: formData.content, updatedAt: new Date().toISOString() }
        : note
    )

    if (await saveNotes(updated)) {
      toast.success('Catatan berhasil diupdate')
      setEditing(null)
      setFormData({ title: '', content: '' })
    } else {
      toast.error('Gagal update catatan')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus catatan ini?')) return

    const updated = notes.filter(note => note.id !== id)
    if (await saveNotes(updated)) {
      toast.success('Catatan berhasil dihapus')
    } else {
      toast.error('Gagal menghapus catatan')
    }
  }

  const startEdit = (note) => {
    setEditing(note.id)
    setFormData({ title: note.title, content: note.content })
    setCreating(false)
  }

  const cancelEdit = () => {
    setEditing(null)
    setCreating(false)
    setFormData({ title: '', content: '' })
  }

  if (loading) return <LoadingSpinner className="py-16" />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <StickyNote className="w-8 h-8" />
            Catatan
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Catatan pribadi untuk admin (tidak terlihat oleh client)
          </p>
        </div>
        {!creating && !editing && (
          <Button onClick={() => setCreating(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Buat Catatan
          </Button>
        )}
      </div>

      {/* Form Create/Edit */}
      {(creating || editing) && (
        <Card className="p-6 space-y-4 border-2 border-primary-500">
          <Input
            label="Judul Catatan"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Contoh: Daftar client prioritas"
          />
          <Textarea
            label="Isi Catatan"
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            rows={6}
            placeholder="Tulis catatan di sini..."
          />
          <div className="flex gap-2">
            <Button onClick={editing ? handleUpdate : handleCreate}>
              <Save className="w-4 h-4 mr-2" />
              {editing ? 'Update' : 'Simpan'}
            </Button>
            <Button variant="outline" onClick={cancelEdit}>
              <X className="w-4 h-4 mr-2" />
              Batal
            </Button>
          </div>
        </Card>
      )}

      {/* Notes List */}
      {notes.length === 0 ? (
        <EmptyState
          icon={StickyNote}
          title="Belum ada catatan"
          description="Buat catatan pertama Anda untuk menyimpan informasi penting"
          action={
            <Button onClick={() => setCreating(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Buat Catatan
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {notes.map((note) => (
            <Card key={note.id} className="p-5 space-y-3 hover:border-primary-500 transition-colors">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-lg flex-1 break-words">{note.title}</h3>
                <div className="flex gap-1 shrink-0">
                  <button
                    onClick={() => startEdit(note)}
                    className="p-1.5 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/30 text-primary-600"
                    title="Edit"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(note.id)}
                    className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {note.content && (
                <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap break-words line-clamp-6">
                  {note.content}
                </p>
              )}

              <div className="pt-2 border-t border-gray-200 dark:border-white/10">
                <p className="text-xs text-gray-500">
                  {formatDate(note.updatedAt)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default Notes
