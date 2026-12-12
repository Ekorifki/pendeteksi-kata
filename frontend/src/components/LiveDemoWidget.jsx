import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  Cpu,
  Database,
  Send,
  X,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext.jsx'
import { API_BASE_URL, getCategoryMeta, getThemeCategoryColor } from '../data/samples.js'
import { AiScanningOverlay, AnimatedCounter } from './motion/MotionPrimitives.jsx'

const DEMO_PRESETS = [
  {
    label: 'Kesopanan Positif',
    color: '#00FFA3',
    text: 'Terima kasih banyak atas arahannya, sangat membantu tim kami!',
  },
  {
    label: 'Sarkastik',
    color: '#FFB800',
    text: 'Wah hebat banget ya, baru datang pas semua kerjaan udah beres.',
  },
  {
    label: 'Keluhan/Emosional',
    color: '#A855F7',
    text: 'Capek banget nunggu sistem error dari pagi gak kelar-kelar anjir.',
  },
  {
    label: 'Slang Baru (Uji AI)',
    color: '#00F0FF',
    text: 'Argumennya beneran brainrot dan delulu banget sih.',
  },
]

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function HighlightedPreview({ text, phrases, color }) {
  const valid = (phrases || [])
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)

  if (!valid.length) return <span>{text}</span>

  const regex = new RegExp(`(${valid.map(escapeRegExp).join('|')})`, 'gi')
  return (
    <>
      {text.split(regex).map((part, idx) => {
        const match = valid.some((p) => p.toLowerCase() === part.toLowerCase())
        if (!match) return <span key={idx}>{part}</span>
        return (
          <mark
            key={idx}
            className="rounded px-1.5 py-0.5 font-semibold"
            style={{
              backgroundColor: `${color}24`,
              color,
              boxShadow: `inset 0 -1px 0 ${color}80`,
            }}
          >
            {part}
          </mark>
        )
      })}
    </>
  )
}

