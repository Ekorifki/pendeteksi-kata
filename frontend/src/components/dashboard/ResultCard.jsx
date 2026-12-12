import {
  CheckCircle2,
  Cpu,
  Database,
  MessageSquareText,
  Pencil,
} from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'
import { getCategoryMeta, getThemeCategoryColor } from '../../data/samples.js'

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function HighlightedText({ text, phrases, accentColor }) {
  const validPhrases = (phrases || [])
    .map((p) => String(p || '').trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)

  if (!validPhrases.length) {
    return <span>{text}</span>
  }

  const pattern = new RegExp(`(${validPhrases.map(escapeRegExp).join('|')})`, 'gi')
  const parts = text.split(pattern)

  return (
    <>
      {parts.map((part, index) => {
        const isMatch = validPhrases.some(
          (phrase) => phrase.toLowerCase() === part.toLowerCase(),
        )
        if (!isMatch) {
          return <span key={index}>{part}</span>
        }
        return (
          <mark
            key={index}
            className="rounded px-1.5 py-0.5 font-semibold"
            style={{
              backgroundColor: `${accentColor}1F`,
              color: accentColor,
              boxShadow: `inset 0 -1px 0 ${accentColor}75`,
            }}
          >
            {part}
          </mark>
        )
      })}
    </>
  )
}

export default function ResultCard({ item, index, onEdit }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const meta = getCategoryMeta(item.category_code)
  const accentColor = getThemeCategoryColor(meta, isDark)
  const isDataset = item.detection_source === 'dataset'

  return (
    <article className="glass-panel glass-panel-hover relative overflow-hidden rounded-2xl p-5">
      {/* Top Row: Category 1-11 + Metadata + Confidence + Edit */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs tabular-nums text-slate-500">#{index + 1}</span>

          {/* Category 1-11 Badge */}
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold"
            style={{
              backgroundColor: `${accentColor}1A`,
              color: accentColor,
              border: `1px solid ${accentColor}50`,
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: accentColor }}
            />
            [{item.category_code}] {item.category_name}
          </span>

          {/* Main Category & Source Metadata (demoted to quiet readable pills) */}
          <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
            {item.main_category}
          </span>

          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">•</span>

          <span
            title={
              isDataset
                ? 'Cocok persis dengan entri yang diverifikasi peneliti di Knowledge Base'
                : 'Diklasifikasikan oleh model lokal IndoBERTweet'
            }
            className={`inline-flex items-center gap-1 font-mono text-xs font-semibold ${
              isDataset
                ? 'text-teal-700 dark:text-teal-300'
                : 'text-amber-700 dark:text-amber-300'
            }`}
          >
            {isDataset ? (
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

          {item.is_manually_edited && (
            <span className="inline-flex items-center gap-1 rounded-full border border-teal-300 bg-teal-50 px-2.5 py-0.5 font-mono text-xs font-semibold text-teal-800 dark:border-teal-500/40 dark:bg-teal-500/12 dark:text-teal-300">
              <CheckCircle2 className="h-3 w-3" />
              Diverifikasi Peneliti
            </span>
          )}
        </div>

        {/* Confidence + Edit Button */}
        <div className="flex items-center gap-2.5">
          <div
            title="Tingkat keyakinan probabilitas model terhadap kategori terpilih"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 font-mono text-xs tabular-nums text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <span className="text-slate-500 dark:text-slate-400">Keyakinan</span>
            <span className="font-bold text-amber-700 dark:text-amber-300">
              {item.confidence_score}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => onEdit(item)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-amber-500/60 hover:text-amber-700 active:scale-[0.98] dark:border-slate-700 dark:bg-[#090D16] dark:text-slate-200 dark:hover:border-amber-400/60 dark:hover:text-amber-300"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Label
          </button>
        </div>
      </div>

      {/* Original Text with Highlighted Phrases */}
      <div className="mt-4">
        <p className="text-base leading-relaxed font-medium text-slate-900 dark:text-slate-100">
          &ldquo;
          <HighlightedText
            text={item.original_text}
            phrases={
              item.highlighted_phrases?.length ? item.highlighted_phrases : item.detected_keywords
            }
            accentColor={accentColor}
          />
          &rdquo;
        </p>

        {(item.detected_keywords || []).length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-xs tracking-wider text-slate-500 uppercase">
              Kata Kunci:
            </span>
            {item.detected_keywords.map((kw, idx) => (
              <span
                key={`${kw}-${idx}`}
                className="rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
              >
                {kw}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Reasoning Box */}
      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090D16]/80">
        <div className="mb-1 flex items-center gap-1.5 font-mono text-xs font-semibold tracking-wider text-amber-700 uppercase dark:text-amber-300">
          <Cpu className="h-3.5 w-3.5" />
          Alasan Analisis
        </div>
        <p className="prose-measure text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {item.reasoning}
        </p>

        {item.researcher_note && (
          <div className="mt-2.5 flex items-start gap-1.5 border-t border-slate-200 pt-2 text-xs text-teal-700 dark:border-slate-800 dark:text-teal-300">
            <MessageSquareText className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>
              <strong>Catatan Peneliti:</strong> {item.researcher_note}
            </span>
          </div>
        )}
      </div>
    </article>
  )
}
