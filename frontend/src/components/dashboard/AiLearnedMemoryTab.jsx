import { useMemo, useState } from 'react'
import {
  BrainCircuit,
  CheckCircle2,
  Clock,
  Cpu,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react'
import { API_BASE_URL, TAXONOMY_11 } from '../../data/samples.js'

export default function AiLearnedMemoryTab({
  entries,
  loading,
  onRefresh,
  onEntryUpdated,
}) {
  const [filterStatus, setFilterStatus] = useState('unverified') // 'all' | 'unverified' | 'verified'
  const [searchQuery, setSearchQuery] = useState('')
  const [draftCodes, setDraftCodes] = useState({})
  const [savingId, setSavingId] = useState(null)
  const [feedback, setFeedback] = useState(null)

  const filteredEntries = useMemo(() => {
    return entries.filter((item) => {
      if (filterStatus === 'unverified' && item.is_verified) return false
      if (filterStatus === 'verified' && !item.is_verified) return false
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase()
        return (
          item.keyword_or_pattern.toLowerCase().includes(q) ||
          item.category_name.toLowerCase().includes(q)
        )
      }
      return true
    })
  }, [entries, filterStatus, searchQuery])

  const unverifiedCount = entries.filter((e) => !e.is_verified).length
  const verifiedCount = entries.length - unverifiedCount

  const handleVerify = async (entry) => {
    const selectedCode = draftCodes[entry.id] ?? entry.category_code
    setSavingId(entry.id)
    setFeedback(null)

    try {
      const response = await fetch(`${API_BASE_URL}/api/knowledge-base/${entry.id}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category_code: Number(selectedCode),
          is_verified: true,
        }),
      })

      if (!response.ok) {
        throw new Error(`Gagal memverifikasi kosakata (HTTP ${response.status}).`)
      }

      const updated = await response.json()
      onEntryUpdated(updated)
      setFeedback(`"${updated.keyword_or_pattern}" berhasil diverifikasi ke Memori Riset.`)
    } catch (err) {
      setFeedback(err.message || 'Gagal memperbarui entri.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <section className="space-y-5">
      {/* Header Banner */}
      <div className="glass-panel rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#6F6EFF] text-white dark:bg-[#F3A8F2] dark:text-[#141B38]">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#3B5BFF] dark:text-[#1CE3C8]">
                Self-Learning Knowledge Base
              </span>
              <h2 className="mt-0.5 text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Memori Kosakata AI Learned
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#4B587C] sm:text-base dark:text-[#B8C5E6]">
                Kamus pola dan kosakata yang dikurasi peneliti sebagai rujukan prioritas (Knowledge
                Base) pendamping model lokal IndoBERTweet. Tinjau kodenya (1–11) lalu verifikasi ke
                memori riset.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#D6E5F2] bg-white px-4 py-2 text-xs font-semibold text-[#3B5BFF] transition hover:border-[#3B5BFF] dark:border-white/15 dark:bg-[#141B38] dark:text-[#1CE3C8] dark:hover:border-[#1CE3C8]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Muat Ulang
          </button>
        </div>

        {/* Filter Bar + Search */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#D6E5F2] pt-4 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterStatus('unverified')}
              className={`allo-tnum rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                filterStatus === 'unverified'
                  ? 'border-[#6F6EFF] bg-[#6F6EFF]/12 text-[#3B5BFF] dark:border-[#F3A8F2] dark:bg-[#F3A8F2]/16 dark:text-[#F3A8F2]'
                  : 'border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] hover:text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
              }`}
            >
              Belum Diverifikasi ({unverifiedCount})
            </button>

            <button
              type="button"
              onClick={() => setFilterStatus('verified')}
              className={`allo-tnum rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                filterStatus === 'verified'
                  ? 'border-[#1CE3C8] bg-[#1CE3C8]/16 text-[#0B7A6C] dark:border-[#1CE3C8] dark:bg-[#1CE3C8]/15 dark:text-[#1CE3C8]'
                  : 'border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] hover:text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
              }`}
            >
              Terverifikasi ({verifiedCount})
            </button>

            <button
              type="button"
              onClick={() => setFilterStatus('all')}
              className={`allo-tnum rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                filterStatus === 'all'
                  ? 'border-[#3B5BFF] bg-[#3B5BFF]/10 text-[#3B5BFF] dark:border-[#7DD3FC] dark:bg-[#7DD3FC]/15 dark:text-[#7DD3FC]'
                  : 'border-[#D6E5F2] bg-[#EEF6FB] text-[#4B587C] hover:text-[#1A2347] dark:border-white/12 dark:bg-[#141B38] dark:text-[#B8C5E6] dark:hover:text-[#F7FCFF]'
              }`}
            >
              Semua ({entries.length})
            </button>
          </div>

          <div className="relative min-w-[220px]">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#4B587C] dark:text-[#B8C5E6]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kosakata / kategori..."
              className="w-full rounded-xl border border-[#D6E5F2] bg-white py-2 pr-3 pl-9 text-xs text-[#1A2347] placeholder:text-[#4B587C]/65 focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
            />
          </div>
        </div>

        {feedback && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#1CE3C8]/50 bg-[#1CE3C8]/14 px-4 py-2.5 text-xs font-semibold text-[#0B7A6C] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#D6E5F2] bg-[#EEF6FB] text-xs font-bold text-[#1A2347] dark:border-white/12 dark:bg-[#1C254A] dark:text-[#F7FCFF]">
              <tr>
                <th className="px-4 py-3">Kosakata / Pola Baru</th>
                <th className="px-4 py-3 text-center">Freq</th>
                <th className="px-4 py-3">Kategori / Kode (1–11)</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi Peneliti</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#D6E5F2] bg-white dark:divide-white/10 dark:bg-transparent">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[#4B587C] dark:text-[#B8C5E6]">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-[#3B5BFF] dark:text-[#1CE3C8]" />
                    Memuat kosakata AI Learned...
                  </td>
                </tr>
              ) : filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[#4B587C] dark:text-[#B8C5E6]">
                    <Cpu className="mx-auto mb-2 h-6 w-6 text-[#6F6EFF] dark:text-[#F3A8F2]" />
                    <p className="font-semibold text-[#1A2347] dark:text-[#F7FCFF]">
                      Belum ada kosakata baru pada filter ini.
                    </p>
                    <p className="mt-1 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                      Analisis teks/CSV baru di tab Text &amp; CSV Analyzer agar model IndoBERTweet
                      menangkap kosakata slang baru secara otomatis.
                    </p>
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => {
                  const selectedCode = draftCodes[entry.id] ?? entry.category_code
                  const isSaving = savingId === entry.id

                  return (
                    <tr key={entry.id} className="hover:bg-[#EEF6FB]/60 dark:hover:bg-white/5">
                      <td className="px-4 py-3">
                        <div className="text-base font-bold text-[#3B5BFF] dark:text-[#7DD3FC]">
                          {entry.keyword_or_pattern}
                        </div>
                        <div className="allo-tnum mt-0.5 text-xs text-[#4B587C] dark:text-[#B8C5E6]">
                          ID #{entry.id} • {entry.main_category}
                        </div>
                      </td>

                      <td className="allo-tnum px-4 py-3 text-center font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                        {entry.frequency}
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={selectedCode}
                          onChange={(e) =>
                            setDraftCodes((prev) => ({
                              ...prev,
                              [entry.id]: Number(e.target.value),
                            }))
                          }
                          className="rounded-lg border border-[#D6E5F2] bg-[#EEF6FB] px-2.5 py-1.5 text-xs font-medium text-[#1A2347] focus:border-[#3B5BFF] focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:focus:border-[#1CE3C8]"
                        >
                          {TAXONOMY_11.map((cat) => (
                            <option key={cat.code} value={cat.code}>
                              [{cat.code}] {cat.category_name}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3">
                        {entry.is_verified ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#1CE3C8]/50 bg-[#1CE3C8]/14 px-2.5 py-1 text-xs font-semibold text-[#0B7A6C] dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8]">
                            <CheckCircle2 className="h-3 w-3" />
                            Terverifikasi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#6F6EFF]/35 bg-[#6F6EFF]/12 px-2.5 py-1 text-xs font-semibold text-[#3B5BFF] dark:border-[#F3A8F2]/35 dark:bg-[#F3A8F2]/14 dark:text-[#F3A8F2]">
                            <Clock className="h-3 w-3" />
                            Belum Diverifikasi
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={() => handleVerify(entry)}
                          className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold disabled:opacity-50"
                        >
                          {isSaving ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Menyimpan...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Verifikasi ke Memori Riset
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}
