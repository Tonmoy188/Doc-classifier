import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'

const COLORS = [
  '#4f6ef7', '#7c95ff', '#a5b4fc',
  '#c7d2fe', '#e0e7ff', '#ede9fe',
  '#ddd6fe', '#c4b5fd',
]

export default function ConfidenceChart({ scores }) {
  const data = [...scores]
    .sort((a, b) => b.score - a.score)
    .map((s) => ({
      label: s.label.replace(' or ', '/').replace(' and ', '/'),
      score: Math.round(s.score * 100),
    }))

  return (
    <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm">
      <h3 className="text-sm font-semibold text-slate-700 mb-4">All Category Scores</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 40 }}>
          <XAxis type="number" domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fontSize: 11 }} />
          <YAxis
            type="category"
            dataKey="label"
            width={160}
            tick={{ fontSize: 11 }}
            tickFormatter={(v) => v.length > 22 ? v.slice(0, 22) + '…' : v}
          />
          <Tooltip formatter={(v) => [`${v}%`, 'Confidence']} />
          <Bar dataKey="score" radius={[0, 6, 6, 0]}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
