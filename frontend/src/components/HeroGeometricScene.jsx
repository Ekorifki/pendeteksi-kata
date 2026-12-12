import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { CheckCircle2, MessageSquare, Sparkles } from 'lucide-react'
import GeoSquadAvatar from './GeoSquadAvatar.jsx'

/**
 * Bauhaus Geometric Tile & Live Politeness Preview (replaces heavy Three.js dark Hero3DScene)
 * Grounded in the Remedy geometric triangle-tile motif: Cobalt, Periwinkle, Mint, Sky, Lilac Pink, Deep Navy.
 */

const TILES = [
  { id: 0, tl: '#1CE3C8', br: '#3B5BFF' },
  { id: 1, tl: '#F3A8F2', br: '#7DD3FC' },
  { id: 2, tl: '#FFFFFF', br: '#6F6EFF' },
  { id: 3, tl: '#7DD3FC', br: '#1CE3C8' },
  { id: 4, tl: '#6F6EFF', br: '#F3A8F2' },
  { id: 5, tl: '#3B5BFF', br: '#FFFFFF' },
  { id: 6, tl: '#F3A8F2', br: '#3B5BFF' },
  { id: 7, tl: '#1CE3C8', br: '#FFFFFF' },
  { id: 8, tl: '#FFFFFF', br: '#7DD3FC' },
  { id: 9, tl: '#3B5BFF', br: '#1CE3C8' },
  { id: 10, tl: '#7DD3FC', br: '#F3A8F2' },
  { id: 11, tl: '#6F6EFF', br: '#1CE3C8' },
]

const SHOWCASE_SAMPLES = [
  {
    id: 'polite',
    channel: 'Chat Dosen • WhatsApp',
    utterance: 'Mohon maaf sebelumnya Pak, izin bertanya terkait jadwal revisi laporan 🙏',
    code: '02',
    category: 'Kesopanan negatif',
    polarity: 'Kesopanan',
    confidence: 98,
    accent: '#1CE3C8',
    accentText: '#141B38',
    cue: 'Mitigasi formal + Emoji 🙏 melembutkan nada',
  },
  {
    id: 'sarcastic',
    channel: 'Balasan Media Sosial X',
    utterance: 'Wah keren banget ya, baru datang pas semua tugasnya udah selesai 🙂',
    code: '03',
    category: 'Sarkastik',
    polarity: 'Ketidaksopanan',
    confidence: 86,
    accent: '#F3A8F2',
    accentText: '#1A2347',
    cue: 'Kontras pujian literal + Emoji 🙂 multitafsir',
  },
  {
    id: 'capslock',
    channel: 'Grup Proyek Tim',
    utterance: 'TOLONG DONG KERJANYA YANG BENER, UDAH DIBILANGIN BERKALI-KALI!!',
    code: '07',
    category: 'Teguran',
    polarity: 'Ketidaksopanan',
    confidence: 88,
    accent: '#7DD3FC',
    accentText: '#1A2347',
    cue: 'Paralinguistik CAPSLOCK dominan + Partikel "dong"',
  },
]

export default function HeroGeometricScene() {
  const prefersReduced = useReducedMotion()
  const [activeIdx, setActiveIdx] = useState(0)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    if (prefersReduced || isPaused) return undefined
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % SHOWCASE_SAMPLES.length)
    }, 4500)
    return () => clearInterval(timer)
  }, [prefersReduced, isPaused])

  const active = SHOWCASE_SAMPLES[activeIdx]

  return (
    <div className="relative mx-auto w-full max-w-xl">
      {/* Main Bauhaus Container */}
      <div className="relative overflow-hidden rounded-2xl border border-[#D6E5F2] bg-[#6F6EFF] p-5 shadow-[0_20px_48px_-16px_rgba(59,91,255,0.28)] sm:p-6 dark:border-white/15 dark:bg-[#232E59]">
        {/* Modular 4x3 Bauhaus Triangle Mosaic */}
        <div
          aria-hidden="true"
          className="grid grid-cols-4 gap-2 opacity-95"
        >
          {TILES.map((tile, idx) => (
            <motion.div
              key={tile.id}
              initial={prefersReduced ? false : { opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, delay: idx * 0.025, ease: [0.22, 1, 0.36, 1] }}
              className="aspect-square overflow-hidden rounded-lg"
            >
              <svg viewBox="0 0 100 100" className="h-full w-full" preserveAspectRatio="none">
                <polygon points="0,0 100,0 0,100" fill={tile.tl} />
                <polygon points="100,0 100,100 0,100" fill={tile.br} />
              </svg>
            </motion.div>
          ))}
        </div>

        {/* Floating Deep Navy Live Politeness Card (mirrors Remedy phone card contrast) */}
        <div
          className="relative z-10 -mt-28 sm:-mt-36"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="rounded-2xl border border-white/15 bg-[#1A2347] p-5 text-[#F7FCFF] shadow-[0_20px_40px_-12px_rgba(20,27,56,0.65)] sm:p-6">
            {/* Top Bar: Model Status + Sample Switcher Dots */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7DD3FC]">
                <Sparkles className="h-3.5 w-3.5 text-[#1CE3C8]" />
                <span>IndoBERTweet • Live Preview</span>
              </div>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih contoh simulasi">
                {SHOWCASE_SAMPLES.map((sample, idx) => {
                  const selected = idx === activeIdx
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-label={`Contoh ${sample.category}`}
                      onClick={() => setActiveIdx(idx)}
                      className={`h-2.5 rounded-full transition-all ${
                        selected
                          ? 'w-7 bg-[#1CE3C8]'
                          : 'w-2.5 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  )
                })}
              </div>
            </div>

            {/* Animated Sample Content */}
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="mt-4"
              >
                <div className="flex items-center gap-3.5">
                  <GeoSquadAvatar
                    categoryCode={Number(active.code)}
                    size="md"
                    isDark
                  />
                  <div className="min-w-0 flex-1">
                    <div className="inline-flex items-center gap-1.5 text-xs text-[#B8C5E6]">
                      <MessageSquare className="h-3.5 w-3.5 text-[#F3A8F2]" />
                      <span>{active.channel}</span>
                    </div>

                    <p className="mt-1.5 rounded-xl border border-white/10 bg-[#141B38] p-3 text-base leading-relaxed font-medium text-[#F7FCFF]">
                      &ldquo;{active.utterance}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Result Metadata Strip */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold"
                      style={{ backgroundColor: active.accent, color: active.accentText }}
                    >
                      [{active.code}] {active.category}
                    </span>
                    <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-medium text-[#B8C5E6]">
                      {active.polarity}
                    </span>
                  </div>

                  <span className="allo-tnum text-xs font-bold text-[#1CE3C8]">
                    Keyakinan {active.confidence}%
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3 text-xs text-[#B8C5E6]">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1CE3C8]" />
                  <span>{active.cue}</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
