import { useRef, useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Cpu,
  FileSpreadsheet,
  FileText,
  Loader2,
  RotateCcw,
  UploadCloud,
  X,
} from 'lucide-react'
import { API_BASE_URL, QUICK_SAMPLES } from '../../data/samples.js'
import { AiScanningOverlay } from '../motion/MotionPrimitives.jsx'

export default function InputCard({
  inputText,
  onInputChange,
  appendMode,
  onToggleAppend,
  onReset,
  onAnalyzeLive,
  onBatchComplete,
  activeBackendProjectId,
  activeProjectName,
  loading,
  error,
  onClearError,
}) {
  const [activeTab, setActiveTab] = useState('live')

  // Upload CSV/Excel states
  const fileInputRef = useRef(null)
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewData, setPreviewData] = useState(null)
  const [selectedColumn, setSelectedColumn] = useState('')
  const [previewLoading, setPreviewLoading] = useState(false)
  const [batchLoading, setBatchLoading] = useState(false)
  const [batchProgress, setBatchProgress] = useState(0)
  const [uploadError, setUploadError] = useState(null)

  const lineCount = inputText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean).length

  const applySample = (text) => {
    setActiveTab('live')
    onClearError?.()
    onInputChange(text)
  }

  const handleFileSelected = async (file) => {
    if (!file) return
    const validExt = /\.(csv|xlsx|xls)$/i.test(file.name)
    if (!validExt) {
      setUploadError('Format file tidak didukung. Gunakan file .csv, .xlsx, atau .xls.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Ukuran file melebihi batas 5 MB. Perkecil dataset terlebih dahulu.')
      return
    }

    setSelectedFile(file)
    setPreviewData(null)
    setSelectedColumn('')
    setUploadError(null)
    setPreviewLoading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(`${API_BASE_URL}/api/upload/preview`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) {
        let message = `Gagal membaca file (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      setPreviewData(data)

      // Auto-select likely text column
      const cols = data.columns || []
      const preferred = cols.find((c) =>
        /komentar|text|teks|kalimat|tuturan|comment|tweet|caption|isi/i.test(c),
      )
      setSelectedColumn(preferred || cols[0] || '')
    } catch (err) {
      if (err instanceof TypeError) {
        setUploadError('Tidak dapat terhubung ke server analisis. Pastikan backend aktif lalu coba lagi.')
      } else {
        setUploadError(err.message || 'Gagal memuat pratinjau file.')
      }
    } finally {
      setPreviewLoading(false)
    }
  }

  const handleDrop = (event) => {
    event.preventDefault()
    setDragActive(false)
    const file = event.dataTransfer.files?.[0]
    if (file) handleFileSelected(file)
  }

  const handleClearFile = () => {
    setSelectedFile(null)
    setPreviewData(null)
    setSelectedColumn('')
    setUploadError(null)
    setBatchProgress(0)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleAnalyzeBatch = async () => {
    if (!selectedFile || !selectedColumn) return

    setBatchLoading(true)
    setUploadError(null)
    setBatchProgress(1)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('text_column', selectedColumn)
      if (activeBackendProjectId) {
        formData.append('project_id', String(activeBackendProjectId))
      } else if (activeProjectName) {
        formData.append('project_name', activeProjectName)
      }

      const response = await fetch(`${API_BASE_URL}/api/analyze-batch`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!response.ok) {
        let message = `Gagal menganalisis batch (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) message = payload.detail
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      setBatchProgress(100)
      onBatchComplete(data)
    } catch (err) {
      if (err instanceof TypeError) {
        setUploadError('Tidak dapat terhubung ke server analisis. Pastikan backend aktif lalu coba lagi.')
      } else {
        setUploadError(err.message || 'Terjadi kesalahan saat menganalisis file.')
      }
      setBatchProgress(0)
    } finally {
      setBatchLoading(false)
    }
  }

  return (
    <section className="glass-panel rounded-2xl p-5 sm:p-6">
      {/* Tabs Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div
          role="tablist"
          aria-label="Mode input analisis"
          className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-[#090D16]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'live'}
            onClick={() => setActiveTab('live')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-base ${
              activeTab === 'live'
                ? 'bg-white text-amber-800 shadow-sm dark:bg-amber-500/15 dark:text-amber-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <FileText className="h-4 w-4" />
            Live Text / Paste
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'upload'}
            onClick={() => setActiveTab('upload')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-base ${
              activeTab === 'upload'
                ? 'bg-white text-amber-800 shadow-sm dark:bg-amber-500/15 dark:text-amber-300'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Upload CSV / Excel
          </button>
        </div>

        <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
          {activeTab === 'live' ? (
            <>
              Terdeteksi:{' '}
              <span className="font-semibold text-amber-700 dark:text-amber-300">{lineCount}</span>{' '}
              baris teks
            </>
          ) : previewData ? (
            <>
              Dataset:{' '}
              <span className="font-semibold text-teal-700 dark:text-teal-300">
                {previewData.total_rows}
              </span>{' '}
              baris
            </>
          ) : (
            <span>Format: .csv / .xlsx (maks. 5 MB)</span>
          )}
        </div>
      </div>

      {/* TAB 1: LIVE TEXT / PASTE */}
      {activeTab === 'live' ? (
        <div className="mt-4">
          <label htmlFor="asik-textarea" className="sr-only">
            Masukkan 1 atau banyak komentar Bahasa Indonesia
          </label>
          <textarea
            id="asik-textarea"
            rows={4}
            value={inputText}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && lineCount > 0 && !loading) {
                e.preventDefault()
                onAnalyzeLive()
              }
            }}
            placeholder="Tempel 1 kalimat atau banyak komentar sekaligus (pisahkan tiap komentar dengan Enter • Ctrl+Enter untuk analisis)..."
            className="w-full resize-y rounded-xl border border-slate-300 bg-white p-4 text-base leading-relaxed text-slate-900 placeholder:text-slate-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/25 focus:outline-none dark:border-slate-700 dark:bg-[#090D16] dark:text-slate-100"
          />

          {/* Quick Sample Row */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">Contoh Cepat:</span>

            {[
              { label: 'Kesopanan Positif', sample: QUICK_SAMPLES.kesopananPositif },
              { label: 'Kesopanan Negatif', sample: QUICK_SAMPLES.kesopananNegatif },
              { label: 'Sarkastik', sample: QUICK_SAMPLES.sarkastik },
              { label: 'Keluhan/Emosional', sample: QUICK_SAMPLES.keluhanEmosional },
              { label: '5 Sampel Acak', sample: QUICK_SAMPLES.fiveRandom },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => applySample(item.sample)}
                className="rounded-lg border border-slate-300 bg-slate-100 px-3 py-1.5 font-mono text-xs font-medium text-slate-700 transition hover:border-amber-500/50 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:text-amber-300"
              >
                {item.label}
              </button>
            ))}
          </div>

          {loading && (
            <div className="mt-4">
              <AiScanningOverlay label="Menganalisis korpus dengan model lokal IndoBERTweet..." />
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/12 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Action Bar */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <label className="inline-flex cursor-pointer items-center gap-2.5 select-none">
              <button
                type="button"
                role="switch"
                aria-checked={appendMode}
                onClick={onToggleAppend}
                className={`relative inline-flex h-6 w-11 items-center rounded-full border transition ${
                  appendMode
                    ? 'border-amber-500/60 bg-amber-500/25'
                    : 'border-slate-300 bg-slate-200 dark:border-slate-700 dark:bg-slate-900'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full transition ${
                    appendMode
                      ? 'translate-x-5 bg-amber-600 dark:bg-amber-400'
                      : 'translate-x-1 bg-slate-500'
                  }`}
                />
              </button>
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                Gabungkan dengan hasil sebelumnya
              </span>
            </label>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onReset}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-900 active:scale-[0.98] disabled:opacity-50 dark:border-slate-700 dark:bg-[#090D16] dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Bersihkan
              </button>

              <button
                type="button"
                onClick={onAnalyzeLive}
                disabled={loading || lineCount === 0}
                className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 sm:text-base"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Menganalisis...
                  </>
                ) : (
                  <>
                    <Cpu className="h-4 w-4" />
                    Analisis Teks
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: UPLOAD CSV / EXCEL */
        <div className="mt-4 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={(e) => handleFileSelected(e.target.files?.[0])}
          />

          {/* Keyboard-accessible Drag-and-Drop Zone */}
          {!selectedFile ? (
            <button
              type="button"
              onDragOver={(e) => {
                e.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`w-full cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition ${
                dragActive
                  ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-500/10'
                  : 'border-slate-300 bg-slate-50 hover:border-amber-500/60 dark:border-slate-700 dark:bg-[#090D16] dark:hover:border-amber-400/60'
              }`}
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300">
                <UploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                Seret &amp; lepas file CSV atau Excel di sini
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                atau klik / tekan Enter untuk memilih file (.csv, .xlsx, maks. 5 MB)
              </p>
            </button>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090D16]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-500/35 dark:bg-teal-500/12 dark:text-teal-300">
                    <FileSpreadsheet className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-base font-semibold text-slate-900 dark:text-white">
                      {selectedFile.name}
                    </div>
                    <div className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                      {(selectedFile.size / 1024).toFixed(1)} KB
                      {previewData ? ` • ${previewData.total_rows} baris terdeteksi` : ''}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleClearFile}
                  disabled={batchLoading}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                  Ganti File
                </button>
              </div>

              {previewLoading && (
                <div className="mt-4 flex items-center gap-2 font-mono text-xs text-amber-700 dark:text-amber-300">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Membaca struktur kolom &amp; 5 baris sampel...
                </div>
              )}

              {previewData && (
                <div className="mt-4 space-y-4">
                  {/* Column Dropdown */}
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div className="min-w-[220px] flex-1">
                      <label
                        htmlFor="csv-column-select"
                        className="mb-1.5 block font-mono text-xs font-semibold text-slate-700 uppercase dark:text-slate-300"
                      >
                        Pilih Kolom Teks Komentar
                      </label>
                      <select
                        id="csv-column-select"
                        value={selectedColumn}
                        onChange={(e) => setSelectedColumn(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-[#0F172A] dark:text-slate-100"
                      >
                        {previewData.columns.map((col) => (
                          <option key={col} value={col}>
                            {col}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleAnalyzeBatch}
                      disabled={batchLoading || !selectedColumn}
                      className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold disabled:opacity-50 sm:text-base"
                    >
                      {batchLoading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Memproses Batch...
                        </>
                      ) : (
                        <>
                          <Cpu className="h-4 w-4" />
                          Analisis Batch Dataset
                        </>
                      )}
                    </button>
                  </div>

                  {/* Honest Indeterminate / Done Batch Status */}
                  {batchLoading && (
                    <div
                      role="status"
                      className="flex items-center gap-2.5 rounded-xl border border-amber-500/35 bg-amber-50 px-4 py-3 font-mono text-xs text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300"
                    >
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Mengunggah &amp; menganalisis seluruh baris dengan IndoBERTweet...</span>
                    </div>
                  )}
                  {!batchLoading && batchProgress === 100 && (
                    <div
                      role="status"
                      className="flex items-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-4 py-2.5 font-mono text-xs font-semibold text-teal-800 dark:border-teal-500/35 dark:bg-teal-500/12 dark:text-teal-300"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Batch selesai dianalisis dan disimpan.</span>
                    </div>
                  )}

                  {/* 5 Sample Rows Preview Table */}
                  <div>
                    <div className="mb-2 flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-slate-600 uppercase dark:text-slate-400">
                      <CheckCircle2 className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                      Pratinjau 5 Baris Sampel
                    </div>
                    <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-xs">
                        <thead className="border-b border-slate-200 bg-slate-100 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
                          <tr>
                            {previewData.columns.map((col) => (
                              <th
                                key={col}
                                className={`px-3 py-2 whitespace-nowrap ${
                                  col === selectedColumn ? 'text-amber-700 dark:text-amber-300' : ''
                                }`}
                              >
                                {col}
                                {col === selectedColumn ? ' ★' : ''}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 bg-white text-slate-700 dark:divide-slate-800 dark:bg-[#090D16] dark:text-slate-300">
                          {previewData.sample_rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {previewData.columns.map((col) => (
                                <td
                                  key={col}
                                  className={`max-w-[260px] truncate px-3 py-2 ${
                                    col === selectedColumn ? 'font-medium text-slate-900 dark:text-white' : ''
                                  }`}
                                >
                                  {row[col] || '—'}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {uploadError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/12 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span>{uploadError}</span>
            </div>
          )}
        </div>
      )}
    </section>
  )
}
