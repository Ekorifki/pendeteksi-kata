import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Gamepad2, LayoutDashboard, Menu, X } from 'lucide-react'
import AsikLogo from './AsikLogo.tsx'
import { ThemeToggleButton } from './motion/MotionPrimitives.jsx'

const navItems = [
  { label: 'Live Demo', href: '/#live-demo' },
  { label: 'Arsitektur', href: '/#pilar' },
  { label: '11 Kategori', href: '/#taksonomi' },
  { label: 'Masuk', to: '/login' },
]

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!mobileOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  return (
    <div
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'px-3 pt-3 sm:px-6' : 'px-0 pt-0'
      }`}
    >
      {/* Skip-to-content accessibility link for keyboard users */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-slate-950"
      >
        Lewati ke konten utama
      </a>

      <header
        className={`mx-auto backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? 'max-w-5xl rounded-2xl border border-slate-200/90 bg-white/90 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.12)] dark:border-slate-700/60 dark:bg-[#0F172A]/90 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_18px_42px_-12px_rgba(3,7,18,0.65)]'
            : 'max-w-full border-b border-slate-200/80 bg-white/80 dark:border-slate-800/80 dark:bg-[#090D16]/80'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-4 px-4 transition-all duration-300 sm:px-6 ${
            scrolled ? 'h-14' : 'h-16 max-w-7xl lg:px-8'
          }`}
        >
          {/* Logo ASIK! */}
          <Link
            to="/"
            className="group flex items-center transition-transform duration-200 hover:scale-[1.01] active:scale-[0.99]"
          >
            <AsikLogo
              size="md"
              showText
              showSubtitle
              subtitle="A Game by Ruang Santun"
            />
          </Link>

          {/* Desktop & Tablet Nav */}
          <nav aria-label="Navigasi utama" className="hidden items-center gap-4 md:flex lg:gap-7">
            {navItems.map((item) =>
              item.to ? (
                <Link
                  key={item.label}
                  to={item.to}
                  aria-current={location.pathname === item.to ? 'page' : undefined}
                  className={`relative py-1 text-xs font-semibold tracking-wide transition-colors hover:text-amber-600 dark:hover:text-amber-300 ${
                    location.pathname === item.to
                      ? 'text-amber-700 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-amber-500 dark:text-amber-300'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.label}
                  href={item.href}
                  className="py-1 text-xs font-semibold tracking-wide text-slate-600 transition-colors hover:text-amber-600 dark:text-slate-300 dark:hover:text-amber-300"
                >
                  {item.label}
                </a>
              ),
            )}
          </nav>

          {/* Desktop CTAs + Theme Toggle */}
          <div className="hidden items-center gap-2.5 md:flex">
            <ThemeToggleButton />

            <Link
              to="/quest"
              aria-current={location.pathname === '/quest' ? 'page' : undefined}
              className="btn-gradient-cyber inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Gamepad2 className="h-4 w-4" />
              Mainkan Quest
            </Link>

            <Link
              to="/dashboard"
              aria-current={location.pathname === '/dashboard' ? 'page' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition active:scale-[0.98] ${
                location.pathname === '/dashboard'
                  ? 'border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-slate-300 bg-white/90 text-slate-800 hover:border-amber-500/50 hover:text-amber-700 dark:border-slate-700/80 dark:bg-slate-900/60 dark:text-slate-100 dark:hover:border-amber-400/50 dark:hover:text-amber-300'
              }`}
            >
              <LayoutDashboard className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Dashboard
            </Link>
          </div>

          {/* Mobile Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <ThemeToggleButton />
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-white/90 text-slate-800 transition active:scale-[0.96] dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur-xl md:hidden dark:border-slate-800 dark:bg-[#0F172A]/95">
            <div className="flex flex-col gap-2">
              {navItems.map((item) =>
                item.to ? (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-base font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-base font-medium text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {item.label}
                  </a>
                ),
              )}

              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  to="/quest"
                  onClick={() => setMobileOpen(false)}
                  className="btn-gradient-cyber inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-semibold"
                >
                  <Gamepad2 className="h-4 w-4" />
                  Mainkan Quest
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2.5 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <LayoutDashboard className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                  Dashboard
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>
    </div>
  )
}
