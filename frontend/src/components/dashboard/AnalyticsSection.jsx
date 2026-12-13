import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import {
  BarChart3,
  CheckCircle2,
  Hash,
  Info,
  Loader2,
  RotateCcw,
  Sigma,
} from 'lucide-react'
import {
  TAXONOMY_11,
  computeKeywordFrequencies,
  getIntensityLevel,
  getThemeCategoryColor,
} from '../../data/samples.js'
import { useTheme } from '../../context/ThemeContext.jsx'

function CategoryTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const entry = payload[0].payload
  return (
    <div className="allo-tnum rounded-xl border border-[#D6E5F2] bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur-md dark:border-white/15 dark:bg-[#1C254A]/95">
      <div className="font-bold text-[#1A2347] dark:text-[#F7FCFF]">
        [{entry.code}] {entry.category_name}
      </div>
      <div className="mt-0.5 font-semibold text-[#3B5BFF] dark:text-[#1CE3C8]">
        N = {entry.count} ({entry.percent}%) • Intensitas: {entry.intensity.label}
      </div>
    </div>
  )
}

export default function AnalyticsSection({
  results,
  selectedCategoryCode,
  onSelectCategoryCode,
  chiSquare,
  chiSquareLoading,
}) {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const axisTickColor = isDark ? '#B8C5E6' : '#4B587C'
  const gridStrokeColor = isDark ? 'rgba(255,255,255,0.1)' : '#D6E5F2'
  const total = results.length

  const distributionData = TAXONOMY_11.map((cat) => {
    const count = results.filter((item) => item.category_code === cat.code).length
    const percent = total > 0 ? Number(((count / total) * 100).toFixed(1)) : 0
    return {
      ...cat,
      themeColor: getThemeCategoryColor(cat, isDark),
      shortLabel: `${String(cat.code).padStart(2, '0')} ${cat.category_name}`,
      count,
      percent,
      intensity: getIntensityLevel(percent),
    }
  })

  const keywordRows = computeKeywordFrequencies(results).slice(0, 12)

  return (
    <section className="space-y-5">
      {/* PANEL 1: Grafik Distribusi 11 Kategori Resmi + Status Intensitas */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#3B5BFF] text-white dark:bg-[#1CE3C8] dark:text-[#141B38]">
              <BarChart3 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Distribusi 11 Kategori Resmi
              </h2>
              <p className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                Klik kategori untuk memfilter daftar hasil • Intensitas otomatis (Rendah / Sedang /
                Tinggi)
              </p>
            </div>
          </div>

          {selectedCategoryCode !== null && (
            <button
              type="button"
              onClick={() => onSelectCategoryCode(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B5BFF]/35 bg-[#3B5BFF]/10 px-3 py-1.5 text-xs font-semibold text-[#3B5BFF] transition hover:bg-[#3B5BFF]/18 dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8] dark:hover:bg-[#1CE3C8]/20"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tampilkan Semua
            </button>
          )}
        </div>

        <div className="mt-5 grid gap-6 xl:grid-cols-12">
          {/* Recharts Bar Chart */}
          <div className="h-[340px] w-full xl:col-span-7">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={distributionData}
                layout="vertical"
                margin={{ top: 4, right: 20, left: 6, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke={gridStrokeColor}
                />
                <XAxis
                  type="number"
                  allowDecimals={false}
                  tick={{ fill: axisTickColor, fontSize: 11, fontFamily: 'Allo' }}
                  axisLine={{ stroke: gridStrokeColor }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortLabel"
                  width={158}
                  tick={{ fill: axisTickColor, fontSize: 11, fontFamily: 'Allo' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: isDark ? 'rgba(28, 227, 200, 0.08)' : 'rgba(59, 91, 255, 0.06)' }}
                  content={<CategoryTooltip />}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={18}>
                  {distributionData.map((entry) => (
                    <Cell
                      key={entry.code}
                      fill={entry.themeColor}
                      fillOpacity={
                        selectedCategoryCode === null || selectedCategoryCode === entry.code
                          ? 0.94
                          : 0.25
                      }
                      style={{ cursor: 'pointer' }}
                      onClick={() =>
                        onSelectCategoryCode(
                          selectedCategoryCode === entry.code ? null : entry.code,
                        )
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Intensity Matrix List (Clickable Filter) */}
          <div className="space-y-1.5 xl:col-span-5">
            <div className="grid grid-cols-12 px-2.5 pb-1 text-xs font-bold text-[#4B587C] dark:text-[#B8C5E6]">
              <span className="col-span-6">Kategori</span>
              <span className="col-span-3 text-right">N (%)</span>
              <span className="col-span-3 text-right">Intensitas</span>
            </div>

            <div className="max-h-[312px] space-y-1.5 overflow-y-auto pr-1">
              {distributionData.map((item) => {
                const isSelected = selectedCategoryCode === item.code
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onSelectCategoryCode(isSelected ? null : item.code)}
                    className={`grid w-full grid-cols-12 items-center rounded-xl border px-2.5 py-2 text-left text-xs transition ${
                      isSelected
                        ? 'border-[#3B5BFF] bg-[#3B5BFF]/10 text-[#1A2347] dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/12 dark:text-[#F7FCFF]'
                        : 'border-[#D6E5F2] bg-[#EEF6FB]/60 text-[#4B587C] hover:border-[#3B5BFF]/40 dark:border-white/10 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:border-white/25'
                    }`}
                  >
                    <span className="col-span-6 flex items-center gap-2 truncate">
                      <span
                        className="h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: item.themeColor }}
                      />
                      <span className="truncate font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                        {item.code}. {item.category_name}
                      </span>
                    </span>

                    <span className="allo-tnum col-span-3 text-right text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                      {item.count}{' '}
                      <span className="font-normal text-[#4B587C] dark:text-[#B8C5E6]">
                        ({item.percent}%)
                      </span>
                    </span>

                    <span className="col-span-3 flex justify-end">
                      <span
                        className="rounded-md px-2 py-0.5 text-xs font-semibold"
                        style={{
                          backgroundColor: `${item.intensity.color}1A`,
                          color: item.intensity.color,
                          border: `1px solid ${item.intensity.color}40`,
                        }}
                      >
                        {item.intensity.label}
                      </span>
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </div>

      {/* PANEL 2: 2-Column Keyword Frequency Table + Chi-Square SPSS Panel */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Left: Tabel Frekuensi Keyword Terbanyak (Keyword, N, f) */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Hash className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
              <div>
                <h2 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                  Frekuensi Keyword Terbanyak
                </h2>
                <p className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                  Format tabulasi riset (Keyword, N, f %)
                </p>
              </div>
            </div>
            <span className="allo-tnum rounded-lg border border-[#D6E5F2] bg-[#EEF6FB] px-2.5 py-1 text-xs font-bold text-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:text-[#1CE3C8]">
              Top {keywordRows.length}
            </span>
          </div>

          <div className="mt-4 overflow-hidden rounded-xl border border-[#D6E5F2] dark:border-white/12">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D6E5F2] bg-[#EEF6FB] text-xs font-bold text-[#1A2347] dark:border-white/12 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
                <tr>
                  <th className="px-3.5 py-2.5">Keyword</th>
                  <th className="px-3.5 py-2.5 text-right">N</th>
                  <th className="px-3.5 py-2.5 text-right">f (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D6E5F2] bg-white text-[#1A2347] dark:divide-white/10 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                {keywordRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-3.5 py-6 text-center text-[#4B587C] dark:text-[#B8C5E6]">
                      Belum ada keyword terdeteksi.
                    </td>
                  </tr>
                ) : (
                  keywordRows.map((row) => (
                    <tr
                      key={row.keyword}
                      className="hover:bg-[#EEF6FB]/70 dark:hover:bg-white/5"
                    >
                      <td className="px-3.5 py-2 font-semibold text-[#3B5BFF] dark:text-[#7DD3FC]">
                        {row.keyword}
                      </td>
                      <td className="allo-tnum px-3.5 py-2 text-right font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                        {row.n}
                      </td>
                      <td className="allo-tnum px-3.5 py-2 text-right font-semibold text-[#0B7A6C] dark:text-[#1CE3C8]">
                        {row.f}%
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Panel Uji Chi-Square Goodness of Fit (Setara SPSS) */}
        <div className="glass-panel rounded-2xl p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sigma className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
              <div>
                <h2 className="text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                  Uji Chi-Square (Setara SPSS)
                </h2>
                <p className="text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                  Dihitung real-time via scipy.stats.chisquare (α = 0.05)
                </p>
              </div>
            </div>

            {chiSquareLoading && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B5BFF] dark:text-[#1CE3C8]">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Menghitung...
              </span>
            )}
          </div>

          {!chiSquare ? (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/70 p-4 text-xs text-[#4B587C] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B5BFF] dark:text-[#1CE3C8]" />
              <span>
                Uji Chi-Square memerlukan minimal <strong>2 kategori berbeda</strong> pada hasil
                analisis untuk menghitung distribusi Observed N vs Expected N.
              </span>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* SPSS Test Statistics Summary Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 p-3 dark:border-white/12 dark:bg-[#141B38]">
                  <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                    Chi-Square (χ²)
                  </div>
                  <div className="allo-tnum mt-1 text-base font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                    {chiSquare.chi_square}
                  </div>
                </div>
                <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 p-3 dark:border-white/12 dark:bg-[#141B38]">
                  <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                    df
                  </div>
                  <div className="allo-tnum mt-1 text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    {chiSquare.df}
                  </div>
                </div>
                <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 p-3 dark:border-white/12 dark:bg-[#141B38]">
                  <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                    Asymp. Sig (p)
                  </div>
                  <div className="allo-tnum mt-1 text-base font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                    {chiSquare.p_value}
                  </div>
                </div>
                <div className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 p-3 dark:border-white/12 dark:bg-[#141B38]">
                  <div className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
                    Signifikansi
                  </div>
                  <div
                    className={`mt-1 inline-flex items-center gap-1 text-xs font-bold ${
                      chiSquare.is_significant
                        ? 'text-[#0B7A6C] dark:text-[#1CE3C8]'
                        : 'text-[#6F6EFF] dark:text-[#F3A8F2]'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {chiSquare.is_significant ? 'Signifikan (p<0.05)' : 'Tidak Signifikan'}
                  </div>
                </div>
              </div>

              {/* SPSS Observed / Expected / Residual Table */}
              <div className="max-h-[220px] overflow-auto rounded-xl border border-[#D6E5F2] dark:border-white/12">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 border-b border-[#D6E5F2] bg-[#EEF6FB] text-xs font-bold text-[#1A2347] dark:border-white/12 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
                    <tr>
                      <th className="px-3 py-2">Kategori</th>
                      <th className="px-3 py-2 text-right">Observed N</th>
                      <th className="px-3 py-2 text-right">Expected N</th>
                      <th className="px-3 py-2 text-right">Residual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D6E5F2] bg-white text-[#1A2347] dark:divide-white/10 dark:bg-[#141B38] dark:text-[#F7FCFF]">
                    {chiSquare.categories.map((row) => (
                      <tr key={row.category_code} className="hover:bg-[#EEF6FB]/70 dark:hover:bg-white/5">
                        <td className="px-3 py-2 font-medium">
                          <span className="allo-tnum font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                            [{row.category_code}]
                          </span>{' '}
                          {row.category_name}
                        </td>
                        <td className="allo-tnum px-3 py-2 text-right font-bold">
                          {row.observed_n}
                        </td>
                        <td className="allo-tnum px-3 py-2 text-right text-[#4B587C] dark:text-[#B8C5E6]">
                          {row.expected_n}
                        </td>
                        <td
                          className={`allo-tnum px-3 py-2 text-right font-semibold ${
                            row.residual > 0
                              ? 'text-[#0B7A6C] dark:text-[#1CE3C8]'
                              : row.residual < 0
                                ? 'text-[#BE123C] dark:text-[#FB7185]'
                                : 'text-[#4B587C] dark:text-[#B8C5E6]'
                          }`}
                        >
                          {row.residual > 0 ? `+${row.residual}` : row.residual}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/75 px-3.5 py-2.5 text-xs text-[#4B587C] dark:border-white/10 dark:bg-[#141B38] dark:text-[#B8C5E6]">
                {chiSquare.interpretation}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
