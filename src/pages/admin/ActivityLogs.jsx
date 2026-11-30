import { useState, useEffect } from 'react'
import { ScrollText } from 'lucide-react'
import { Card, LoadingSpinner, EmptyState } from '../../components/common'
import { apiService } from '../../services/api'
import { formatDate } from '../../utils/helpers'

const ActivityLogs = () => {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiService.getActivityLogs({ limit: 200 }).then((r) => { if (r.success) setLogs(r.logs || []) }).finally(() => setLoading(false))
  }, [])

  if (loading) return <LoadingSpinner className="py-16" />
  if (logs.length === 0) return <Card><EmptyState icon={ScrollText} title="Belum ada aktivitas" /></Card>

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-white/5 text-left text-gray-500">
            <tr>{['Waktu', 'Admin', 'Aksi', 'Pesanan', 'Keterangan'].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-white/10">
            {logs.map((l) => (
              <tr key={l.log_id}>
                <td className="px-4 py-3 whitespace-nowrap text-gray-500">{formatDate(l.timestamp)}</td>
                <td className="px-4 py-3 font-semibold">{l.admin_username}</td>
                <td className="px-4 py-3"><span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-white/10 text-xs font-semibold">{l.action}</span></td>
                <td className="px-4 py-3">{l.order_id || '-'}</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{l.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export default ActivityLogs
