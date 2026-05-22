import { useState, useCallback, useEffect, useRef } from 'react'
import { useDropzone } from 'react-dropzone'
import { classifyDocument } from '../api/client'
import { getLabelMeta } from '../config/labels'
import ResultCard from '../components/ResultCard'
import ConfidenceChart from '../components/ConfidenceChart'

const ANALYSIS_STAGES = [
  { text: 'Uploading document...' },
  { text: 'Parsing layout and text layers...' },
  { text: 'Running DeBERTa-v3 inference...' },
  { text: 'Finalizing classification...' },
]

// Safely extract a human-readable message from FastAPI error shapes:
// string detail, array of validation errors, or unexpected object.
function parseBackendError(err) {
  const detail = err.response?.data?.detail
  if (!detail) return 'Server failed to process the document.'
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) return detail[0]?.msg || 'Validation error.'
  return 'Unexpected server error. Please try again.'
}

export default function ClassifyPage() {
  const [file, setFile]         = useState(null)
  const [result, setResult]     = useState(null)
  const [error, setError]       = useState(null)
  const [loading, setLoading]   = useState(false)
  const [progress, setProgress] = useState(0)
  const [stageIndex, setStageIndex] = useState(0)

  // Ref keeps the interval ID stable across renders and accessible in cleanup
  const stageTimerRef = useRef(null)

  // Cancel any running interval when component unmounts — prevents state
  // updates on an unmounted component and stale-closure memory leaks.
  useEffect(() => {
    return () => { if (stageTimerRef.current) clearInterval(stageTimerRef.current) }
  }, [])

  const clearTimer = () => {
    if (stageTimerRef.current) {
      clearInterval(stageTimerRef.current)
      stageTimerRef.current = null
    }
  }

  const onDrop = useCallback((accepted) => {
    setFile(accepted[0])
    setResult(null)
    setError(null)
    setProgress(0)
    setStageIndex(0)
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc'],
      'text/plain': ['.txt'],
    },
    maxFiles: 1,
  })

  const handleClassify = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    setResult(null)
    setProgress(0)
    setStageIndex(0)

    try {
      const responsePromise = classifyDocument(file, (pct) => {
        setProgress(pct)
        if (pct === 100) setStageIndex(1)
      })

      // Advance stages every 2.5s but lock at the last stage — never
      // resets to 0 until the promise actually resolves or rejects.
      stageTimerRef.current = setInterval(() => {
        setStageIndex((prev) =>
          prev < ANALYSIS_STAGES.length - 1 ? prev + 1 : prev
        )
      }, 2500)

      const res = await responsePromise
      clearTimer()
      setResult(res.data)
    } catch (err) {
      clearTimer()
      setError(parseBackendError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="animate-fade-up">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-1">Classify a Document</h1>
        <p className="text-slate-500 text-sm">
          Upload a PDF, DOCX, or TXT — AI will identify the document type with confidence scores.
        </p>
      </div>

      {/* Dropzone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all
          ${isDragActive ? 'border-brand-500 bg-brand-50' : 'border-slate-200 hover:border-brand-300 bg-white'}
        `}
      >
        <input {...getInputProps()} />
        <div className="text-4xl mb-4">
          {file ? getLabelMeta('general document').icon : '📂'}
        </div>
        {file ? (
          <div>
            <p className="font-medium text-slate-800">{file.name}</p>
            <p className="text-sm text-slate-400 mt-1">{(file.size / 1024).toFixed(1)} KB</p>
          </div>
        ) : (
          <div>
            <p className="text-slate-600 font-medium">Drop your file here</p>
            <p className="text-sm text-slate-400 mt-1">PDF, DOCX, DOC, or TXT — up to 10MB</p>
          </div>
        )}
      </div>

      {/* Actions */}
      {file && (
        <div className="mt-4 flex gap-3">
          <button
            onClick={handleClassify}
            disabled={loading}
            className="flex-1 py-3 bg-brand-500 text-white rounded-xl font-medium hover:bg-brand-600 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span className="font-mono text-xs tracking-tight">
                  {stageIndex === 0
                    ? `Uploading ${progress}%`
                    : ANALYSIS_STAGES[stageIndex].text}
                </span>
              </span>
            ) : (
              'Classify Document'
            )}
          </button>
          <button
            onClick={() => { setFile(null); setResult(null); setError(null) }}
            disabled={loading}
            className="px-4 py-3 border border-slate-200 rounded-xl text-sm text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors"
          >
            Clear
          </button>
        </div>
      )}

      {/* Upload progress bar */}
      {loading && stageIndex === 0 && progress > 0 && (
        <div className="mt-2 h-1 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-500 transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {/* Error — now handles string, array, and object FastAPI detail shapes */}
      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 text-sm flex gap-2">
          <span>⚠️</span> {error}
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="mt-8 space-y-6 animate-fade-up">
          <ResultCard result={result} />
          <ConfidenceChart scores={result.all_scores} />
        </div>
      )}
    </div>
  )
}