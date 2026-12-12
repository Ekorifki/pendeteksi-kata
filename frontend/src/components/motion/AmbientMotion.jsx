import { useTheme } from '../../context/ThemeContext.jsx'
import { TAXONOMY_11, getThemeCategoryColor } from '../../data/samples.js'

export function AmbientAuroraBackground() {
  // Removed decorative blur-3xl neon orbs per Impeccable performance & craft-floor guidelines
  return null
}

export function TaxonomyMarqueeStrip() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const doubled = [...TAXONOMY_11, ...TAXONOMY_11]

  return (
    <section
      aria-label="11 Kategori Resmi Taksonomi Telkom University"
      className="relative py-5"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="marquee-mask overflow-hidden py-1">
          <div className="marquee-track gap-3">
            {doubled.map((cat, idx) => {
              const dotColor = getThemeCategoryColor(cat, isDark)
              return (
                <div
                  key={`${cat.code}-${idx}`}
                  className="flex shrink-0 items-center gap-2 rounded-xl border border-slate-300/80 bg-white px-3.5 py-2 transition hover:border-amber-500/50 dark:border-slate-800 dark:bg-[#0F172A] dark:hover:border-amber-400/45"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: dotColor }}
                  />
                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-500 dark:text-slate-400">
                    {String(cat.code).padStart(2, '0')}
                  </span>
                  <span className="text-xs font-semibold whitespace-nowrap text-slate-800 dark:text-slate-100">
                    {cat.category_name}
                  </span>
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                    {cat.main_category}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
