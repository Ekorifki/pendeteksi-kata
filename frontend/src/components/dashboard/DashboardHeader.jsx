import { Database, Menu, RefreshCw, ShieldCheck } from 'lucide-react'
import { ThemeToggleButton } from '../motion/MotionPrimitives.jsx'

const TAB_META = {
  analyzer: {
    subtitle: 'Workspace Peneliti • Telkom University',
    fallbackTitle: 'Text & CSV Analyzer',
  },
  memory: {
    subtitle: 'Self-Learning Knowledge Base',
    fallbackTitle: 'Memori AI Learned',
  },
  'quick-count': {
    subtitle: 'Panel Riset • Paralinguistic Quest',
    fallbackTitle: 'Quick Count Real-Time',
  },
  moderation: {
    subtitle: 'Panel Admin • Antrean Kurasi Soal',
    fallbackTitle: 'Moderasi Soal User',
  },
}

export default function DashboardHeader({
  projectName,
  activeTab,
  apiStatus,
  kbEntriesCount,
  onRetryHealth,
  aiAgreement,
  editedCount,
  totalCount,
  onOpenMobileSidebar,
}) {
  const isConnected = apiStatus === 'connected'
  const isChecking = apiStatus === 'checking'
  const meta = TAB_META[activeTab] || TAB_META.analyzer

  return (
    <header className="sticky top-0 z-30 border-b border-[#D6E5F2] bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#141B38]/90">
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Buka menu navigasi"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#D6E5F2] bg-[#EEF6FB] text-[#1A2347] hover:border-[#3B5BFF] hover:text-[#3B5BFF] lg:hidden dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div>
            <div className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
              {meta.subtitle}
            </div>
            <h1 className="text-base font-bold tracking-tight text-[#1A2347] dark:text-[#F7FCFF]">
              {activeTab === 'analyzer' ? projectName : meta.fallbackTitle}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ThemeToggleButton />

          {typeof kbEntriesCount === 'number' && (
            <div className="allo-tnum hidden items-center gap-1.5 rounded-full border border-[#6F6EFF]/30 bg-[#6F6EFF]/10 px-3 py-1.5 text-xs font-semibold text-[#3B5BFF] sm:inline-flex dark:border-[#F3A8F2]/30 dark:bg-[#F3A8F2]/12 dark:text-[#F3A8F2]">
              <Database className="h-3.5 w-3.5" />
              <span>KB: {kbEntriesCount} pola</span>
            </div>
          )}

          <button
            type="button"
            onClick={onRetryHealth}
            title="Klik untuk memeriksa ulang koneksi backend FastAPI"
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
              isConnected
                ? 'border-[#1CE3C8]/50 bg-[#1CE3C8]/14 text-[#0B7A6C] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]'
                : isChecking
                  ? 'border-[#7DD3FC]/60 bg-[#7DD3FC]/20 text-[#0369A1] dark:border-[#7DD3FC]/35 dark:bg-[#7DD3FC]/12 dark:text-[#7DD3FC]'
                  : 'border-[#E11D48]/35 bg-[#E11D48]/10 text-[#BE123C] dark:border-[#FB7185]/35 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected
                  ? 'bg-[#0B7A6C] dark:bg-[#1CE3C8]'
                  : isChecking
                    ? 'animate-pulse bg-[#0369A1] dark:bg-[#7DD3FC]'
                    : 'bg-[#E11D48] dark:bg-[#FB7185]'
              }`}
            />
            {isConnected ? 'API Connected' : isChecking ? 'Checking API...' : 'API Offline'}
            {!isConnected && !isChecking && <RefreshCw className="h-3 w-3" />}
          </button>

          <div
            title={
              totalCount > 0
                ? `${totalCount - editedCount} dari ${totalCount} label disetujui peneliti`
                : 'Kesepakatan antara label sistem dan validasi peneliti'
            }
            className="allo-tnum inline-flex items-center gap-2 rounded-full border border-[#D6E5F2] bg-[#EEF6FB] px-3.5 py-1.5 text-xs text-[#1A2347] dark:border-white/15 dark:bg-[#1C254A] dark:text-[#F7FCFF]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#3B5BFF] dark:text-[#1CE3C8]" />
            <span className="text-[#4B587C] dark:text-[#B8C5E6]">AI Agreement</span>
            <span className="font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
              {totalCount > 0 ? `${aiAgreement}%` : '--'}
            </span>
          </div>
        </div>
      </div>
    </header>
  )
}
