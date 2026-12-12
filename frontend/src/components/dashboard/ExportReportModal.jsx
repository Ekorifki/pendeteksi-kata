import { useEffect } from 'react'
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  X,
} from 'lucide-react'

export default function ExportReportModal({
  projectName,
  totalResults,
  hasChiSquare,
  onDownload,
  onPrintPdf,
  onClose,
}) {
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 print:hidden">
      <div className="fixed inset-0 bg-[#141B38]/65 backdrop-blur-sm" onClick={onClose} />

      <div className="glass-panel relative z-10 w-full max-w-xl rounded-2xl p-6 shadow-2xl sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#D6E5F2] pb-4 dark:border-white/10">
          <div>
            <span className="text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
              Export Dataset &amp; Laporan Riset
            </span>
            <h2 className="mt-1 text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
              {projectName}
            </h2>
            <p className="allo-tnum mt-0.5 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
              {totalResults} data terklasifikasi • Taksonomi Kode 1–11 Telkom University
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal export"
            className="rounded-lg p-1.5 text-[#4B587C] hover:bg-[#EEF6FB] hover:text-[#1A2347] dark:text-[#B8C5E6] dark:hover:bg-[#141B38] dark:hover:text-[#F7FCFF]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Section 1: SPSS / R Dataset Downloads */}
        <div className="mt-5 rounded-2xl border border-[#D6E5F2] bg-[#EEF6FB]/75 p-4 dark:border-white/12 dark:bg-[#141B38]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
            <FileSpreadsheet className="h-4 w-4" />
            1. Dataset Numerik (Siap Olah SPSS / R)
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
            Mencakup kolom teks asli, kode numerik resmi{' '}
            <code className="font-semibold text-[#0B7A6C] dark:text-[#1CE3C8]">
              category_code (1–11)
            </code>
            ,{' '}
            <code className="font-semibold text-[#0B7A6C] dark:text-[#1CE3C8]">
              main_category_code (1–2)
            </code>
            , sumber deteksi, status verifikasi peneliti, dan catatan validasi.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={totalResults === 0}
              onClick={() => onDownload('xlsx')}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#3B5BFF]/35 bg-[#3B5BFF]/10 px-4 py-3 text-xs font-bold text-[#3B5BFF] transition hover:bg-[#3B5BFF]/18 disabled:opacity-40 dark:border-[#7DD3FC]/35 dark:bg-[#7DD3FC]/12 dark:text-[#7DD3FC] dark:hover:bg-[#7DD3FC]/20"
            >
              <Download className="h-4 w-4" />
              Download .XLSX (Excel)
            </button>

            <button
              type="button"
              disabled={totalResults === 0}
              onClick={() => onDownload('csv')}
              className="flex items-center justify-center gap-2 rounded-xl border border-[#1CE3C8]/50 bg-[#1CE3C8]/14 px-4 py-3 text-xs font-bold text-[#0B7A6C] transition hover:bg-[#1CE3C8]/24 disabled:opacity-40 dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8] dark:hover:bg-[#1CE3C8]/22"
            >
              <FileText className="h-4 w-4" />
              Download .CSV (SPSS)
            </button>
          </div>
        </div>

        {/* Section 2: Printable Academic PDF Report */}
        <div className="mt-4 rounded-2xl border border-[#D6E5F2] bg-[#EEF6FB]/75 p-4 dark:border-white/12 dark:bg-[#141B38]">
          <div className="flex items-center gap-2 text-xs font-bold text-[#6F6EFF] dark:text-[#F3A8F2]">
            <Printer className="h-4 w-4" />
            2. Cetak Laporan PDF Akademik
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#4B587C] dark:text-[#B8C5E6]">
            Menghasilkan lembar laporan cetak bersih (tema terang siap cetak/simpan PDF) berisi:
          </p>

          <ul className="mt-2.5 grid grid-cols-2 gap-1.5 text-xs font-medium text-[#1A2347] dark:text-[#F7FCFF]">
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A6C] dark:text-[#1CE3C8]" />
              Ringkasan 4 KPI Riset
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A6C] dark:text-[#1CE3C8]" />
              Distribusi 11 Kategori
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A6C] dark:text-[#1CE3C8]" />
              Tabel Chi-Square {hasChiSquare ? '(Aktif)' : '(N≥2 kat.)'}
            </li>
            <li className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0B7A6C] dark:text-[#1CE3C8]" />
              Frekuensi Keyword (N, f)
            </li>
          </ul>

          <button
            type="button"
            disabled={totalResults === 0}
            onClick={onPrintPdf}
            className="btn-gradient-cyber mt-4 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-bold disabled:opacity-40"
          >
            <Printer className="h-4 w-4" />
            Cetak Laporan PDF
          </button>
        </div>
      </div>
    </div>
  )
}
