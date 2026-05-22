import { getLabelMeta } from '../config/labels'

export default function ResultCard({ result }) {
  const { icon, color, description } = getLabelMeta(result.predicted_label)
  const confidencePct = Math.round(result.confidence * 100)

  const confidenceBadge =
    confidencePct >= 75 ? 'text-green-600 bg-green-50 border-green-100'
    : confidencePct >= 50 ? 'text-yellow-600 bg-yellow-50 border-yellow-100'
    : 'text-red-600 bg-red-50 border-red-100'

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
      <div className="flex items-start gap-4">
        <div className={`text-3xl w-14 h-14 flex items-center justify-center rounded-xl border ${color}`}>
          {icon}
        </div>
        <div className="flex-1">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Predicted Category</p>
          <h2 className="text-xl font-bold text-slate-900 capitalize">{result.predicted_label}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{description}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-xs font-medium px-2 py-1 rounded-full border ${confidenceBadge}`}>
              {confidencePct}% confidence
            </span>
            <span className="text-xs text-slate-400">{result.word_count?.toLocaleString()} words</span>
            <span className="text-xs text-slate-400 uppercase">{result.file_type}</span>
          </div>
        </div>
      </div>

      {result.text_preview && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <p className="text-xs text-slate-400 mb-1">Text preview</p>
          <p className="text-sm text-slate-600 leading-relaxed line-clamp-3 font-mono bg-slate-50 p-3 rounded-lg">
            {result.text_preview}
          </p>
        </div>
      )}
    </div>
  )
}
