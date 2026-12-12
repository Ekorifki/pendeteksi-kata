import { AlertTriangle, Cpu, FileText, ShieldCheck } from 'lucide-react'
import { AnimatedCounter } from '../motion/MotionPrimitives.jsx'

export default function KpiSummaryRow({ results }) {
  const total = results.length

  const politeCount = results.filter(
    (item) => item.category_code === 1 || item.category_code === 2,
  ).length
  const impoliteCount = total - politeCount

  const politePercent = total > 0 ? Math.round((politeCount / total) * 100) : 0
  const impolitePercent = total > 0 ? Math.round((impoliteCount / total) * 100) : 0

  const datasetCount = results.filter((item) => item.detection_source === 'dataset').length
  const aiLearnedCount = total - datasetCount
  const datasetPercent = total > 0 ? Math.round((datasetCount / total) * 100) : 0

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {/* KPI 1: Total Data */}
      <div className="glass-panel glass-panel-hover rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
            Total Data
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#3B5BFF]/12 text-[#3B5BFF] dark:bg-[#7DD3FC]/15 dark:text-[#7DD3FC]">
            <FileText className="h-4 w-4" />
          </div>
        </div>
        <div className="allo-tnum mt-3 text-4xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
          <AnimatedCounter value={total} />
        </div>
        <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
          {total > 0 ? 'Korpus terklasifikasi (Kode 1–11)' : 'Menunggu input teks / CSV'}
        </p>
      </div>

      {/* KPI 2: % Kesopanan (Kode 1-2) */}
      <div className="glass-panel glass-panel-hover rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
            % Kesopanan (1–2)
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1CE3C8]/18 text-[#0B7A6C] dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]">
            <ShieldCheck className="h-4 w-4" />
          </div>
        </div>
        <div className="allo-tnum mt-3 text-4xl font-bold text-[#0B7A6C] dark:text-[#1CE3C8]">
          <AnimatedCounter value={politePercent} suffix="%" />
        </div>
        <p className="allo-tnum mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
          {politeCount} data (Positif &amp; Negatif)
        </p>
      </div>

      {/* KPI 3: % Ketidaksopanan (Kode 3-11) */}
      <div className="glass-panel glass-panel-hover rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
            % Ketidaksopanan (3–11)
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E11D48]/12 text-[#BE123C] dark:bg-[#FB7185]/15 dark:text-[#FB7185]">
            <AlertTriangle className="h-4 w-4" />
          </div>
        </div>
        <div className="allo-tnum mt-3 text-4xl font-bold text-[#BE123C] dark:text-[#FB7185]">
          <AnimatedCounter value={impolitePercent} suffix="%" />
        </div>
        <p className="allo-tnum mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
          {impoliteCount} data (Sarkastik s/d Berulang)
        </p>
      </div>

      {/* KPI 4: Rasio Deteksi (Dataset vs AI Learned) */}
      <div className="glass-panel glass-panel-hover rounded-2xl p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
            Dataset vs AI Learned
          </span>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#6F6EFF]/14 text-[#3B5BFF] dark:bg-[#F3A8F2]/16 dark:text-[#F3A8F2]">
            <Cpu className="h-4 w-4" />
          </div>
        </div>
        <div className="allo-tnum mt-3 flex items-baseline gap-2 text-4xl font-bold">
          <span className="text-[#3B5BFF] dark:text-[#7DD3FC]">
            <AnimatedCounter value={datasetCount} />
          </span>
          <span className="text-base font-normal text-[#4B587C] dark:text-[#B8C5E6]">/</span>
          <span className="text-[#6F6EFF] dark:text-[#F3A8F2]">
            <AnimatedCounter value={aiLearnedCount} />
          </span>
        </div>
        <div className="mt-2.5 flex h-1.5 w-full overflow-hidden rounded-full bg-[#EEF6FB] dark:bg-[#141B38]">
          <div
            className="h-full bg-[#3B5BFF] transition-all duration-500 dark:bg-[#7DD3FC]"
            style={{ width: total > 0 ? `${datasetPercent}%` : '0%' }}
          />
          <div
            className="h-full bg-[#6F6EFF] transition-all duration-500 dark:bg-[#F3A8F2]"
            style={{ width: total > 0 ? `${100 - datasetPercent}%` : '0%' }}
          />
        </div>
      </div>
    </section>
  )
}