export default function LiveDemoWidget() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)

  const runDemoAnalyze = async (targetText) => {
    const cleaned = (targetText ?? text).trim()
    if (cleaned.length < 2) {
      setError('Masukkan minimal 2 karakter untuk diuji.')
      return
    }

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const response = await fetch(`${API_BASE_URL}/api/demo/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: cleaned }),
      })

      if (!response.ok) {
        let message = `Gagal menganalisis (HTTP ${response.status}).`
        try {
          const payload = await response.json()
          if (payload?.detail) {
            message = typeof payload.detail === 'string' ? payload.detail : JSON.stringify(payload.detail)
          }
        } catch {
          // fallback
        }
        throw new Error(message)
      }

      const data = await response.json()
      setResult(data)
    } catch (err) {
      if (err instanceof TypeError) {
        setError('Server backend belum dapat dihubungi. Pastikan layanan API sedang aktif.')
      } else {
        setError(err.message || 'Gagal menjalankan analisis demo.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    runDemoAnalyze(text)
  }

  const meta = result ? getCategoryMeta(result.category_code) : null
  const activeColor = meta ? getThemeCategoryColor(meta, isDark) : null

  return (
    <section id="live-demo" className="scroll-mt-20 py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel relative overflow-hidden rounded-2xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="type-heading text-slate-950 dark:text-white">
                Uji Kalimat Secara Langsung
              </h2>
              <p className="prose-measure mt-2 text-base text-slate-600 dark:text-slate-300">
                Ketik satu kalimat atau pilih preset untuk mengecek 11 kategori kesantunan dengan
                model lokal{' '}
                <span className="font-semibold text-slate-950 dark:text-white">IndoBERTweet</span>{' '}
                dan detektor paralinguistik.
              </p>
            </div>

            <div className="flex items-center gap-2 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
              <span>Tanpa Login</span>
              <span aria-hidden="true">•</span>
              <span className="rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-slate-700 dark:border-slate-700 dark:bg-[#090D16]/80 dark:text-slate-300">
                {text.length}/280 karakter
              </span>
            </div>
          </div>

          {/* Input Form */}
          <form onSubmit={handleSubmit} className="mt-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <label htmlFor="live-demo-input" className="sr-only">
                  Masukkan satu kalimat Bahasa Indonesia untuk dianalisis
                </label>
                <input
                  id="live-demo-input"
                  type="text"
                  maxLength={280}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Ketik satu kalimat komentar Bahasa Indonesia untuk diuji..."
                  className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pr-10 pl-4 text-base text-slate-900 placeholder:text-slate-500 focus:border-amber-500 focus:ring-2 focus:ring-amber-500/25 focus:outline-none dark:border-slate-700 dark:bg-[#090D16]/80 dark:text-slate-100"
                />
                {text.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setText('')
                      setError(null)
                    }}
                    aria-label="Hapus teks"
                    className="absolute top-1/2 right-2.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-200 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <motion.button
                type="submit"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading || text.trim().length < 2}
                className="btn-gradient-cyber inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-base font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                Uji Kalimat
              </motion.button>
            </div>

            {/* 4 Quick Presets */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">Contoh cepat:</span>
              {DEMO_PRESETS.map((preset) => (
                <motion.button
                  key={preset.label}
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  disabled={loading}
                  onClick={() => {
                    setText(preset.text)
                    runDemoAnalyze(preset.text)
                  }}
                  className="rounded-lg border border-slate-300 bg-slate-100/80 px-3 py-1.5 font-mono text-xs font-medium text-slate-700 transition hover:border-amber-500/50 hover:text-amber-700 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:text-amber-300"
                >
                  {preset.label}
                </motion.button>
              ))}
            </div>
          </form>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start justify-between gap-3 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/12 dark:text-rose-200"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{error}</span>
              </div>
              <button
                type="button"
                onClick={() => setError(null)}
                aria-label="Tutup pesan kesalahan"
                className="shrink-0 rounded-md p-0.5 text-rose-700 hover:bg-rose-200/70 dark:text-rose-300 dark:hover:bg-rose-500/20"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Scanning Animation OR Animated Result Card */}
          <div className="mt-5">
            <AnimatePresence mode="wait">
              {loading && (
                <AiScanningOverlay
                  key="scanning"
                  label="Memindai kesantunan & pola paralinguistik..."
                />
              )}

              {!loading && result && meta && activeColor && (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-[#090D16]/85"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-xs font-bold"
                        style={{
                          backgroundColor: `${activeColor}1A`,
                          color: activeColor,
                          border: `1px solid ${activeColor}50`,
                        }}
                      >
                        [{result.category_code}] {result.category_name}
                      </span>

                      <span className="rounded-full border border-slate-300 bg-white px-3 py-1 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                        {result.main_category}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
                          result.detection_source === 'dataset'
                            ? 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-400/40 dark:bg-teal-500/12 dark:text-teal-300'
                            : 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/12 dark:text-amber-300'
                        }`}
                      >
                        {result.detection_source === 'dataset' ? (
                          <>
                            <Database className="h-3.5 w-3.5" />
                            Kamus Terverifikasi
                          </>
                        ) : (
                          <>
                            <Cpu className="h-3.5 w-3.5" />
                            IndoBERTweet ML
                          </>
                        )}
                      </span>
                    </div>

                    <div className="rounded-lg border border-slate-300 bg-white px-3 py-1 font-mono text-xs tabular-nums text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                      Keyakinan:{' '}
                      <span className="font-bold text-amber-700 dark:text-amber-300">
                        <AnimatedCounter value={result.confidence_score} suffix="%" />
                      </span>
                    </div>
                  </div>

                  {/* Highlighted Original Text */}
                  <p className="mt-4 text-base leading-relaxed font-medium text-slate-900 dark:text-white">
                    &ldquo;
                    <HighlightedPreview
                      text={result.original_text}
                      phrases={
                        result.highlighted_phrases?.length
                          ? result.highlighted_phrases
                          : result.detected_keywords
                      }
                      color={activeColor}
                    />
                    &rdquo;
                  </p>

                  {/* 1-Sentence Reasoning */}
                  <div className="mt-4 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0F172A]">
                    <div className="mb-1 flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-amber-700 uppercase dark:text-amber-300">
                      <Cpu className="h-3.5 w-3.5" />
                      Analisis Model &amp; Paralinguistik
                    </div>
                    <p className="prose-measure text-base leading-relaxed text-slate-800 dark:text-slate-200">
                      {result.reasoning}
                    </p>
                  </div>

                  {/* Bottom CTA to Dashboard */}
                  <div className="mt-4 flex justify-end pl-2">
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-amber-700 transition hover:text-amber-600 dark:text-amber-300 dark:hover:text-amber-200"
                    >
                      Buka Analisis Batch &amp; Uji Chi-Square di Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
