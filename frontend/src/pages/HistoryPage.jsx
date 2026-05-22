import { useEffect, useState } from 'react'
import { getHistory, deleteRecord } from '../api/client'
import { getLabelMeta } from '../config/labels'

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

export default function HistoryPage() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = async () => {
    try {
      const res = await getHistory()
      setRecords(res.data)
    } catch {
      setError('Could not load history.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    await deleteRecord(id)
    setRecords((prev) => prev.filter((r) => r.id !== id))
  }

  useEffect(() => { load() }, [])

  if (loading) return <div className="text-slate-400 text-sm">Loading history...</div>
  if (error) return <div className="text-red-500 text-sm">{error}</div>

  return (
    <div className="animate-fade-up">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Classification History</h1>
        <p className="text-slate-500 text-sm">{records.length} documents classified</p>
      </div>

      {records.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center">
          <p className="text-slate-400">No classifications yet. Upload a document to get started.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((r) => {
            const { icon, color } = getLabelMeta(r.predicted_label)
            return (
              <div
                key={r.id}
                className="bg-white border border-slate-100 rounded-xl px-5 py-4 flex items-center gap-4 hover:border-slate-200 transition-colors"
              >
                <span className={`text-xl w-9 h-9 flex items-center justify-center rounded-lg border text-center ${color}`}>
                  {icon}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 text-sm truncate">{r.filename}</p>
                  <p className="text-xs text-slate-400 capitalize">{r.predicted_label}</p>
                </div>
                <span className="text-xs font-medium text-brand-500 bg-brand-50 px-2 py-1 rounded-full">
                  {Math.round(r.confidence * 100)}%
                </span>
                <span className="text-xs text-slate-400 hidden sm:block">{formatDate(r.created_at)}</span>
                <button
                  onClick={() => handleDelete(r.id)}
                  className="text-slate-300 hover:text-red-400 transition-colors ml-2"
                  aria-label="Delete"
                >
                  ✕
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
