import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Cpu, Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/ThemeContext.jsx'

export function PageTransition({ children }) {
  const prefersReduced = useReducedMotion()
  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function AnimatedCounter({ value, suffix = '', duration = 650 }) {
  const target = Number(value) || 0
  const prefersReduced = useReducedMotion()
  const [display, setDisplay] = useState(target)

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(target)
      return undefined
    }
    let frameId
    const start = performance.now()
    const initial = 0

    const tick = (now) => {
      const elapsed = now - start
      const progress = Math.min(elapsed / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(initial + (target - initial) * eased))
      if (progress < 1) {
        frameId = requestAnimationFrame(tick)
      }
    }

    frameId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frameId)
  }, [target, duration, prefersReduced])

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  )
}

export function AiScanningOverlay({ label = 'Mesin Analisis ASIK! sedang memindai tuturan...' }) {
  const prefersReduced = useReducedMotion()

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      role="status"
      aria-live="polite"
      className="relative overflow-hidden rounded-2xl border border-amber-500/35 bg-amber-50/70 p-5 dark:border-amber-400/30 dark:bg-[#0F172A]"
    >
      <div className="relative flex flex-col items-center justify-center gap-3 py-3 text-center">
        {/* GPU-composited scaleY signal bars (zero layout thrashing) */}
        <div className="flex h-8 items-end gap-1.5" aria-hidden="true">
          {[0.45, 0.85, 0.6, 1, 0.7, 0.9, 0.5].map((peak, idx) => (
            <motion.span
              key={idx}
              className="h-8 w-1.5 origin-bottom rounded-full bg-amber-500 dark:bg-amber-400"
              initial={{ scaleY: 0.3 }}
              animate={prefersReduced ? { scaleY: peak } : { scaleY: [0.25, peak, 0.35] }}
              transition={
                prefersReduced
                  ? undefined
                  : {
                      repeat: Infinity,
                      duration: 0.9,
                      delay: idx * 0.09,
                      ease: 'easeInOut',
                    }
              }
            />
          ))}
        </div>

        <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-amber-800 dark:text-amber-300">
          <Cpu className={`h-4 w-4 ${prefersReduced ? '' : 'animate-pulse'}`} />
          <span>{label}</span>
        </div>

        <div className="font-mono text-xs tracking-wide text-slate-600 dark:text-slate-400">
          Kamus Terverifikasi → Inferensi Lokal IndoBERTweet
        </div>
      </div>
    </motion.div>
  )
}

export function ThemeToggleButton({ className = '' }) {
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.94 }}
      onClick={toggleTheme}
      aria-label={isDark ? 'Aktifkan Light Mode' : 'Aktifkan Dark Mode'}
      title={isDark ? 'Ganti ke Light Mode' : 'Ganti ke Dark Mode'}
      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white text-slate-700 transition hover:border-amber-500/50 hover:text-amber-700 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-amber-400/50 dark:hover:text-amber-300 ${className}`}
    >
      {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-700" />}
    </motion.button>
  )
}
