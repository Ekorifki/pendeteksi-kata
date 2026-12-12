import { ArrowUp, Cpu } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'
import GeoSquadAvatar from '../GeoSquadAvatar.jsx'

export default function EmptyState({ onLoadFiveSamples, onFocusInput }) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <section className="glass-panel relative overflow-hidden rounded-2xl px-6 py-14 text-center sm:px-10 sm:py-16">
      <div className="relative mx-auto max-w-lg">
        {/* Geo-Squad Welcoming Trio */}
        <div className="flex items-end justify-center gap-3">
          <GeoSquadAvatar character="sapa" mood="happy" size="md" isDark={isDark} />
          <GeoSquadAvatar character="rama" mood="calm" size="lg" isDark={isDark} />
          <GeoSquadAvatar character="sindir" mood="sarcastic" size="md" isDark={isDark} />
        </div>

        <h2 className="mt-5 text-2xl font-bold tracking-tight text-[#1A2347] dark:text-[#F7FCFF]">
          Belum Ada Teks Dianalisis
        </h2>

        <p className="prose-measure mx-auto mt-2.5 text-base leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
          Masukkan komentar Bahasa Indonesia pada panel{' '}
          <span className="font-semibold text-[#1A2347] dark:text-[#F7FCFF]">Live Text / Paste</span>{' '}
          di atas, atau muat 5 sampel komentar acak untuk melihat pemetaan 11 kategori resmi,
          reaksi Geo-Squad, frekuensi keyword, dan uji Chi-Square secara real-time.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onLoadFiveSamples}
            className="btn-gradient-cyber inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-base font-bold"
          >
            <Cpu className="h-4 w-4" />
            Muat 5 Komentar Acak
          </button>

          <button
            type="button"
            onClick={onFocusInput}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D6E5F2] bg-white px-5 py-2.5 text-base font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] active:scale-[0.98] dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
          >
            <ArrowUp className="h-4 w-4" />
            Mulai Ketik Manual
          </button>
        </div>
      </div>
    </section>
  )
}
