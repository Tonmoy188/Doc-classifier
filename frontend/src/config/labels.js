/**
 * Central label configuration — single source of truth.
 *
 * Why this exists: DOCUMENT_LABELS in classifier.py and the frontend
 * icon/color maps were duplicated across ClassifyPage and HistoryPage.
 * If the backend adds a new label, the frontend would silently show
 * nothing. This file handles that with a deterministic fallback.
 */

export const LABEL_CONFIG = {
  'medical report': {
    icon: '🏥',
    color: 'bg-rose-50 text-rose-700 border-rose-100',
    description: 'Clinical notes, lab results, discharge summaries',
  },
  'legal contract': {
    icon: '⚖️',
    color: 'bg-amber-50 text-amber-700 border-amber-100',
    description: 'Agreements, NDAs, terms and conditions',
  },
  'invoice or financial document': {
    icon: '💰',
    color: 'bg-green-50 text-green-700 border-green-100',
    description: 'Invoices, receipts, financial statements',
  },
  'research paper or academic document': {
    icon: '📚',
    color: 'bg-blue-50 text-blue-700 border-blue-100',
    description: 'Academic papers, studies, theses',
  },
  'news article': {
    icon: '📰',
    color: 'bg-slate-50 text-slate-700 border-slate-200',
    description: 'Journalism, press releases, editorials',
  },
  'personal letter or email': {
    icon: '✉️',
    color: 'bg-purple-50 text-purple-700 border-purple-100',
    description: 'Correspondence, emails, personal messages',
  },
  'technical manual or user guide': {
    icon: '🔧',
    color: 'bg-orange-50 text-orange-700 border-orange-100',
    description: 'Manuals, API docs, how-to guides',
  },
  'general document': {
    icon: '📄',
    color: 'bg-slate-50 text-slate-600 border-slate-200',
    description: 'Miscellaneous or unclassified document',
  },
}

/**
 * Deterministic fallback for unknown labels.
 * Maps any unrecognised string to one of 6 color themes
 * using a simple character-code hash — so new backend labels
 * never break the UI, they just get a consistent generated style.
 */
const FALLBACK_COLORS = [
  'bg-teal-50 text-teal-700 border-teal-100',
  'bg-cyan-50 text-cyan-700 border-cyan-100',
  'bg-indigo-50 text-indigo-700 border-indigo-100',
  'bg-pink-50 text-pink-700 border-pink-100',
  'bg-lime-50 text-lime-700 border-lime-100',
  'bg-sky-50 text-sky-700 border-sky-100',
]

function hashLabel(label) {
  let hash = 0
  for (let i = 0; i < label.length; i++) {
    hash = (hash * 31 + label.charCodeAt(i)) & 0xffff
  }
  return hash
}

export function getLabelMeta(label) {
  if (LABEL_CONFIG[label]) return LABEL_CONFIG[label]
  // Graceful fallback — unknown label gets a deterministic style
  const colorIndex = hashLabel(label) % FALLBACK_COLORS.length
  return {
    icon: '🗂️',
    color: FALLBACK_COLORS[colorIndex],
    description: 'Document type detected by AI',
  }
}
