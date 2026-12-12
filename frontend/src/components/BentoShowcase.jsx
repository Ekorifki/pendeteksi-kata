import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  Cpu,
  Database,
  FileSpreadsheet,
  Lock,
  Zap,
} from 'lucide-react'
import { SpotlightCard } from './motion/SaasPrimitives.jsx'

const CHI_BARS = [
  { label: 'K1', h: 0.68, color: '#2DD4BF' },
  { label: 'K2', h: 0.42, color: '#38BDF8' },
  { label: 'K3', h: 0.86, color: '#E59A24' },
  { label: 'K4', h: 0.52, color: '#F43F5E' },
  { label: 'K10', h: 0.78, color: '#94A3B8' },
  { label: 'K11', h: 0.36, color: '#F59E0B' },
]

export default function BentoShowcase() {
  const prefersReduced = useReducedMotion()

  return (
    <section id="pilar" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4 }}
          className="max-w-2xl"
        >
          <h2 className="type-heading text-slate-950 dark:text-white">
            Akurasi Riset &amp; Simulasi
          </h2>
          <p className="prose-measure mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Dirancang untuk presisi ilmiah dan pengalaman kelas produksi — memadukan korpus Telkom
            University, model lokal IndoBERTweet, simulasi lintas budaya, dan statistik siap publikasi.
          </p>
        </motion.div>

        {/* ASYMMETRIC BENTO GRID */}
        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* CARD 1 (col-span-2): Kamus Riset & IndoBERTweet */}
          <SpotlightCard className="p-6 sm:p-7 lg:col-span-2">
            <div className="flex h-full flex-col justify-between gap-6">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  Kamus Riset &amp; IndoBERTweet
                </h3>
                <p className="prose-measure mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Komentar dicocokkan lebih dulu ke 3.441+ pola korpus riset secara instan. Kosakata
                  slang baru otomatis dianalisis model lokal IndoBERTweet lalu disimpan sebagai
                  memori riset baru.
                </p>
              </div>

              {/* Pipeline Visualization */}
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090D16]">
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                    <Database className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    Korpus (3.441+ pola)
                  </span>

                  <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />

                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-1.5 font-semibold text-teal-800 dark:border-teal-500/35 dark:bg-teal-500/12 dark:text-teal-300">
                    <Zap className="h-3.5 w-3.5" />
                    Cocok Instan (~12 ms)
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                  <span className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                    Slang Baru (&ldquo;delulu&rdquo;)
                  </span>

                  <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />

                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 font-semibold text-amber-800 dark:border-amber-400/40 dark:bg-amber-500/12 dark:text-amber-300">
                    <Cpu className="h-3.5 w-3.5" />
                    IndoBERTweet ML
                  </span>

                  <ArrowRight className="h-4 w-4 text-slate-400" aria-hidden="true" />

                  <span className="rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-1.5 font-semibold text-teal-800 dark:border-teal-500/35 dark:bg-teal-500/12 dark:text-teal-300">
                    Tersimpan di Memori
                  </span>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 2 (col-span-1): Uji Chi-Square Otomatis */}
          <SpotlightCard className="p-6 sm:p-7">
            <div className="flex h-full flex-col justify-between gap-5">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    Uji Chi-Square Otomatis
                  </h3>
                </div>
                <p className="prose-measure mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Hitung Observed N, Expected N, Residual, χ², dan p-value secara real-time via{' '}
                  <code className="font-mono text-amber-700 dark:text-amber-300">scipy.stats</code>.
                </p>
              </div>

              {/* GPU-composited scaleY bars (zero layout thrashing) */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090D16]">
                <div className="flex h-24 items-end justify-between gap-2">
                  {CHI_BARS.map((bar, idx) => (
                    <div key={bar.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                      <motion.div
                        className="h-20 w-full origin-bottom rounded-t-md"
                        style={{ backgroundColor: bar.color }}
                        initial={{ scaleY: bar.h }}
                        animate={
                          prefersReduced
                            ? { scaleY: bar.h }
                            : { scaleY: [bar.h * 0.78, bar.h, bar.h * 0.86] }
                        }
                        transition={
                          prefersReduced
                            ? undefined
                            : {
                                duration: 3.4 + idx * 0.35,
                                repeat: Infinity,
                                repeatType: 'mirror',
                                ease: 'easeInOut',
                              }
                        }
                      />
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        {bar.label}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-2 font-mono text-xs tabular-nums text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  <span>χ² = 28.41 • df = 10</span>
                  <span className="font-semibold text-teal-700 dark:text-teal-300">p &lt; 0.05</span>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 3 (col-span-2): Eksperimen Persepsi Emoji & Capslock */}
          <SpotlightCard className="p-6 sm:p-7 lg:col-span-2">
            <div className="grid h-full items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-6">
                <h3 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  Eksperimen Persepsi Emoji &amp; Capslock
                </h3>
                <p className="prose-measure mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  5 ronde cepat untuk mengukur apakah simbol emoji dan huruf kapital dimaknai Sopan
                  atau Tidak Sopan oleh generasi digital, lengkap dengan Quick Count Admin.
                </p>

                <Link
                  to="/quest"
                  className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-amber-700 transition hover:text-amber-600 dark:text-amber-300 dark:hover:text-amber-200"
                >
                  Coba Arena Quest Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {/* Clean Responsive Stimulus Preview Cards (stack on mobile, gentle offset on sm+) */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:col-span-6">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090D16]">
                  <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                    Quest Emoji
                  </div>
                  <p className="mt-1.5 text-base font-medium text-slate-800 dark:text-slate-100">
                    &ldquo;Oke terserah kamu aja deh 🙃&rdquo;
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs tabular-nums">
                    <span className="rounded bg-teal-50 px-2 py-0.5 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300">
                      Sopan 18%
                    </span>
                    <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300">
                      Tdk Sopan 82%
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090D16]">
                  <div className="font-mono text-xs font-semibold text-amber-700 dark:text-amber-300">
                    Quest Capslock
                  </div>
                  <p className="mt-1.5 text-base font-medium text-slate-800 dark:text-slate-100">
                    &ldquo;KEREN BANGET PRESENTASINYA!&rdquo;
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 font-mono text-xs tabular-nums">
                    <span className="rounded bg-teal-50 px-2 py-0.5 text-teal-800 dark:bg-teal-500/15 dark:text-teal-300">
                      Sopan 74%
                    </span>
                    <span className="rounded bg-rose-50 px-2 py-0.5 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300">
                      Tdk Sopan 26%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </SpotlightCard>

          {/* CARD 4 (col-span-1): Siap Audit & Export SPSS */}
          <SpotlightCard className="p-6 sm:p-7">
            <div className="flex h-full flex-col justify-between gap-5">
              <div>
                <h3 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  Siap Audit &amp; Ekspor SPSS
                </h3>
                <p className="prose-measure mt-2 text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  Dilengkapi kontrol akses RBAC JWT HttpOnly, pembatasan laju, proteksi injeksi CSV,
                  dan ekspor kode numerik 1–11.
                </p>
              </div>

              <div className="space-y-2 font-mono text-xs">
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700 dark:border-slate-800 dark:bg-[#090D16] dark:text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    Log Audit &amp; RBAC
                  </span>
                  <span className="font-semibold text-teal-700 dark:text-teal-300">Aktif</span>
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700 dark:border-slate-800 dark:bg-[#090D16] dark:text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <FileSpreadsheet className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                    Ekspor .XLSX / .CSV
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Kode 1–11</span>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  )
}
