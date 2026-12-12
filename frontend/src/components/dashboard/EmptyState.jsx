import { ArrowUp, Cpu, Radar } from 'lucide-react'

export default function EmptyState({ onLoadFiveSamples, onFocusInput }) {
  return (
    <section className="glass-panel relative overflow-hidden rounded-2xl px-6 py-14 text-center sm:px-10 sm:py-16">
      <div className="relative mx-auto max-w-lg">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-300">
          <Radar className="h-7 w-7" />
        </div>

        <h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Belum Ada Teks Dianalisis
        </h2>

        <p className="prose-measure mx-auto mt-2.5 text-base leading-relaxed text-slate-600 dark:text-slate-400">
          Masukkan komentar Bahasa Indonesia pada panel{' '}
          <span className="font-semibold text-slate-800 dark:text-slate-200">Live Text / Paste</span>{' '}
          di atas, atau muat 5 sampel komentar acak untuk melihat pemetaan 11 kategori resmi,
          frekuensi keyword, dan uji Chi-Square secara real-time.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onLoadFiveSamples}
            className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-base font-semibold"
          >
            <Cpu className="h-4 w-4" />
            Muat 5 Komentar Acak
          </button>

          <button
            type="button"
            onClick={onFocusInput}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-base font-semibold text-slate-800 transition hover:border-amber-500/50 hover:text-amber-700 active:scale-[0.98] dark:border-slate-700 dark:bg-[#090D16] dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:text-amber-300"
          >
            <ArrowUp className="h-4 w-4" />
            Mulai Ketik Manual
          </button>
        </div>
      </div>
    </section>
  )
}
