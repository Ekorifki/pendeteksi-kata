import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react'
import AsikLogo from '../components/AsikLogo.tsx'
import { ThemeToggleButton } from '../components/motion/MotionPrimitives.jsx'
import { useAuth } from '../context/AuthContext.jsx'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login, loginAsGuest } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [guestLoading, setGuestLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await login(email, password)
      navigate('/dashboard')
    } catch (err) {
      if (err instanceof TypeError) {
        setError('Tidak dapat terhubung ke server backend. Pastikan layanan API sedang aktif.')
      } else {
        setError(err.message || 'Gagal login.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGuestMode = async () => {
    setGuestLoading(true)
    setError(null)
    try {
      await loginAsGuest()
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Gagal masuk Mode Demo / Tamu.')
    } finally {
      setGuestLoading(false)
    }
  }

  return (
    <div className="bg-micro-grid flex min-h-screen flex-col items-center justify-center px-4 py-12 text-[#1A2347] dark:text-[#F7FCFF]">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#4B587C] transition hover:text-[#3B5BFF] dark:text-[#B8C5E6] dark:hover:text-[#1CE3C8]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Beranda
          </Link>
          <ThemeToggleButton />
        </div>

        <div className="glass-panel relative overflow-hidden rounded-2xl p-7 sm:p-8">
          {/* Bauhaus flat geometric accent strip (Cobalt, Mint, Sky, Lilac Pink) */}
          <div className="pointer-events-none absolute inset-x-0 top-0 grid h-1.5 grid-cols-4">
            <span className="bg-[#3B5BFF]" />
            <span className="bg-[#1CE3C8]" />
            <span className="bg-[#7DD3FC]" />
            <span className="bg-[#F3A8F2]" />
          </div>

          <div className="mt-1 flex items-center gap-3">
            <AsikLogo size="lg" showText={false} />
            <div>
              <h1 className="text-2xl font-bold text-[#1A2347] dark:text-[#F7FCFF]">
                Login Peneliti &amp; Admin
              </h1>
              <p className="text-xs font-medium text-[#4B587C] dark:text-[#B8C5E6]">
                ASIK! • Ruang Santun • Telkom University
              </p>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-[#E11D48]/35 bg-[#E11D48]/10 px-3.5 py-2.5 text-xs font-medium text-[#BE123C] dark:border-[#FB7185]/35 dark:bg-[#FB7185]/12 dark:text-[#FDA4AF]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48] dark:text-[#FB7185]" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="mb-1.5 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
              >
                Email Institusi
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#4B587C] dark:text-[#B8C5E6]" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@telkomuniversity.ac.id"
                  className="w-full rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/75 py-2.5 pr-3.5 pl-10 text-base text-[#1A2347] placeholder:text-[#4B587C]/70 focus:border-[#3B5BFF] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:placeholder:text-[#B8C5E6]/60 dark:focus:border-[#1CE3C8]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-semibold text-[#1A2347] dark:text-[#F7FCFF]"
              >
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#4B587C] dark:text-[#B8C5E6]" />
                <input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/75 py-2.5 pr-3.5 pl-10 text-base text-[#1A2347] placeholder:text-[#4B587C]/70 focus:border-[#3B5BFF] focus:bg-white focus:outline-none dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:placeholder:text-[#B8C5E6]/60 dark:focus:border-[#1CE3C8]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || guestLoading}
              className="btn-gradient-cyber mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-base font-bold disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Memverifikasi Kredensial...
                </>
              ) : (
                <>
                  Masuk ke Dashboard
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#D6E5F2] dark:bg-white/12" />
            <span className="text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              atau akses publik
            </span>
            <div className="h-px flex-1 bg-[#D6E5F2] dark:bg-white/12" />
          </div>

          {/* Mode Demo / Tamu (Read-Only) */}
          <button
            type="button"
            disabled={loading || guestLoading}
            onClick={handleGuestMode}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/80 px-4 py-3 text-xs font-semibold text-[#1A2347] transition hover:border-[#3B5BFF] hover:text-[#3B5BFF] disabled:opacity-50 dark:border-white/15 dark:bg-[#141B38] dark:text-[#F7FCFF] dark:hover:border-[#1CE3C8] dark:hover:text-[#1CE3C8]"
          >
            {guestLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-[#3B5BFF] dark:text-[#1CE3C8]" />
            ) : (
              <Eye className="h-4 w-4 text-[#3B5BFF] dark:text-[#1CE3C8]" />
            )}
            Masuk Mode Demo / Tamu (Read-Only)
          </button>

          {/* Quick-fill Credentials for Audit/Demo */}
          <div className="mt-5 rounded-xl border border-[#D6E5F2] bg-[#EEF6FB]/65 p-3.5 dark:border-white/10 dark:bg-[#141B38]/80">
            <div className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#4B587C] dark:text-[#B8C5E6]">
              <KeyRound className="h-3.5 w-3.5 text-[#3B5BFF] dark:text-[#1CE3C8]" />
              Akun Uji RBAC (Klik untuk isi otomatis)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@telkomuniversity.ac.id')
                  setPassword('AdminTelkom2026!')
                }}
                className="rounded-lg border border-[#1CE3C8]/50 bg-[#1CE3C8]/14 px-2.5 py-2 text-xs font-semibold text-[#0B7A6C] transition hover:bg-[#1CE3C8]/25 dark:border-[#1CE3C8]/35 dark:bg-[#1CE3C8]/12 dark:text-[#1CE3C8] dark:hover:bg-[#1CE3C8]/20"
              >
                Admin (Full RBAC)
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('peneliti@telkomuniversity.ac.id')
                  setPassword('PenelitiTelkom2026!')
                }}
                className="rounded-lg border border-[#6F6EFF]/40 bg-[#6F6EFF]/12 px-2.5 py-2 text-xs font-semibold text-[#3B5BFF] transition hover:bg-[#6F6EFF]/20 dark:border-[#F3A8F2]/35 dark:bg-[#F3A8F2]/12 dark:text-[#F3A8F2] dark:hover:bg-[#F3A8F2]/20"
              >
                Peneliti (Riset)
              </button>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[#D6E5F2] pt-4 text-xs font-medium text-[#4B587C] dark:border-white/10 dark:text-[#B8C5E6]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B7A6C] dark:text-[#1CE3C8]">
              <ShieldCheck className="h-3.5 w-3.5" />
              JWT HttpOnly • OWASP Hardened
            </span>
            <span>SameSite=Strict</span>
          </div>
        </div>
      </div>
    </div>
  )
}
